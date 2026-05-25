# Spring Boot Auth Template

A production-ready authentication and authorization scaffold. Copy it, rename the package, and add your domain logic.

## Tech Stack

| Concern | Choice |
|---|---|
| Framework | Spring Boot 3.5.x, Java 21 |
| Security | Spring Security 6 — stateless JWT filter chain |
| Database | PostgreSQL 16 via Spring Data JPA |
| Migrations | Flyway (Hibernate set to `validate`, never auto-DDL) |
| JWT | jjwt 0.12.x (HMAC-SHA256) |
| Mapping | MapStruct |
| Email | Spring Mail / JavaMailSender |

---

## Quick Start

### 1. Start infrastructure

```bash
docker-compose up -d
```

This starts:
- **PostgreSQL** on `localhost:5432` (db=`templatedb`, user/pass=`template`)
- **MailHog** SMTP on `localhost:1025`, web UI on `http://localhost:8025`

Flyway runs automatically on startup and applies V1–V3 migrations.

### 2. Run the application

```bash
# From the backend/ directory
./mvnw spring-boot:run -Dspring-boot.run.profiles=dev
```

The app starts on **http://localhost:8080**.

The `dev` profile activates:
- MailHog SMTP (no auth, no TLS)
- SQL logging
- `DevDataSeeder` — seeds `admin@example.com` / `Admin@123456` with `ROLE_ADMIN` + `ROLE_USER`

### 3. Verify

```bash
curl -s -X POST http://localhost:8080/api/auth/login \
  -H 'Content-Type: application/json' \
  -d '{"email":"admin@example.com","password":"Admin@123456"}' | jq
```

---

## API Reference

### Auth endpoints

| Method | Path | Auth required | Description |
|---|---|---|---|
| POST | `/api/auth/register` | No | Register; sends confirmation email |
| GET | `/api/auth/confirm?token=` | No | Confirm email address |
| POST | `/api/auth/login` | No | Returns access + refresh token |
| POST | `/api/auth/logout` | No | Revokes refresh token |
| POST | `/api/auth/refresh` | No | Returns new access token |
| POST | `/api/auth/forgot-password` | No | Sends reset email |
| POST | `/api/auth/reset-password` | No | Resets password via token |
| POST | `/api/auth/change-password` | JWT | Changes password (requires current) |

### User endpoints

| Method | Path | Auth required | Description |
|---|---|---|---|
| GET | `/api/users/me` | JWT (`ROLE_USER` or `ROLE_ADMIN`) | Current user profile |
| GET | `/api/users/dashboard` | JWT (`ROLE_USER`) | Sample ROLE_USER endpoint |

### Admin endpoints

| Method | Path | Auth required | Description |
|---|---|---|---|
| GET | `/api/admin/dashboard` | JWT (`ROLE_ADMIN`) | Sample ROLE_ADMIN endpoint |
| GET | `/api/admin/users` | JWT (`ROLE_ADMIN`) | Stub — extend with real data |

---

## Example Requests & Responses

### Register

```http
POST /api/auth/register
Content-Type: application/json

{
  "email": "alice@example.com",
  "password": "Secure@123"
}
```

```json
201 Created
{ "message": "Registration successful. Please check your email to confirm your account." }
```

Check MailHog at http://localhost:8025 for the confirmation link.

---

### Confirm email

```
GET /api/auth/confirm?token=<token-from-email>
```

```json
200 OK
{ "message": "Email confirmed. You can now log in." }
```

---

### Login

```http
POST /api/auth/login
Content-Type: application/json

{
  "email": "alice@example.com",
  "password": "Secure@123"
}
```

```json
200 OK
{
  "accessToken": "eyJhbGci...",
  "refreshToken": "550e8400-e29b-...",
  "tokenType": "Bearer"
}
```

---

### Get current user

```http
GET /api/users/me
Authorization: Bearer eyJhbGci...
```

```json
200 OK
{
  "id": "d290f1ee-6c54-4b01-90e6-d701748f0851",
  "email": "alice@example.com",
  "enabled": true,
  "roles": ["ROLE_USER"],
  "createdAt": "2024-06-01T10:00:00Z"
}
```

---

### Refresh access token

```http
POST /api/auth/refresh
Content-Type: application/json

{ "refreshToken": "550e8400-e29b-..." }
```

```json
200 OK
{
  "accessToken": "eyJhbGci... (new)",
  "refreshToken": "550e8400-e29b-... (same)",
  "tokenType": "Bearer"
}
```

---

### Change password (authenticated)

```http
POST /api/auth/change-password
Authorization: Bearer eyJhbGci...
Content-Type: application/json

{
  "currentPassword": "Secure@123",
  "newPassword": "NewSecure@456"
}
```

```json
200 OK
{ "message": "Password changed successfully." }
```

---

### Error response shape

All errors return the same JSON structure:

```json
{
  "timestamp": "2024-06-01T10:05:00Z",
  "status": 400,
  "error": "Bad Request",
  "message": "Validation failed",
  "path": "/api/auth/register",
  "fieldErrors": [
    { "field": "email", "message": "Must be a valid email address" },
    { "field": "password", "message": "Password must be at least 8 characters" }
  ]
}
```

`fieldErrors` is omitted when there are no field-level validation failures.

---

## Environment Variables

