## Coding Assessment Tasks

### Intro
This is a URL shortener that has been created by a junior engineer. Your task is to review the solution, check that it works, and find any errors they may have made, as well as complete the fixes and TODOs listed below.

This solution has been pre-seeded with data in the database already.

Note that these are not necessarily in the order you will need to address them.

### Fixes

- **Fix Delete Behavior:** The client has reported strange behavior when clicking on delete on a URL. Investigate and fix the issue.
- **Generate Alias:** Implement the `generateAlias` function.
- **UI Implementation:** Build out the UI to display the URLs on the main page.

### TODO

- Add paging for retrieval of the URLs.
- Sort URLs by their creation date.
- Create the Docker commands to run the solution.
- Replace this README with an appropriate one.

---

# Snip – URL Shortener

A full-stack URL shortener built with **Kotlin Spring Boot** (backend) and **Node.js Express + Nunjucks** using the **GOV.UK Design System** (frontend), containerized with Docker.

---

## Architecture

```
frontend/      Node.js Express + Nunjucks + GOV.UK Frontend (server-rendered)
backend/       Kotlin Spring Boot Web API + SQLite (Gradle)
docker-compose.yml       Orchestrates both services
```

The frontend is server-rendered: the browser only talks to Express, and Express calls the API server-side (configured with the `API_BASE_URL` environment variable, default `http://localhost:8080`). There are no CORS concerns because the browser never calls the API directly.

Express forwards the browser's host to the API in `X-Forwarded-Host` / `X-Forwarded-Proto` headers, so the short URLs the API generates point at the frontend. Short-link requests (`GET /{alias}`) are resolved by Express, which asks the API where the alias goes and redirects the browser there.

### Frontend routes

| Method | Path | Description |
|--------|------|-------------|
| `GET` | `/` | Main page: shorten form and list of URLs |
| `POST` | `/shorten` | Submit the shorten form |
| `POST` | `/delete/{alias}` | Delete a shortened URL (HTML forms cannot send `DELETE`) |
| `GET` | `/{alias}` | Redirect to the full URL |

---

## API Reference

| Method | Path | Description |
|--------|------|-------------|
| `POST` | `/shorten` | Create a shortened URL |
| `GET` | `/urls` | List all shortened URLs |
| `GET` | `/{alias}` | Redirect to the full URL |
| `DELETE` | `/{alias}` | Delete a shortened URL |

### POST /shorten

```json
// Request
{
  "fullUrl": "https://example.com/very/long/path",
  "customAlias": "my-alias"   // optional
}

// Response 201
{
  "alias": "my-alias",
  "fullUrl": "https://example.com/very/long/path",
  "shortUrl": "http://localhost:3000/my-alias"
}
```

Returns `400` if the URL is invalid, the alias is malformed, or the alias is already taken.

### GET /urls

```json
// Response 200
[
  {
    "alias": "my-alias",
    "fullUrl": "https://example.com/very/long/path",
    "shortUrl": "http://localhost:3000/my-alias"
  }
]
```

### GET /{alias}

Returns `302 Redirect` to the full URL, or `404` if the alias doesn't exist.

### DELETE /{alias}

Returns `204 No Content` on success, `404` if alias not found.

---

## Running locally (without Docker)

Requires JDK 21 and Node.js 20+.

```bash
# API on http://localhost:8080
cd backend
./gradlew bootRun

# Frontend on http://localhost:3000
cd frontend
npm install
npm run dev
```

Tests: `./gradlew test` (backend) and `npm test` (frontend).

---

## Design Decisions & Assumptions

**Persistence** - SQLite via Spring JDBC (`JdbcTemplate`). The database file path is configurable via the `DATABASE_PATH` environment variable and is volume-mounted in Docker so data survives container restarts.

**Alias validation** - Aliases must be 2-64 characters, containing only letters, numbers, and hyphens. This mirrors typical URL shortener conventions and avoids characters that are awkward in URLs.

**Random alias generation** - 

**Error handling** - Invalid input and domain errors are translated into JSON error responses like `{ "error": "..." }`. The frontend shows these in a GOV.UK error summary.

**Testing** - The backend includes service-level tests (JUnit 5) and can be extended with integration tests (MockMvc). The frontend includes Jest tests for the API client, the shorten form routes (Supertest) and the Nunjucks URL table component.

**Frontend** - Built with GOV.UK Frontend components (`govukInput`, `govukButton`, `govukErrorSummary`, `govukNotificationBanner`, `govukTable`) rendered via Nunjucks macros. The precompiled GOV.UK Frontend CSS, JavaScript and assets are served straight from the `govuk-frontend` package, so there is no Sass build step.
