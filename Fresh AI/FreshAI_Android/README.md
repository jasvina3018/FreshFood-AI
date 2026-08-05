# Fresh AI — Android Mobile Application (Kotlin)

A complete native Android application for **Fresh AI**, built with **Kotlin** in Android Studio structure. The app provides AI food freshness detection, computer vision analysis, nutrition tracking, food waste reduction analytics, and real-time synchronization with Firebase Cloud Firestore.

---

## 📱 Features

- **🔐 Firebase Authentication**: Email/Password Sign Up, Login, and Password Reset.
- **📊 Real-time Dashboard**: Overview of total food items, fresh count, aging/warning alerts, and spoiled food metrics.
- **📷 AI Food Scanner**: Capture via Camera or select from Gallery. Connects to backend `/api/analyze` for food classification, face/non-food rejection, calories, macros (protein, carbs, fat, fiber), shelf life estimation, storage recommendations, and recipe suggestions.
- **🥑 Food Inventory Tracker**: Search and filter scanned items with real-time status badges (Fresh, Aging, Spoiled) & decay progress bars.
- **📈 Waste Analytics**: Track estimated monetary savings, wasted food counts, and actionable food preservation tips.
- **☁️ Cloud Firestore Sync**: Shares database with the Web Frontend dashboard (`freshai-a52c6`) so items scanned on mobile immediately sync to the web interface.

---

## 🚀 How to Open & Run in Android Studio

1. **Open Project**:
   - Open **Android Studio**.
   - Select **Open an Existing Project**.
   - Navigate to and select: `C:\Users\Jasvi\Desktop\Ai  Food\Fresh AI\FreshAI_Android`

2. **Sync Gradle**:
   - Allow Android Studio to sync Gradle dependencies (`build.gradle.kts`).

3. **Backend API Server**:
   - Start the Node.js server in the main project directory:
     ```bash
     npm run dev
     ```
   - The Android app is pre-configured to connect to `http://10.0.2.2:5000` (Android Emulator default link to host machine).

4. **Run App**:
   - Select an Android Emulator or connected physical device (Android 7.0 / API level 24 or higher).
   - Press **Run ▶**.

---

## 📁 Project Structure

```
FreshAI_Android/
├── app/
│   ├── google-services.json          # Firebase Project Config (freshai-a52c6)
│   ├── build.gradle.kts              # Module dependencies & SDK config
│   └── src/main/
│       ├── AndroidManifest.xml       # Permissions & Activity registrations
│       ├── java/com/freshai/app/
│       │   ├── FreshAIApp.kt
│       │   ├── data/
│       │   │   ├── api/             # Retrofit API service & ApiClient
│       │   │   ├── model/           # Data models (FoodScanResult, UserScanItem)
│       │   │   └── repository/      # AuthRepository & FoodRepository (Firestore)
│       │   └── ui/
│       │       ├── adapter/         # RecyclerView Adapters
│       │       ├── auth/            # Login, Register, ForgotPassword Activities
│       │       └── main/            # MainActivity, Dashboard, Scan, Inventory, Analytics, Profile
│       └── res/                     # XML layouts, drawables, colors, strings, themes
├── build.gradle.kts
├── settings.gradle.kts
└── gradle.properties
```
