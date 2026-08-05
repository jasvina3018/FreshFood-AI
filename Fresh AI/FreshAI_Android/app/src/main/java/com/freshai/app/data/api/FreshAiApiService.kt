package com.freshai.app.data.api

import com.freshai.app.data.model.AnalyzeRequest
import com.freshai.app.data.model.AnalyzeResponse
import com.freshai.app.data.model.WasteReport
import retrofit2.Response
import retrofit2.http.Body
import retrofit2.http.GET
import retrofit2.http.POST

interface FreshAiApiService {

    @POST("api/analyze")
    suspend fun analyzeFoodImage(
        @Body request: AnalyzeRequest
    ): Response<AnalyzeResponse>

    @GET("waste-report")
    suspend fun getWasteReport(): Response<WasteReport>

}
