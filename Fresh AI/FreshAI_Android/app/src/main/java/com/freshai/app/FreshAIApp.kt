package com.freshai.app

import android.app.Application
import com.google.firebase.FirebaseApp

class FreshAIApp : Application() {
    override fun onCreate() {
        super.onCreate()
        FirebaseApp.initializeApp(this)
    }
}
