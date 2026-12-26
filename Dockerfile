# ---- Stage 1: Build React + Vite Frontend ----
FROM node:20-alpine AS frontend-build
WORKDIR /frontend

COPY frontend/package.json frontend/package-lock.json ./
RUN npm ci

COPY frontend/ ./
RUN npm run build

# ---- Stage 2: Build Spring Boot 3 Backend with Frontend Bundled ----
FROM maven:3.9.9-eclipse-temurin-21-alpine AS backend-build
WORKDIR /backend

COPY backend/pom.xml ./
RUN mvn -B -q dependency:go-offline

COPY backend/src ./src
COPY --from=frontend-build /frontend/dist ./src/main/resources/static

RUN mvn -B -DskipTests clean package

# ---- Stage 3: Minimal Java 21 Runtime (Hugging Face Spaces port 7860) ----
FROM eclipse-temurin:21-jre-alpine
WORKDIR /app

COPY --from=backend-build /backend/target/*.jar app.jar

RUN adduser -D -u 1000 user && chown -R 1000:1000 /app
USER 1000

EXPOSE 7860

ENTRYPOINT ["sh", "-c", "java -Xms256m -Xmx1024m -Dserver.port=${PORT:-7860} -jar /app/app.jar"]
