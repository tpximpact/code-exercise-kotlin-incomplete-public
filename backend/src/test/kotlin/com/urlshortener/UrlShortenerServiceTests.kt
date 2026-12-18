package com.urlshortener

import com.urlshortener.model.ShortenUrlRequest
import com.urlshortener.repository.ShortenedUrlRepository
import com.urlshortener.service.UrlShortenerService
import org.junit.jupiter.api.Assertions.assertEquals
import org.junit.jupiter.api.Assertions.assertNotNull
import org.junit.jupiter.api.Assertions.assertTrue
import org.junit.jupiter.api.BeforeEach
import org.junit.jupiter.api.Test
import org.springframework.jdbc.core.JdbcTemplate
import org.springframework.jdbc.datasource.SingleConnectionDataSource
import java.util.concurrent.CompletableFuture

class UrlShortenerServiceTests {

    private lateinit var service: UrlShortenerService

    @BeforeEach
    fun setUp() {
        val dataSource = SingleConnectionDataSource("jdbc:sqlite::memory:", true)
        val jdbcTemplate = JdbcTemplate(dataSource)
        val repository = ShortenedUrlRepository(jdbcTemplate)
        repository.init()
        service = UrlShortenerService(repository)
    }

    @Test
    fun shorten_WithValidUrl_ReturnsShortUrlResponse() {
        val request = ShortenUrlRequest(fullUrl = "https://example.com/test")

        val response = service.shorten(request, BASE_URL)

        assertNotNull(response.alias)
        assertEquals("https://example.com/test", response.fullUrl)
        assertTrue(response.shortUrl.startsWith("$BASE_URL/"))
    }

    @Test
    fun shorten_WithCustomAlias_ReturnsCustomAlias() {
        val request = ShortenUrlRequest(fullUrl = "https://example.com", customAlias = "my-alias")

        val response = service.shorten(request, BASE_URL)

        assertEquals("my-alias", response.alias)
        assertEquals("$BASE_URL/my-alias", response.shortUrl)
    }

    @Test
    fun getFullUrl_ReturnsExistingUrl() {
        val request = ShortenUrlRequest(fullUrl = "https://example.com", customAlias = "example")
        service.shorten(request, BASE_URL)

        val fullUrl = CompletableFuture.supplyAsync { service.getFullUrl("example") }.get()

        assertEquals("https://example.com", fullUrl)
    }

    companion object {
        private const val BASE_URL = "http://localhost:8080"
    }
}
