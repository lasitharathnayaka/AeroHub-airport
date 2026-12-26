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

# ---- Stage 3: Minimal Java 21 Runtime (256MB Free Container Safe) ----
FROM eclipse-temurin:21-jre-alpine
WORKDIR /app

COPY --from=backend-build /backend/target/*.jar app.jar

RUN adduser -D -u 1000 user && chown -R 1000:1000 /app
USER 1000

EXPOSE 8080

ENTRYPOINT ["sh", "-c", "java -Xms32m -Xmx96m -XX:MaxMetaspaceSize=112m -Xss256k -XX:+UseSerialGC -XX:TieredStopAtLevel=1 -Dserver.tomcat.threads.max=10 -Dserver.port=${PORT:-8080} -jar /app/app.jar"]
