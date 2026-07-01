# Hospital Management System — API Documentation

Base URL: `/api`

All protected endpoints require a valid JWT token in the `Authorization` header:
```
Authorization: Bearer <access_token>
```

---

## Authentication

### POST `/api/auth/register`
Register a new user (defaults to patient role).

**Access:** Public

**Request Body:**
```json
{
  "firstName": "John",
  "lastName": "Doe",
  "email": "john@example.com",
  "password": "Password123",
  "phone": "+1234567890",
  "gender": "male",
  "dateOfBirth": "1990-05-15"
}
```

**Response (201):**
```json
{
  "success": true,
  "message": "Registration successful. Please check your email to verify your account."
}
```

---

### GET `/api/auth/verify-email/:token`
Verify a user's email address using the token sent via email.

**Access:** Public

**Response (200):**
```json
{
  "success": true,
  "message": "Email verified successfully"
}
```

---

### POST `/api/auth/login`
Login with email and password. Returns an access token and sets a refresh token as an httpOnly cookie.

**Access:** Public

**Request Body:**
```json
{
  "email": "john@example.com",
  "password": "Password123"
}
```

**Response (200):**
```json
{
  "success": true,
  "accessToken": "eyJhbGciOiJIUzI1NiIs...",
  "user": {
    "_id": "665f...",
    "firstName": "John",
    "lastName": "Doe",
    "email": "john@example.com",
    "role": "patient"
  }
}
```

---

### POST `/api/auth/refresh-token`
Exchange the refresh token cookie for a new access token.

**Access:** Public (requires valid refresh token cookie)

**Response (200):**
```json
{
  "success": true,
  "accessToken": "eyJhbGciOiJIUzI1NiIs...",
  "user": { ... }
}
```

---

### POST `/api/auth/logout`
Invalidate the refresh token and clear the cookie.

**Access:** Authenticated

**Response (200):**
```json
{
  "success": true,
  "message": "Logged out successfully"
}
```

---

### POST `/api/auth/forgot-password`
Send a password reset email.

**Access:** Public

**Request Body:**
```json
{
  "email": "john@example.com"
}
```

**Response (200):**
```json
{
  "success": true,
  "message": "Password reset email sent"
}
```

---

### POST `/api/auth/reset-password/:token`
Reset password using the token from the email.

**Access:** Public

**Request Body:**
```json
{
  "password": "NewPassword123"
}
```

**Response (200):**
```json
{
  "success": true,
  "message": "Password reset successful"
}
```

---

## Users (Admin Only)

### GET `/api/users`
List all users with pagination and optional role filter.

**Access:** Admin

**Query Parameters:**
- `page` (default: 1)
- `limit` (default: 10)
- `role` (optional): `admin`, `doctor`, `patient`
- `search` (optional): search by name or email

**Response (200):**
```json
{
  "success": true,
  "users": [...],
  "totalPages": 5,
  "currentPage": 1,
  "total": 48
}
```

---

### GET `/api/users/me`
Get the currently authenticated user's profile.

**Access:** Any authenticated user

---

### PUT `/api/users/me`
Update the currently authenticated user's profile.

**Access:** Any authenticated user

---

### POST `/api/users`
Create a new user with any role.

**Access:** Admin

---

### PUT `/api/users/:id`
Update a user by ID.

**Access:** Admin

---

### DELETE `/api/users/:id`
Soft-delete a user (sets `isActive: false`).

**Access:** Admin

---

## Departments

### GET `/api/departments`
List all active departments.

**Access:** Authenticated

---

### GET `/api/departments/:id`
Get a department with its doctors.

**Access:** Authenticated

---

### POST `/api/departments`
Create a new department.

**Access:** Admin

**Request Body:**
```json
{
  "name": "Cardiology",
  "description": "Heart and cardiovascular care",
  "headDoctor": "665f..." 
}
```

---

### PUT `/api/departments/:id`
Update a department.

**Access:** Admin

---

### DELETE `/api/departments/:id`
Deactivate a department.

**Access:** Admin

---

## Doctors

