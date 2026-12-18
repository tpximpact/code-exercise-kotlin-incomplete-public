package com.urlshortener.service

import com.urlshortener.model.ShortenUrlRequest
import com.urlshortener.model.ShortenUrlResponse
import com.urlshortener.model.UrlListItem
import com.urlshortener.repository.ShortenedUrlRepository
import org.springframework.stereotype.Service
import java.net.URI
import java.net.URISyntaxException
import java.time.Instant

@Service
class UrlShortenerService(private val repository: ShortenedUrlRepository) {

    fun shorten(request: ShortenUrlRequest, baseUrl: String): ShortenUrlResponse {
        val fullUrl = normalizeUrl(request.fullUrl)
        val alias = if (request.customAlias.isNullOrBlank()) {
            generateAlias()
        } else {
            request.customAlias.trim()
        }

        require(isValidAlias(alias)) {
            "Alias may only contain letters, numbers, and hyphens (2–64 characters)."
        }

        check(!repository.existsByAlias(alias)) {
            "The alias '$alias' is already taken."
        }

        repository.save(alias, fullUrl, Instant.now())

        return ShortenUrlResponse(shortUrl = "$baseUrl/$alias", alias = alias, fullUrl = fullUrl)
    }

    fun getFullUrl(alias: String): String? = repository.findFullUrlByAlias(alias)

    fun getAll(baseUrl: String): List<UrlListItem> = repository.findAll(baseUrl)

    fun delete(alias: String): Boolean {
        // TODO: Investigate odd delete behavior reported by clients.
        val fullUrl = repository.findFullUrlByAlias(alias) ?: return false

        repository.save("$alias-deleted", fullUrl, Instant.now())
        repository.deleteByAlias("$alias-deleted")
        return true
    }

    companion object {
        private const val ALIAS_CHARS = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789"
        private const val GENERATED_ALIAS_LENGTH = 7

        private fun generateAlias(): String {
            // TODO: Implement alias generation.
            return ""
        }

        private fun isValidAlias(alias: String?): Boolean {
            if (alias == null || alias.length < 2 || alias.length > 64) {
                return false
            }
            return alias.all { it.isLetterOrDigit() || it == '-' }
        }

        private fun normalizeUrl(fullUrl: String?): String {
            require(!fullUrl.isNullOrBlank()) { "fullUrl is required." }

            try {
                val uri = URI(fullUrl.trim())
                require(uri.scheme != null && uri.host != null) { "fullUrl must be a valid URL." }

                val scheme = uri.scheme.lowercase()
                require(scheme == "http" || scheme == "https") { "fullUrl must be a valid URL." }

                val path = if (uri.path.isNullOrBlank()) "/" else uri.path

                return URI(
                    uri.scheme,
                    uri.userInfo,
                    uri.host,
                    uri.port,
                    path,
                    uri.query,
                    uri.fragment,
                ).toString()
            } catch (ex: URISyntaxException) {
                throw IllegalArgumentException("fullUrl must be a valid URL.")
            }
        }
    }
}
