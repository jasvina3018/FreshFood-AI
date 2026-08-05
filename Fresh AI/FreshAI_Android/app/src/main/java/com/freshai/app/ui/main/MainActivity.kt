package com.freshai.app.ui.main

import android.os.Bundle
import androidx.appcompat.app.AppCompatActivity
import androidx.fragment.app.Fragment
import com.freshai.app.R
import com.freshai.app.data.repository.AuthRepository
import com.freshai.app.databinding.ActivityMainBinding

class MainActivity : AppCompatActivity() {

    private lateinit var binding: ActivityMainBinding
    private val authRepository = AuthRepository()

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        binding = ActivityMainBinding.inflate(layoutInflater)
        setContentView(binding.root)

        val user = authRepository.currentUser
        val initial = user?.displayName?.firstOrNull()?.uppercase() ?: user?.email?.firstOrNull()?.uppercase() ?: "U"
        binding.tvUserInitial.text = initial

        binding.bottomNavigation.setOnItemSelectedListener { item ->
            when (item.itemId) {
                R.id.navigation_dashboard -> {
                    binding.tvHeaderTitle.text = "Fresh AI Dashboard"
                    loadFragment(DashboardFragment())
                    true
                }
                R.id.navigation_scan -> {
                    binding.tvHeaderTitle.text = "AI Food Scanner"
                    loadFragment(ScanFoodFragment())
                    true
                }
                R.id.navigation_inventory -> {
                    binding.tvHeaderTitle.text = "Food Inventory"
                    loadFragment(InventoryFragment())
                    true
                }
                R.id.navigation_analytics -> {
                    binding.tvHeaderTitle.text = "Waste Analytics"
                    loadFragment(AnalyticsFragment())
                    true
                }
                R.id.navigation_profile -> {
                    binding.tvHeaderTitle.text = "My Profile"
                    loadFragment(ProfileFragment())
                    true
                }
                else -> false
            }
        }

        // Default tab
        if (savedInstanceState == null) {
            binding.bottomNavigation.selectedItemId = R.id.navigation_dashboard
        }
    }

    fun switchTab(itemId: Int) {
        binding.bottomNavigation.selectedItemId = itemId
    }

    private fun loadFragment(fragment: Fragment) {
        supportFragmentManager.beginTransaction()
            .replace(R.id.fragmentContainer, fragment)
            .commit()
    }
}