### GET `/api/doctors`
List all doctor profiles. Supports filtering by department and specialization.

**Access:** Authenticated

**Query Parameters:**
- `department` (optional): Department ID
- `specialization` (optional): Specialization string

---

### GET `/api/doctors/:id`
Get a doctor's profile with available slots.

**Access:** Authenticated

---

### POST `/api/doctors`
Create a doctor profile (links to an existing User with role=doctor).

**Access:** Admin

**Request Body:**
```json
{
  "user": "665f...",
  "department": "665f...",
  "specialization": "Cardiologist",
  "qualification": ["MBBS", "MD"],
  "experience": 10,
  "consultationFee": 150,
  "availableSlots": [
    { "day": "Mon", "startTime": "09:00", "endTime": "17:00" },
    { "day": "Wed", "startTime": "09:00", "endTime": "13:00" }
  ]
}
```

---

### GET `/api/doctors/:id/appointments`
Get a doctor's appointments.

**Access:** Admin, Own Doctor

---

### GET `/api/doctors/:id/patients`
List patients assigned to a doctor.

**Access:** Admin, Own Doctor

---

## Patients

### GET `/api/patients`
List all patient records.

**Access:** Admin, Doctor

---

### GET `/api/patients/:id`
Get a patient's record with full medical history.

**Access:** Admin, Doctor, Own Patient

---

### POST `/api/patients`
Create a patient record.

**Access:** Admin

**Request Body:**
```json
{
  "user": "665f...",
  "bloodGroup": "O+",
  "allergies": ["Penicillin"],
  "chronicConditions": ["Diabetes"],
  "emergencyContact": {
    "name": "Jane Doe",
    "phone": "+1234567890",
    "relation": "Spouse"
  }
}
```

---

### GET `/api/patients/:id/medical-history`
Get a patient's complete medical history.

**Access:** Admin, Doctor, Own Patient

---

## Appointments

### GET `/api/appointments`
List all appointments with pagination and date filtering.

**Access:** Admin

**Query Parameters:**
- `page`, `limit`
- `date` (optional): Filter by specific date
- `status` (optional): `pending`, `confirmed`, `completed`, `cancelled`

---

### POST `/api/appointments`
Book a new appointment.

**Access:** Patient, Admin

**Request Body:**
```json
{
  "doctor": "665f...",
  "date": "2026-07-15",
  "timeSlot": { "start": "09:00", "end": "09:30" },
  "type": "consultation",
  "reason": "Annual checkup"
}
```

---

### PUT `/api/appointments/:id`
Update an appointment (confirm, complete, add notes).

**Access:** Admin, Own Doctor

---

### PATCH `/api/appointments/:id/cancel`
Cancel an appointment.

**Access:** Admin, Own Doctor, Own Patient

---

### GET `/api/appointments/available-slots`
Get available time slots for a doctor on a specific date.

**Access:** Authenticated

**Query Parameters:**
- `doctorId` (required): Doctor's user ID
- `date` (required): Date in YYYY-MM-DD format

**Response (200):**
```json
{
  "success": true,
  "slots": [
    { "start": "09:00", "end": "09:30" },
    { "start": "09:30", "end": "10:00" },
    { "start": "10:30", "end": "11:00" }
  ]
}
```

---

## Prescriptions

### GET `/api/prescriptions`
List all prescriptions.

**Access:** Admin

---

### POST `/api/prescriptions`
Create a new prescription.

**Access:** Doctor

**Request Body:**
```json
{
  "patient": "665f...",
  "appointment": "665f...",
  "diagnosis": "Hypertension Stage 1",
  "medications": [
    {
      "name": "Lisinopril",
      "dosage": "10mg",
      "frequency": "Once daily",
      "duration": "30 days",
      "instructions": "Take in the morning with water"
    }
  ],
  "notes": "Follow up in 4 weeks"
}
```

---

### GET `/api/prescriptions/patient/:patientId`
Get all prescriptions for a specific patient.

**Access:** Admin, Own Doctor, Own Patient

---

## Lab Reports

### GET `/api/lab-reports`
List all lab reports.

