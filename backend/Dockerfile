# ---- Build Stage ----
FROM maven:3.9.9-eclipse-temurin-21-alpine AS build
WORKDIR /app

COPY pom.xml .
RUN mvn -B -q dependency:go-offline

COPY src ./src
RUN mvn -B -DskipTests clean package

# ---- Runtime Stage ----
FROM eclipse-temurin:21-jre-alpine
WORKDIR /app

COPY --from=build /app/target/*.jar app.jar

# Non-root UID required by WSO2 Choreo (and works on Render/HF too)
RUN adduser -D -u 10014 aerohub && chown -R 10014:10014 /app
USER 10014

EXPOSE 8080

ENTRYPOINT ["sh", "-c", "java -Xms128m -Xmx384m -Dserver.port=${PORT:-8080} -jar /app/app.jar"]
