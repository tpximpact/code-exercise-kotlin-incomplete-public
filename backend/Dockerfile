# Build stage
FROM gradle:8.14.3-jdk21 AS build
WORKDIR /app

COPY settings.gradle.kts build.gradle.kts ./
COPY src ./src

RUN gradle bootJar --no-daemon -x test

# Runtime stage
FROM eclipse-temurin:21-jre-jammy
WORKDIR /app

RUN addgroup --system appgroup && adduser --system --ingroup appgroup appuser
RUN mkdir -p /data && chown appuser:appgroup /data
VOLUME ["/data"]

COPY --from=build /app/build/libs/app.jar ./app.jar

ENV DATABASE_PATH=/data/urlshortener.db
ENV SERVER_PORT=8080

USER appuser
EXPOSE 8080
ENTRYPOINT ["java", "-jar", "/app/app.jar"]
