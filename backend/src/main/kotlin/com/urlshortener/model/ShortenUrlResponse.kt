package com.urlshortener.model

data class ShortenUrlResponse(
    val shortUrl: String,
    val alias: String,
    val fullUrl: String,
)
