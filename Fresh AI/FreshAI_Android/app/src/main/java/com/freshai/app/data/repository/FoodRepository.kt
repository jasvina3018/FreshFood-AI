package com.freshai.app.data.repository

import com.freshai.app.data.model.FoodScanResult
import com.freshai.app.data.model.UserScanItem
import com.google.firebase.auth.FirebaseAuth
import com.google.firebase.firestore.FirebaseFirestore
import com.google.firebase.firestore.Query
import kotlinx.coroutines.channels.awaitClose
import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.flow.callbackFlow
import kotlinx.coroutines.tasks.await

class FoodRepository {
    private val db: FirebaseFirestore = FirebaseFirestore.getInstance()
    private val auth: FirebaseAuth = FirebaseAuth.getInstance()

    private val currentUid: String
        get() = auth.currentUser?.uid ?: "guest_user"

    suspend fun saveScanResult(result: FoodScanResult): Result<String> {
        return try {
            val scanItem = hashMapOf(
                "userId" to currentUid,
                "foodName" to result.food,
                "category" to result.category,
                "emoji" to result.emoji,
                "status" to result.status,
                "freshnessPct" to result.freshnessPct,
                "shelfDays" to result.shelfDays,
                "calories" to result.calories,
                "protein" to result.protein,
                "carbs" to result.carbs,
                "fat" to result.fat,
                "storage" to result.storage,
                "timestamp" to System.currentTimeMillis()
            )

            val docRef = db.collection("users")
                .document(currentUid)
                .collection("scans")
                .add(scanItem)
                .await()

            Result.success(docRef.id)
        } catch (e: Exception) {
            Result.failure(e)
        }
    }

    fun getRealtimeUserScans(): Flow<List<UserScanItem>> = callbackFlow {
        val uid = currentUid
        val listener = db.collection("users")
            .document(uid)
            .collection("scans")
            .orderBy("timestamp", Query.Direction.DESCENDING)
            .addSnapshotListener { snapshot, error ->
                if (error != null) {
                    close(error)
                    return@addSnapshotListener
                }

                val items = snapshot?.documents?.mapNotNull { doc ->
                    doc.toObject(UserScanItem::class.java)?.apply {
                        id = doc.id
                    }
                } ?: emptyList()

                trySend(items)
            }

        awaitClose { listener.remove() }
    }

    suspend fun deleteScanItem(itemId: String): Result<Unit> {
        return try {
            db.collection("users")
                .document(currentUid)
                .collection("scans")
                .document(itemId)
                .delete()
                .await()
            Result.success(Unit)
        } catch (e: Exception) {
            Result.failure(e)
        }
    }
}
