package com.freshai.app.ui.auth

import android.os.Bundle
import android.view.View
import android.widget.Toast
import androidx.appcompat.app.AppCompatActivity
import androidx.lifecycle.lifecycleScope
import com.freshai.app.data.repository.AuthRepository
import com.freshai.app.databinding.ActivityForgotPasswordBinding
import kotlinx.coroutines.launch

class ForgotPasswordActivity : AppCompatActivity() {

    private lateinit var binding: ActivityForgotPasswordBinding
    private val authRepository = AuthRepository()

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        binding = ActivityForgotPasswordBinding.inflate(layoutInflater)
        setContentView(binding.root)

        binding.btnResetPassword.setOnClickListener {
            val email = binding.etForgotEmail.text.toString().trim()
            if (email.isEmpty()) {
                Toast.makeText(this, "Please enter your registered email", Toast.LENGTH_SHORT).show()
                return@setOnClickListener
            }

            showLoading(true)
            lifecycleScope.launch {
                val result = authRepository.resetPassword(email)
                showLoading(false)

                if (result.isSuccess) {
                    Toast.makeText(this@ForgotPasswordActivity, "📧 Password reset email sent to $email", Toast.LENGTH_LONG).show()
                    finish()
                } else {
                    val err = result.exceptionOrNull()?.localizedMessage ?: "Error sending reset email"
                    Toast.makeText(this@ForgotPasswordActivity, err, Toast.LENGTH_LONG).show()
                }
            }
        }

        binding.tvBackToLogin.setOnClickListener {
            finish()
        }
    }

    private fun showLoading(loading: Boolean) {
        binding.btnResetPassword.visibility = if (loading) View.INVISIBLE else View.VISIBLE
        binding.progressBar.visibility = if (loading) View.VISIBLE else View.GONE
    }
}