**Access:** Admin

---

### POST `/api/lab-reports`
Create a new lab report.

**Access:** Doctor, Admin

**Request Body:**
```json
{
  "patient": "665f...",
  "doctor": "665f...",
  "testName": "Complete Blood Count",
  "testCategory": "Blood",
  "results": [
    {
      "parameter": "Hemoglobin",
      "value": "14.5",
      "unit": "g/dL",
      "normalRange": "12.0-17.5",
      "status": "normal"
    },
    {
      "parameter": "WBC Count",
      "value": "12000",
      "unit": "cells/mcL",
      "normalRange": "4500-11000",
      "status": "abnormal"
    }
  ],
  "overallStatus": "completed",
  "notes": "Slightly elevated WBC, monitor"
}
```

---

### GET `/api/lab-reports/patient/:patientId`
Get all lab reports for a specific patient.

**Access:** Admin, Own Doctor, Own Patient

---

## Billing

### GET `/api/billing`
List all invoices. Filterable by payment status.

**Access:** Admin

**Query Parameters:**
- `paymentStatus` (optional): `unpaid`, `paid`, `partial`

---

### POST `/api/billing`
Generate a new invoice.

**Access:** Admin

**Request Body:**
```json
{
  "patient": "665f...",
  "appointment": "665f...",
  "items": [
    { "description": "Consultation Fee", "amount": 150 },
    { "description": "Blood Test - CBC", "amount": 45 },
    { "description": "X-Ray", "amount": 200 }
  ],
  "totalAmount": 395,
  "discount": 20,
  "tax": 37.5
}
```

**Response (201):**
```json
{
  "success": true,
  "billing": {
    "invoiceNumber": "INV-20260701-0001",
    "netAmount": 412.5,
    "paymentStatus": "unpaid",
    ...
  }
}
```

---

### PUT `/api/billing/:id`
Update invoice / mark as paid.

**Access:** Admin

---

### GET `/api/billing/patient/:patientId`
Get all invoices for a specific patient.

**Access:** Admin, Own Patient

---

### GET `/api/billing/stats/revenue`
Get monthly revenue statistics for dashboard charts.

**Access:** Admin

**Response (200):**
```json
{
  "success": true,
  "revenue": [
    { "_id": { "year": 2026, "month": 6 }, "total": 15420 },
    { "_id": { "year": 2026, "month": 7 }, "total": 18750 }
  ]
}
```

---

## Beds / Wards

### GET `/api/beds`
List all beds. Filterable by ward type and availability.

**Access:** Admin, Doctor

**Query Parameters:**
- `wardType` (optional): `general`, `semi-private`, `private`, `icu`
- `isOccupied` (optional): `true` or `false`

---

### POST `/api/beds`
Add a new bed.

**Access:** Admin

**Request Body:**
```json
{
  "wardName": "ICU",
  "wardType": "icu",
  "bedNumber": "ICU-001",
  "floor": 3,
  "dailyRate": 500
}
```

---

### PATCH `/api/beds/:id/assign`
Assign a patient to a bed.

**Access:** Admin

**Request Body:**
```json
{
  "patientId": "665f..."
}
```

---

### PATCH `/api/beds/:id/discharge`
Discharge a patient from a bed.

**Access:** Admin

---

### GET `/api/beds/stats/occupancy`
Get bed occupancy statistics.

**Access:** Admin

**Response (200):**
```json
{
  "success": true,
  "stats": {
    "total": 50,
    "occupied": 32,
    "available": 18,
    "occupancyRate": 64
  }
}
```

---

## Error Responses

All errors follow this format:
```json
{
  "success": false,
  "message": "Error description",
  "errors": [] 
}
```

| Status Code | Meaning |
|-------------|--------|
| 400 | Bad Request — validation errors |
| 401 | Unauthorized — missing or invalid token |
| 403 | Forbidden — insufficient role permissions |
| 404 | Not Found — resource doesn't exist |
| 429 | Too Many Requests — rate limit exceeded (100 req / 15 min) |
| 500 | Internal Server Error |
