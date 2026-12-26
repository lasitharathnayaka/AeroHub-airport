---
title: AeroHub Airport Portal
emoji: ✈️
colorFrom: blue
colorTo: indigo
sdk: docker
app_port: 7860
pinned: false
---

# AeroHub

Full-stack international airport management and passenger portal.

## Tech Stack

- **Backend**: Java 21 (LTS), Spring Boot 3, Maven, Spring Web, Spring Data JPA, Spring Security (JWT + RBAC), Spring WebSocket (STOMP), PostgreSQL 16, Flyway, Lombok, Bean Validation, SpringDoc OpenAPI (Swagger)
- **Frontend**: React 18+, TypeScript, Vite, Tailwind CSS, React Router, Axios, `@stomp/stompjs` + `sockjs-client`, Framer Motion, Three.js (`@react-three/fiber` + `@react-three/drei`), Lucide React
- **Infrastructure**: Docker Compose (PostgreSQL 16 + optional Redis via `--profile cache`)

## Project Structure

```text
aerohub/
├── docker-compose.yml
├── README.md
├── .gitignore
├── backend/       # Spring Boot 3 + Java 21 (Maven)
└── frontend/      # React + TypeScript + Tailwind CSS (Vite)
```

## Getting Started

### 1. Start Infrastructure (PostgreSQL)

```bash
docker compose up -d
# Or include optional Redis:
docker compose --profile cache up -d
```

### 2. Run Backend

```bash
cd backend
mvn spring-boot:run -Dspring-boot.run.profiles=dev
```

Swagger UI (once running): `http://localhost:8080/swagger-ui.html`

### 3. Run Frontend

```bash
cd frontend
npm install
npm run dev
```

Frontend dev server: `http://localhost:5173`
