package com.freshai.app.ui.main

import android.os.Bundle
import android.view.LayoutInflater
import android.view.View
import android.view.ViewGroup
import androidx.fragment.app.Fragment
import androidx.lifecycle.lifecycleScope
import com.freshai.app.data.api.ApiClient
import com.freshai.app.data.repository.FoodRepository
import com.freshai.app.databinding.FragmentAnalyticsBinding
import kotlinx.coroutines.flow.catch
import kotlinx.coroutines.launch

class AnalyticsFragment : Fragment() {

    private var _binding: FragmentAnalyticsBinding? = null
    private val binding get() = _binding!!
    private val foodRepository = FoodRepository()

    override fun onCreateView(
        inflater: LayoutInflater,
        container: ViewGroup?,
        savedInstanceState: Bundle?
    ): View {
        _binding = FragmentAnalyticsBinding.inflate(inflater, container, false)
        return binding.root
    }

    override fun onViewCreated(view: View, savedInstanceState: Bundle?) {
        super.onViewCreated(view, savedInstanceState)
        fetchServerWasteReport()
        observeLocalScansForAnalytics()
    }

    private fun fetchServerWasteReport() {
        lifecycleScope.launch {
            try {
                val resp = ApiClient.service.getWasteReport()
                if (resp.isSuccessful && resp.body() != null) {
                    val report = resp.body()!!
                    binding.tvAnalyticsSpoiled.text = report.totalSpoiledFoods.toString()
                    binding.tvTomatoWasteCount.text = "${report.tomatoWaste} items"
                    binding.tvAppleWasteCount.text = "${report.appleWaste} items"
                    binding.tvBananaWasteCount.text = "${report.bananaWaste} items"
                }
            } catch (e: Exception) {
                // Ignore network errors or fallback
            }
        }
    }

    private fun observeLocalScansForAnalytics() {
        lifecycleScope.launch {
            foodRepository.getRealtimeUserScans()
                .catch { }
                .collect { items ->
                    if (_binding == null) return@collect
                    val spoiledCount = items.count { it.status.equals("Spoiled", ignoreCase = true) }
                    val freshSavedCount = items.count { it.status.equals("Fresh", ignoreCase = true) }

                    binding.tvAnalyticsSpoiled.text = spoiledCount.toString()
                    val estSavedMoney = freshSavedCount * 4.50
                    binding.tvAnalyticsSavings.text = "$${String.format("%.2f", estSavedMoney)}"
                }
        }
    }

    override fun onDestroyView() {
        super.onDestroyView()
        _binding = null
    }
}
