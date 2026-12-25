# syntax=docker/dockerfile:1

FROM maven:3.9-eclipse-temurin-17 AS build

WORKDIR /app

# Copy Maven settings (Google Asia-Pacific Maven Central mirror) and pom.xml first
COPY .mvn/settings.xml ./.mvn/settings.xml
COPY pom.xml .

# Pre-fetch dependencies & plugins into BuildKit cache mount using the mirror
RUN --mount=type=cache,target=/root/.m2 \
    mvn -B -s .mvn/settings.xml \
      -Dmaven.artifact.threads=2 \
      -Dmaven.wagon.http.retryHandler.count=5 \
      -Dmaven.wagon.http.pool=false \
      dependency:go-offline

# Copy application source after dependencies are cached
COPY src ./src

# Build using cached .m2 repository (prefer offline mode first, fallback to mirror with retries)
RUN --mount=type=cache,target=/root/.m2 \
    mvn -B -s .mvn/settings.xml -o clean package -DskipTests || \
    mvn -B -s .mvn/settings.xml -Dmaven.artifact.threads=2 -Dmaven.wagon.http.retryHandler.count=5 clean package -DskipTests

FROM eclipse-temurin:17-jre

WORKDIR /app

COPY --from=build /app/target/*.jar app.jar

EXPOSE 8080

ENTRYPOINT ["sh", "-c", "java -Dserver.port=${PORT:-8080} -jar app.jar"]
