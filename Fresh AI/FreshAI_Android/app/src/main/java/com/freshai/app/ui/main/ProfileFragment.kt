package com.freshai.app.ui.main

import android.content.Intent
import android.os.Bundle
import android.view.LayoutInflater
import android.view.View
import android.view.ViewGroup
import android.widget.Toast
import androidx.fragment.app.Fragment
import com.freshai.app.data.repository.AuthRepository
import com.freshai.app.databinding.FragmentProfileBinding
import com.freshai.app.ui.auth.LoginActivity

class ProfileFragment : Fragment() {

    private var _binding: FragmentProfileBinding? = null
    private val binding get() = _binding!!
    private val authRepository = AuthRepository()

    override fun onCreateView(
        inflater: LayoutInflater,
        container: ViewGroup?,
        savedInstanceState: Bundle?
    ): View {
        _binding = FragmentProfileBinding.inflate(inflater, container, false)
        return binding.root
    }

    override fun onViewCreated(view: View, savedInstanceState: Bundle?) {
        super.onViewCreated(view, savedInstanceState)

        val user = authRepository.currentUser
        val name = user?.displayName ?: user?.email?.substringBefore("@") ?: "User"
        val email = user?.email ?: "No email"

        binding.tvProfileName.text = name
        binding.tvProfileEmail.text = email
        binding.tvAvatarLarge.text = name.firstOrNull()?.uppercase() ?: "U"

        binding.btnLogout.setOnClickListener {
            authRepository.logout()
            Toast.makeText(requireContext(), "Signed out", Toast.LENGTH_SHORT).show()

            val intent = Intent(requireContext(), LoginActivity::class.java)
            intent.flags = Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_CLEAR_TASK
            startActivity(intent)
            requireActivity().finish()
        }
    }

    override fun onDestroyView() {
        super.onDestroyView()
        _binding = null
    }
}
