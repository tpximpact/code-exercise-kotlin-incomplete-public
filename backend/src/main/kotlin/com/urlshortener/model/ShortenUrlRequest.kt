package com.urlshortener.model

import jakarta.validation.constraints.NotBlank

data class ShortenUrlRequest(
    @field:NotBlank(message = "fullUrl is required.")
    val fullUrl: String? = null,
    val customAlias: String? = null,
)
