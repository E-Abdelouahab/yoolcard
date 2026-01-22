# Security Documentation

## 1. Authentication & Authorization
- **JWT (JSON Web Tokens)**: Used for stateless authentication. Tokens are signed with a secure secret.
- **Bcrypt**: User passwords are hashed using `bcryptjs` before storage.
- **Role-Based Access Control (RBAC)**: Middleware protects admin-only routes.

## 2. Network Security
- **Rate Limiting (DDoS Protection)**:
  - **Global Limit**: 100 requests per 15 minutes per IP.
  - **Auth Limit**: 10 login attempts per 1 hour per IP (Brute-force protection).
- **CORS**: configured to restrict cross-origin requests to trusted domains.

## 3. Web Security Headers (Helmet)
We use `helmet` to set secure HTTP headers:
- `X-Content-Type-Options`: nosniff
- `X-Frame-Options`: SAMEORIGIN
- `Strict-Transport-Security`: Enforced
- `X-XSS-Protection`: Enabled

## 4. Input Validation & Sanitization
- **Express-Validator**: All incoming data is validated for type and format.
- **Sanitization**: Inputs are escaped and trimmed to prevent Injection attacks.
- **Business Logic**: Critical checks (e.g., Expiration Dates) are enforced server-side.

## 5. Audit Logging
- **Activity Logs**: All critical actions (Create, Update, Delete, Verify) are logged to the database with `actor_id` and `timestamp`.
