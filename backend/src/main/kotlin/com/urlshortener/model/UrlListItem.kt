package com.urlshortener.model

data class UrlListItem(
    val alias: String,
    val fullUrl: String,
    val shortUrl: String,
)
