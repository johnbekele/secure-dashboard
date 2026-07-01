# User Roles and Permissions

The Hospital Management System implements Role-Based Access Control (RBAC) with three user roles: **Admin**, **Doctor**, and **Patient**.

---

## Role Overview

### Admin
Full system control. Manages all users, departments, billing, and bed/ward assignments.

### Doctor
Clinical role. Manages appointments, writes prescriptions, creates lab reports for assigned patients.

### Patient
End-user role. Books appointments, views own medical records, prescriptions, lab reports, and bills.

---

## Permissions Matrix

| Feature | Admin | Doctor | Patient |
|---------|:-----:|:------:|:-------:|
| **User Management** | | | |
| View all users | Yes | No | No |
| Create users (any role) | Yes | No | No |
| Edit any user | Yes | No | No |
| Deactivate users | Yes | No | No |
| View own profile | Yes | Yes | Yes |
| Update own profile | Yes | Yes | Yes |
| | | | |
| **Departments** | | | |
| View departments | Yes | Yes | Yes |
| Create/edit/delete departments | Yes | No | No |
| | | | |
| **Doctor Profiles** | | | |
| View all doctors | Yes | Yes | Yes |
| Create doctor profiles | Yes | No | No |
| Edit own doctor profile | No | Yes | No |
| | | | |
| **Patient Records** | | | |
| View all patient records | Yes | Yes* | No |
| View own patient record | N/A | N/A | Yes |
| Create patient records | Yes | No | No |
| Update patient records | Yes | No | Own only |
| View medical history | Yes | Yes* | Own only |
| | | | |
| **Appointments** | | | |
| View all appointments | Yes | No | No |
| View own appointments | N/A | Yes | Yes |
| Book appointments | Yes | No | Yes |
| Confirm appointments | Yes | Yes | No |
| Complete appointments | Yes | Yes | No |
| Cancel appointments | Yes | Own only | Own only |
| View available slots | Yes | Yes | Yes |
| | | | |
| **Prescriptions** | | | |
| View all prescriptions | Yes | No | No |
| Write prescriptions | No | Yes | No |
| Edit prescriptions | No | Own only | No |
| View own prescriptions | N/A | N/A | Yes |
| | | | |
| **Lab Reports** | | | |
| View all lab reports | Yes | No | No |
| Create lab reports | Yes | Yes | No |
| Edit lab reports | Yes | Own only | No |
| View own lab reports | N/A | N/A | Yes |
| | | | |
| **Billing** | | | |
| View all invoices | Yes | No | No |
| Generate invoices | Yes | No | No |
| Mark invoices as paid | Yes | No | No |
| View own bills | N/A | N/A | Yes |
| View revenue statistics | Yes | No | No |
| | | | |
| **Beds / Wards** | | | |
| View all beds | Yes | Yes | No |
| Add/edit beds | Yes | No | No |
| Assign patient to bed | Yes | No | No |
| Discharge patient | Yes | No | No |
| View occupancy stats | Yes | No | No |

\* Doctors can view records and history of patients assigned to them through appointments.

---

## Default Admin Account

On first server startup, a default admin account is automatically created:

- **Email:** `admin@hospital.com`
- **Password:** `Admin@123456`
- **Email Verified:** Yes (auto-verified)

> **Important:** Change this password immediately after first login in a production environment.

---

## How Roles Are Assigned

1. **Self-registration** → Always assigned `patient` role
2. **Admin-created users** → Admin can assign any role (`admin`, `doctor`, `patient`)
3. **Role changes** → Only admins can change a user's role

---

## Authentication Flow

1. User registers → Receives email verification link
2. User verifies email → Account activated
3. User logs in → Receives JWT access token (15 min) + refresh token cookie (7 days)
4. On token expiry → Client auto-refreshes using the httpOnly refresh token cookie
5. User logs out → Refresh token invalidated, cookie cleared

---

## Route Protection

### Backend (Express Middleware)
```
auth.js       → Verifies JWT token, attaches user to request
role.js       → authorize('admin', 'doctor') checks user role
```

Every protected route uses:
```javascript
router.get('/resource', auth, authorize('admin', 'doctor'), controller.method)
```

### Frontend (React)
```
ProtectedRoute.jsx → Checks authentication + role-based access
Sidebar.jsx        → Shows only role-appropriate navigation items
```

Unauthorized access attempts are redirected to `/login` (unauthenticated) or shown a 403 Forbidden page (wrong role).
