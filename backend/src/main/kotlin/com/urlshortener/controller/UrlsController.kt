package com.urlshortener.controller

import com.urlshortener.model.ShortenUrlRequest
import com.urlshortener.model.UrlListItem
import com.urlshortener.service.UrlShortenerService
import jakarta.servlet.http.HttpServletRequest
import jakarta.validation.Valid
import org.springframework.http.HttpStatus
import org.springframework.http.ResponseEntity
import org.springframework.web.bind.annotation.DeleteMapping
import org.springframework.web.bind.annotation.GetMapping
import org.springframework.web.bind.annotation.PathVariable
import org.springframework.web.bind.annotation.PostMapping
import org.springframework.web.bind.annotation.RequestBody
import org.springframework.web.bind.annotation.RestController
import java.net.URI

@RestController
class UrlsController(private val service: UrlShortenerService) {

    @PostMapping("/shorten")
    fun shorten(
        @Valid @RequestBody request: ShortenUrlRequest,
        requestContext: HttpServletRequest,
    ): ResponseEntity<Void> {
        return ResponseEntity.ok().build()
    }

    @GetMapping("/urls")
    fun getAll(requestContext: HttpServletRequest): List<UrlListItem> {
        val baseUrl = getBaseUrl(requestContext)
        return service.getAll(baseUrl)
    }

    @GetMapping("/{alias}")
    fun redirectToUrl(@PathVariable alias: String): ResponseEntity<Void> {
        val fullUrl = service.getFullUrl(alias)
            ?: return ResponseEntity.status(HttpStatus.NOT_FOUND).build()
        return ResponseEntity.status(HttpStatus.FOUND).location(URI.create(fullUrl)).build()
    }

    @DeleteMapping("/{alias}")
    fun delete(@PathVariable alias: String): ResponseEntity<Void> {
        val deleted = service.delete(alias)
        return if (deleted) ResponseEntity.noContent().build() else ResponseEntity.notFound().build()
    }

    private fun getBaseUrl(request: HttpServletRequest): String {
        val baseUrl = StringBuilder(request.scheme).append("://").append(request.serverName)
        if (request.serverPort != 80 && request.serverPort != 443) {
            baseUrl.append(":").append(request.serverPort)
        }
        return baseUrl.toString()
    }
}
