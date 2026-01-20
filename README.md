# VulnPulse

VulnPulse é um monorepo com backend Spring Boot + frontend Angular para um feed de vulnerabilidades com watchlist, alertas e newsletter.

## Stack

- **Backend:** Java 21, Spring Boot 3.x, Spring Web, Security, JPA, Validation, Flyway, Actuator, Lombok
- **DB:** PostgreSQL
- **Auth:** JWT (access + refresh) com refresh via cookie HttpOnly
- **Frontend:** Angular 17+ (standalone), Angular Material, RxJS
- **Infra local:** Docker Compose (Postgres + MailHog)

## Estrutura

```
backend/
frontend/
docker-compose.yml
```

## Como rodar (local)

### 1) Infra

```bash
docker compose up -d
```

### 2) Backend

```bash
cd backend
export VULNPULSE_JWT_SECRET="change-me-change-me-change-me-change-me" # 32+ chars
mvn spring-boot:run
```

### 3) Frontend

```bash
cd frontend
npm install
npm start
```

Acesse: `http://localhost:4200`

## Endpoints principais

### Auth

```bash
curl -X POST http://localhost:8080/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"email":"user@example.com","password":"Password123"}'
```

```bash
curl -X POST http://localhost:8080/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"user@example.com","password":"Password123"}'
```

```bash
curl -X POST http://localhost:8080/api/auth/refresh -v
```

### Feed de vulnerabilidades

```bash
curl "http://localhost:8080/api/vulns?query=openssl&severity=high&page=0&size=10"
```

```bash
curl "http://localhost:8080/api/vulns/CVE-2024-1234"
```

### Watchlist

```bash
curl -X POST http://localhost:8080/api/watchlist \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <ACCESS_TOKEN>" \
  -d '{"type":"CPE_PRODUCT","vendor":"apache","product":"httpd"}'
```

```bash
curl -H "Authorization: Bearer <ACCESS_TOKEN>" http://localhost:8080/api/watchlist
```

### Newsletter

```bash
curl -X POST http://localhost:8080/api/newsletter/subscribe \
  -H "Content-Type: application/json" \
  -d '{"email":"user@example.com","frequency":"WEEKLY"}'
```

```bash
curl -X POST http://localhost:8080/api/newsletter/unsubscribe \
  -H "Content-Type: application/json" \
  -d '{"email":"user@example.com"}'
```

### Admin

```bash
curl -H "Authorization: Bearer <ACCESS_TOKEN>" http://localhost:8080/api/admin/ingestion/status
```

```bash
curl -X POST -H "Authorization: Bearer <ACCESS_TOKEN>" http://localhost:8080/api/admin/ingestion/run-now
```

## Observações

- O refresh token é enviado em cookie HttpOnly (`vulnpulse_refresh`).
- Configure `VULNPULSE_JWT_SECRET` com uma chave longa (32+ chars).
- MailHog expõe a UI em `http://localhost:8025`.
