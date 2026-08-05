package com.freshai.app.ui.main

import android.os.Bundle
import android.text.Editable
import android.text.TextWatcher
import android.view.LayoutInflater
import android.view.View
import android.view.ViewGroup
import android.widget.Toast
import androidx.fragment.app.Fragment
import androidx.lifecycle.lifecycleScope
import androidx.recyclerview.widget.LinearLayoutManager
import com.freshai.app.data.model.UserScanItem
import com.freshai.app.data.repository.FoodRepository
import com.freshai.app.databinding.FragmentInventoryBinding
import com.freshai.app.ui.adapter.InventoryAdapter
import kotlinx.coroutines.flow.catch
import kotlinx.coroutines.launch

class InventoryFragment : Fragment() {

    private var _binding: FragmentInventoryBinding? = null
    private val binding get() = _binding!!

    private val foodRepository = FoodRepository()
    private lateinit var adapter: InventoryAdapter
    private var allScans: List<UserScanItem> = emptyList()

    override fun onCreateView(
        inflater: LayoutInflater,
        container: ViewGroup?,
        savedInstanceState: Bundle?
    ): View {
        _binding = FragmentInventoryBinding.inflate(inflater, container, false)
        return binding.root
    }

    override fun onViewCreated(view: View, savedInstanceState: Bundle?) {
        super.onViewCreated(view, savedInstanceState)

        adapter = InventoryAdapter { item ->
            deleteItem(item)
        }

        binding.rvInventory.layoutManager = LinearLayoutManager(requireContext())
        binding.rvInventory.adapter = adapter

        binding.etSearchInventory.addTextChangedListener(object : TextWatcher {
            override fun beforeTextChanged(s: CharSequence?, start: Int, count: Int, after: Int) {}
            override fun onTextChanged(s: CharSequence?, start: Int, before: Int, count: Int) {
                filterScans(s?.toString() ?: "")
            }
            override fun afterTextChanged(s: Editable?) {}
        })

        observeInventory()
    }

    private fun observeInventory() {
        lifecycleScope.launch {
            foodRepository.getRealtimeUserScans()
                .catch { e ->
                    Toast.makeText(requireContext(), "Firestore error: ${e.message}", Toast.LENGTH_SHORT).show()
                }
                .collect { items ->
                    if (_binding == null) return@collect
                    allScans = items
                    filterScans(binding.etSearchInventory.text.toString())
                }
        }
    }

    private fun filterScans(query: String) {
        val filtered = if (query.isBlank()) {
            allScans
        } else {
            allScans.filter {
                it.foodName.contains(query, ignoreCase = true) ||
                it.category.contains(query, ignoreCase = true) ||
                it.status.contains(query, ignoreCase = true)
            }
        }

        if (filtered.isEmpty()) {
            binding.tvEmptyInventory.visibility = View.VISIBLE
            binding.rvInventory.visibility = View.GONE
        } else {
            binding.tvEmptyInventory.visibility = View.GONE
            binding.rvInventory.visibility = View.VISIBLE
            adapter.updateData(filtered)
        }
    }

    private fun deleteItem(item: UserScanItem) {
        lifecycleScope.launch {
            val res = foodRepository.deleteScanItem(item.id)
            if (res.isSuccess) {
                Toast.makeText(requireContext(), "Deleted ${item.foodName}", Toast.LENGTH_SHORT).show()
            } else {
                Toast.makeText(requireContext(), "Failed to delete item", Toast.LENGTH_SHORT).show()
            }
        }
    }

    override fun onDestroyView() {
        super.onDestroyView()
        _binding = null
    }
}
