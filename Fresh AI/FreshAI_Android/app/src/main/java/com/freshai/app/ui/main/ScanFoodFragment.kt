package com.freshai.app.ui.main

import android.app.Activity
import android.content.Intent
import android.graphics.Bitmap
import android.graphics.BitmapFactory
import android.net.Uri
import android.os.Bundle
import android.provider.MediaStore
import android.util.Base64
import android.view.LayoutInflater
import android.view.View
import android.view.ViewGroup
import android.widget.Toast
import androidx.activity.result.contract.ActivityResultContracts
import androidx.core.content.ContextCompat
import androidx.fragment.app.Fragment
import androidx.lifecycle.lifecycleScope
import com.freshai.app.R
import com.freshai.app.data.api.ApiClient
import com.freshai.app.data.model.AnalyzeRequest
import com.freshai.app.data.model.FoodScanResult
import com.freshai.app.data.repository.FoodRepository
import com.freshai.app.databinding.FragmentScanFoodBinding
import kotlinx.coroutines.launch
import java.io.ByteArrayOutputStream

class ScanFoodFragment : Fragment() {

    private var _binding: FragmentScanFoodBinding? = null
    private val binding get() = _binding!!

    private val foodRepository = FoodRepository()
    private var currentScanResult: FoodScanResult? = null

    private val cameraLauncher = registerForActivityResult(
        ActivityResultContracts.StartActivityForResult()
    ) { result ->
        if (result.resultCode == Activity.RESULT_OK) {
            val bitmap = result.data?.extras?.get("data") as? Bitmap
            if (bitmap != null) {
                processBitmap(bitmap)
            }
        }
    }

    private val galleryLauncher = registerForActivityResult(
        ActivityResultContracts.GetContent()
    ) { uri: Uri? ->
        if (uri != null) {
            try {
                val inputStream = requireContext().contentResolver.openInputStream(uri)
                val bitmap = BitmapFactory.decodeStream(inputStream)
                if (bitmap != null) {
                    processBitmap(bitmap)
                }
            } catch (e: Exception) {
                Toast.makeText(requireContext(), "Failed to read image", Toast.LENGTH_SHORT).show()
            }
        }
    }

    override fun onCreateView(
        inflater: LayoutInflater,
        container: ViewGroup?,
        savedInstanceState: Bundle?
    ): View {
        _binding = FragmentScanFoodBinding.inflate(inflater, container, false)
        return binding.root
    }

    override fun onViewCreated(view: View, savedInstanceState: Bundle?) {
        super.onViewCreated(view, savedInstanceState)

        binding.btnCaptureCamera.setOnClickListener {
            val takePictureIntent = Intent(MediaStore.ACTION_IMAGE_CAPTURE)
            cameraLauncher.launch(takePictureIntent)
        }

        binding.btnPickGallery.setOnClickListener {
            galleryLauncher.launch("image/*")
        }

        binding.btnSaveToInventory.setOnClickListener {
            currentScanResult?.let { result ->
                saveResultToFirestore(result)
            }
        }
    }

    private fun processBitmap(bitmap: Bitmap) {
        binding.cardPreview.visibility = View.VISIBLE
        binding.ivPreview.setImageBitmap(bitmap)
        binding.cardResult.visibility = View.GONE
        binding.cardValidationError.visibility = View.GONE

        // Scale bitmap to max 800px width/height for fast base64 encoding & upload
        val scaledBitmap = scaleBitmap(bitmap, 800)
        val base64String = bitmapToBase64(scaledBitmap)

        analyzeImageOnServer(base64String)
    }

