# API Testing Guide (Postman)

Here is the step-by-step guide to test the YOOL Card System API.

## 1. Setup Environment
**Base URL**: `http://localhost:3001/api`

## 2. Authentication Flow

### A. Register Admin (First time only)
Create a user to act as Administrator.
- **Method**: `POST`
- **URL**: `{{baseUrl}}/auth/register-admin`
- **Body** (JSON):
  ```json
  {
      "full_name": "Admin User",
      "email": "admin@yool.education",
      "password": "password123",
      "phone": "+212600000000"
  }
  ```
- **Response**: Copy the `token` from the response.

### B. Login
If you already have an account.
- **Method**: `POST`
- **URL**: `{{baseUrl}}/auth/login`
- **Body** (JSON):
  ```json
  {
      "email": "admin@yool.education",
      "password": "password123"
  }
  ```
- **Response**: Copy the `token`.

### C. Configure Auth in Postman
For all subsequent requests:
1. Go to the "Authorization" tab in Postman.
2. Select **Type**: `Bearer Token`.
3. Paste the `token`.

## 3. Card Management

### A. Create a Card
- **Method**: `POST`
- **URL**: `{{baseUrl}}/cards`
- **Body** (JSON):
  ```json
  {
      "user_id": 1,
      "type": "QR",
      "expires_at": "2030-12-31"
  }
  ```
  *(Note: `user_id` must match an existing user ID. The admin user created above has ID 1)*

### B. Get All Cards
- **Method**: `GET`
- **URL**: `{{baseUrl}}/cards`

### C. Verify Card (Critical Endpoint)
Test access validation.
- **Method**: `POST`
- **URL**: `{{baseUrl}}/cards/verify`
- **Body** (JSON):
  ```json
  {
      "uid": "YOOL-QR-XXXXXXXX" 
  }
  ```
  *(Replace `YOOL-QR-XXXXXXXX` with the `uid` returned in the Create Card response)*
