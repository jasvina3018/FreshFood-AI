package com.freshai.app.data.model

import com.google.gson.annotations.SerializedName

data class AnalyzeRequest(
    @SerializedName("base64") val base64: String,
    @SerializedName("mime") val mime: String = "image/jpeg",
    @SerializedName("filename") val filename: String = "food.jpg"
)

data class AnalyzeResponse(
    @SerializedName("success") val success: Boolean,
    @SerializedName("result") val result: FoodScanResult?,
    @SerializedName("error") val error: String?,
    @SerializedName("message") val message: String?
)

data class RecipeItem(
    @SerializedName("name") val name: String = "",
    @SerializedName("time") val time: String = "20 mins",
    @SerializedName("difficulty") val difficulty: String = "Easy",
    @SerializedName("calories") val calories: Int = 200,
    @SerializedName("mealType") val mealType: String = "Lunch",
    @SerializedName("description") val description: String = "",
    @SerializedName("keyIngredients") val keyIngredients: String = ""
)

data class PackagedLabelInfo(
    @SerializedName("brand") val brand: String? = null,
    @SerializedName("expiryDateOnLabel") val expiryDateOnLabel: String? = null,
    @SerializedName("readFromOCR") val readFromOCR: Boolean = false
)

data class FoodScanResult(
    @SerializedName("isFood") val isFood: Boolean = true,
    @SerializedName("reason") val reason: String? = null,
    @SerializedName("rejectionReason") val rejectionReason: String? = null,
    @SerializedName("message") val message: String? = null,
    @SerializedName("food") val food: String = "Fresh Food",
    @SerializedName("foodName") val foodName: String? = null,
    @SerializedName("emoji") val emoji: String = "🥗",
    @SerializedName("category") val category: String = "Produce",
    @SerializedName("subType") val subType: String? = "raw",
    @SerializedName("isCooked") val isCooked: Boolean = false,
    @SerializedName("isJunkFood") val isJunkFood: Boolean = false,
    @SerializedName("status") val status: String = "Fresh", // Fresh, Aging, Expiring, Spoiled
    @SerializedName("freshnessStatus") val freshnessStatus: String? = null,
    @SerializedName("shelfDays") val shelfDays: Int = 7,
    @SerializedName("estimatedShelfLifeDays") val estimatedShelfLifeDays: Int? = null,
    @SerializedName("shelfLifeBasis") val shelfLifeBasis: String? = "visual_inspection",
    @SerializedName("calories") val calories: Int = 120,
    @SerializedName("vitamins") val vitamins: String = "Vitamin C",
    @SerializedName("minerals") val minerals: String = "Iron, Potassium",
    @SerializedName("protein") val protein: Double = 3.0,
    @SerializedName("carbs") val carbs: Double = 15.0,
    @SerializedName("fat") val fat: Double = 1.0,
    @SerializedName("fiber") val fiber: Double = 2.5,
    @SerializedName("healthBenefit") val healthBenefit: String = "Nutritious & safe",
    @SerializedName("healthBenefits") val healthBenefits: String? = null,
    @SerializedName("healthRisk") val healthRisk: String = "Store properly",
    @SerializedName("healthRisks") val healthRisks: String? = null,
    @SerializedName("storage") val storage: String = "Refrigerate 2-4°C",
    @SerializedName("storageRecommendation") val storageRecommendation: String? = null,
    @SerializedName("safePeriod") val safePeriod: String = "Consume within 7 days",
    @SerializedName("recommendation") val recommendation: String = "Safe to Eat",
    @SerializedName("freshnessPct") val freshnessPct: Int = 90,
    @SerializedName("confidencePct") val confidencePct: Int = 95,
    @SerializedName("suggestedRecipes") val suggestedRecipes: List<String> = emptyList(),
    @SerializedName("recipes") val recipes: List<RecipeItem> = emptyList(),
    @SerializedName("packagedLabel") val packagedLabel: PackagedLabelInfo? = null,
    @SerializedName("items") val items: List<FoodScanResult>? = null
)

data class UserScanItem(
    var id: String = "",
    val userId: String = "",
    val foodName: String = "",
    val category: String = "",
    val emoji: String = "",
    val status: String = "Fresh",
    val freshnessPct: Int = 90,
    val shelfDays: Int = 7,
    val calories: Int = 0,
    val protein: Double = 0.0,
    val carbs: Double = 0.0,
    val fat: Double = 0.0,
    val storage: String = "",
    val timestamp: Long = System.currentTimeMillis()
)

data class WasteReport(
    val totalSpoiledFoods: Int = 0,
    val tomatoWaste: Int = 0,
    val appleWaste: Int = 0,
    val bananaWaste: Int = 0,
    val message: String = ""
)