    private fun analyzeImageOnServer(base64Image: String) {
        binding.layoutAnalyzing.visibility = View.VISIBLE

        lifecycleScope.launch {
            try {
                val request = AnalyzeRequest(base64 = base64Image)
                val response = ApiClient.service.analyzeFoodImage(request)
                binding.layoutAnalyzing.visibility = View.GONE

                if (response.isSuccessful && response.body()?.success == true) {
                    val scanResult = response.body()?.result
                    if (scanResult != null) {
                        if (!scanResult.isFood) {
                            // Show face / non-food error warning
                            binding.cardValidationError.visibility = View.VISIBLE
                            binding.tvValidationMessage.text = scanResult.message ?: "Human face or non-food photo detected. Please scan a real food item."
                        } else {
                            displayResult(scanResult)
                        }
                    }
                } else {
                    Toast.makeText(requireContext(), "Server Vision Error. Please retry.", Toast.LENGTH_SHORT).show()
                }
            } catch (e: Exception) {
                binding.layoutAnalyzing.visibility = View.GONE
                Toast.makeText(requireContext(), "Network connection error: ${e.localizedMessage}", Toast.LENGTH_LONG).show()
            }
        }
    }

    private fun displayResult(result: FoodScanResult) {
        currentScanResult = result
        binding.cardResult.visibility = View.VISIBLE

        binding.tvFoodTitle.text = result.food
        binding.tvFoodEmoji.text = if (result.emoji.isNotEmpty()) result.emoji else "🥗"
        binding.tvCategory.text = "Category: ${result.category}"

        binding.tvFreshnessScore.text = "${result.freshnessPct}%"
        binding.pbFreshness.progress = result.freshnessPct

        binding.tvSafePeriod.text = result.safePeriod
        binding.tvCalories.text = result.calories.toString()
        binding.tvProtein.text = "${result.protein}g"
        binding.tvCarbs.text = "${result.carbs}g"
        binding.tvFat.text = "${result.fat}g"
        binding.tvFiber.text = "${result.fiber}g"

        binding.tvStorageTip.text = "💡 Storage Tip: ${result.storage}"

        val context = requireContext()
        binding.tvStatusBadge.text = result.status
        when (result.status.lowercase()) {
            "fresh" -> {
                binding.tvStatusBadge.background = ContextCompat.getDrawable(context, R.drawable.bg_badge_fresh)
                binding.tvStatusBadge.setTextColor(ContextCompat.getColor(context, R.color.status_fresh_text))
            }
            "aging", "expiring" -> {
                binding.tvStatusBadge.background = ContextCompat.getDrawable(context, R.drawable.bg_badge_aging)
                binding.tvStatusBadge.setTextColor(ContextCompat.getColor(context, R.color.status_aging_text))
            }
            else -> {
                binding.tvStatusBadge.background = ContextCompat.getDrawable(context, R.drawable.bg_badge_spoiled)
                binding.tvStatusBadge.setTextColor(ContextCompat.getColor(context, R.color.status_spoiled_text))
            }
        }
    }

    private fun saveResultToFirestore(result: FoodScanResult) {
        lifecycleScope.launch {
            val res = foodRepository.saveScanResult(result)
            if (res.isSuccess) {
                Toast.makeText(requireContext(), "🎉 Saved to Firestore & Inventory!", Toast.LENGTH_SHORT).show()
                (activity as? MainActivity)?.switchTab(R.id.navigation_inventory)
            } else {
                Toast.makeText(requireContext(), "Error saving item: ${res.exceptionOrNull()?.message}", Toast.LENGTH_LONG).show()
            }
        }
    }

    private fun scaleBitmap(bitmap: Bitmap, maxDimension: Int): Bitmap {
        val width = bitmap.width
        val height = bitmap.height
        val ratio = width.toFloat() / height.toFloat()

        var targetW = width
        var targetH = height

        if (width > maxDimension || height > maxDimension) {
            if (width > height) {
                targetW = maxDimension
                targetH = (maxDimension / ratio).toInt()
            } else {
                targetH = maxDimension
                targetW = (maxDimension * ratio).toInt()
            }
        }
        return Bitmap.createScaledBitmap(bitmap, targetW, targetH, true)
    }

    private fun bitmapToBase64(bitmap: Bitmap): String {
        val baos = ByteArrayOutputStream()
        bitmap.compress(Bitmap.CompressFormat.JPEG, 85, baos)
        val byteArray = baos.toByteArray()
        return Base64.encodeToString(byteArray, Base64.NO_WRAP)
    }

    override fun onDestroyView() {
        super.onDestroyView()
        _binding = null
    }
}
