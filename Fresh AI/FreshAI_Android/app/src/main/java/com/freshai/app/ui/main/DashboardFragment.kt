package com.freshai.app.ui.main

import android.os.Bundle
import android.view.LayoutInflater
import android.view.View
import android.view.ViewGroup
import androidx.fragment.app.Fragment
import androidx.lifecycle.lifecycleScope
import androidx.recyclerview.widget.LinearLayoutManager
import com.freshai.app.R
import com.freshai.app.data.repository.AuthRepository
import com.freshai.app.data.repository.FoodRepository
import com.freshai.app.databinding.FragmentDashboardBinding
import com.freshai.app.ui.adapter.RecentScansAdapter
import kotlinx.coroutines.flow.catch
import kotlinx.coroutines.launch

class DashboardFragment : Fragment() {

    private var _binding: FragmentDashboardBinding? = null
    private val binding get() = _binding!!

    private val authRepository = AuthRepository()
    private val foodRepository = FoodRepository()
    private val adapter = RecentScansAdapter()

    override fun onCreateView(
        inflater: LayoutInflater,
        container: ViewGroup?,
        savedInstanceState: Bundle?
    ): View {
        _binding = FragmentDashboardBinding.inflate(inflater, container, false)
        return binding.root
    }

    override fun onViewCreated(view: View, savedInstanceState: Bundle?) {
        super.onViewCreated(view, savedInstanceState)

        val user = authRepository.currentUser
        val userName = user?.displayName ?: user?.email?.substringBefore("@") ?: "User"
        binding.tvWelcomeName.text = "Welcome Back, $userName 👋"

        binding.rvRecentScans.layoutManager = LinearLayoutManager(requireContext())
        binding.rvRecentScans.adapter = adapter

        binding.btnQuickScan.setOnClickListener {
            (activity as? MainActivity)?.switchTab(R.id.navigation_scan)
        }

        observeScans()
    }

    private fun observeScans() {
        lifecycleScope.launch {
            foodRepository.getRealtimeUserScans()
                .catch { e ->
                    // Handle Firestore error silently or log
                }
                .collect { items ->
                    if (_binding == null) return@collect

                    val total = items.size
                    val fresh = items.count { it.status.equals("Fresh", ignoreCase = true) }
                    val aging = items.count { it.status.equals("Aging", ignoreCase = true) || it.status.equals("Expiring", ignoreCase = true) }
                    val spoiled = items.count { it.status.equals("Spoiled", ignoreCase = true) }

                    binding.tvTotalItemsCount.text = total.toString()
                    binding.tvFreshCount.text = fresh.toString()
                    binding.tvAgingCount.text = aging.toString()
                    binding.tvSpoiledCount.text = spoiled.toString()

                    if (items.isEmpty()) {
                        binding.tvEmptyScans.visibility = View.VISIBLE
                        binding.rvRecentScans.visibility = View.GONE
                    } else {
                        binding.tvEmptyScans.visibility = View.GONE
                        binding.rvRecentScans.visibility = View.VISIBLE
                        adapter.updateData(items.take(5))
                    }
                }
        }
    }

    override fun onDestroyView() {
        super.onDestroyView()
        _binding = null
    }
}