| Variable | Default | Notes |
|---|---|---|
| `DB_URL` | `jdbc:postgresql://localhost:5432/templatedb` | |
| `DB_USERNAME` | `template` | |
| `DB_PASSWORD` | `template` | |
| `JWT_SECRET` | `change-me-to-a-very-long-secret-key-at-least-32-chars!!` | **Change in production. Min 32 chars.** |
| `JWT_ACCESS_TOKEN_EXPIRY_MS` | `900000` | 15 minutes |
| `JWT_REFRESH_TOKEN_EXPIRY_MS` | `604800000` | 7 days |
| `MAIL_HOST` | `smtp.gmail.com` | Dev profile overrides to `localhost` |
| `MAIL_PORT` | `587` | Dev profile overrides to `1025` |
| `MAIL_USERNAME` | _(empty)_ | |
| `MAIL_PASSWORD` | _(empty)_ | |
| `MAIL_FROM` | `noreply@example.com` | |
| `FRONTEND_BASE_URL` | `http://localhost:3000` | Base URL for email links |
| `EMAIL_VERIFICATION_EXPIRY_MS` | `86400000` | 24 hours |
| `PASSWORD_RESET_EXPIRY_MS` | `3600000` | 1 hour |
| `PORT` | `8080` | |

---

## Local Email (MailHog)

MailHog is a local SMTP catcher — no emails actually leave your machine.

- Start: `docker-compose up -d mailhog`
- Web UI: http://localhost:8025 — view all sent emails here
- The `dev` profile wires Spring Mail to MailHog automatically (no config needed)

To swap in a different catcher (e.g. Mailpit), just point `MAIL_HOST` and `MAIL_PORT` at it.

---

## Package Structure

```
com.example.template
├── TemplateApplication.java
├── admin.controller          AdminController          — ROLE_ADMIN sample endpoints
├── auth
│   ├── controller            AuthController           — all /api/auth/* endpoints
│   ├── dto                   request/response DTOs
│   └── service               AuthService              — registration, login, tokens, passwords
├── config
│   ├── AppConfig             @EnableAsync
│   └── DevDataSeeder         seeds admin@example.com (dev profile only)
├── email
│   └── EmailService          async email via JavaMailSender
├── exception
│   ├── ApiException          runtime exception with HTTP status
│   ├── ErrorResponse         uniform JSON error shape
│   ├── FieldError            field-level validation error
│   └── GlobalExceptionHandler  @RestControllerAdvice
├── security
│   ├── JwtService            token generation & validation
│   ├── JwtAuthenticationFilter  per-request JWT extraction
│   ├── UserDetailsServiceImpl   loads User → UserDetails
│   ├── SecurityConfig           filter chain, BCrypt, AuthenticationManager
│   ├── JwtAuthenticationEntryPoint  JSON 401
│   └── JwtAccessDeniedHandler      JSON 403
└── user
    ├── controller            UserController           — /api/users/*
    ├── dto                   UserResponse
    ├── entity                User, Role, *Token entities
    ├── mapper                UserMapper (MapStruct)
    ├── repository            Spring Data JPA repositories
    └── service               UserService
```

---

## Design Decisions

### JWT: access + refresh token split
Short-lived access tokens (15 min) travel in the `Authorization` header for every API call. Long-lived refresh tokens (7 days) are stored server-side in `refresh_tokens` so they can be individually revoked on logout or password change — something pure stateless JWT can't do.

### Roles stored in the JWT
Roles are embedded as a `roles` claim so the authorization filter doesn't need a DB lookup on every request. The trade-off: role changes take up to 15 minutes to propagate (until the current access token expires). Acceptable for most apps; if you need immediate revocation, add a token version/nonce checked against the DB.

### Flyway owns the schema
`ddl-auto: validate` means Hibernate validates entities against the schema but never creates or alters tables. All structural changes go through numbered Flyway migrations, giving you a full audit trail and safe rollback path.

### Email enumeration prevention
`/api/auth/forgot-password` always returns the same success message regardless of whether the email exists in the database. This prevents probing which emails are registered.

### `@Async` email sending
Email is dispatched in a fire-and-forget thread so the HTTP response is returned immediately. The token is persisted before the async call, so by the time email delivery completes (even milliseconds later), the DB row is committed.

### BCrypt cost factor
BCryptPasswordEncoder uses the default cost of 10 — roughly 100 ms/hash on a modern CPU, which is the OWASP minimum recommendation. Increase to 12–13 for higher-value accounts.

---

## Extending for a New Project

1. **Rename the package** — find/replace `com.example.template` → `com.yourcompany.yourapp`
2. **Rename the artifact** in `pom.xml` and `TemplateApplication.java`
3. **Add your domain entities** alongside `user/entity/` and write Flyway migrations for them
4. **Protect new endpoints** with `@PreAuthorize("hasRole('USER')")` (or `ADMIN`) — the filter chain and method security are already wired
5. **Customize email templates** in `EmailService` — swap the inline HTML for Thymeleaf/Freemarker templates when they grow complex
6. **Configure production SMTP** via environment variables — no code changes needed
7. **Change the JWT secret** — set `JWT_SECRET` to the output of `openssl rand -base64 48`
8. **Remove `DevDataSeeder`** or move it behind a `@ConditionalOnProperty` if you don't want dev seeds in staging

---

## Running Tests

The integration test is disabled by default because it needs PostgreSQL.

```bash
# Start the DB, then run with dev profile
docker-compose up -d
mvn test -Dspring.profiles.active=dev
```

For CI, add [Testcontainers](https://testcontainers.com/):

```xml
<dependency>
    <groupId>org.testcontainers</groupId>
    <artifactId>postgresql</artifactId>
    <scope>test</scope>
</dependency>
```

Then annotate your test with `@Testcontainers` + `@Container PostgreSQLContainer` and remove `@Disabled`.
