# Hospital Management System (HMS)

A full-stack Hospital Management System built with the MERN stack (MongoDB, Express.js, React, Node.js).

## Features

### Authentication & Security
- User registration with email verification
- JWT-based authentication (access + refresh tokens)
- Password reset via email
- Two-Factor Authentication (2FA) with TOTP
- Encrypted passwords (bcrypt)
- Rate limiting, XSS protection, NoSQL injection prevention

### Role-Based Access Control (RBAC)
- **Admin**: Full CRUD on all resources, user management, billing, bed/ward management
- **Doctor**: View assigned patients, manage appointments, write prescriptions, create lab reports
- **Patient**: View own dashboard, book appointments, view prescriptions, lab reports, and bills

### Hospital Features
- Patient records & medical history
- Doctor profiles & department management
- Appointment scheduling with available slot computation
- Prescription management
- Lab report management
- Billing & invoice generation
- Bed/ward management with occupancy tracking
- Dashboard analytics with charts

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 19, Vite, Tailwind CSS |
| Backend | Node.js, Express.js 5 |
| Database | MongoDB Atlas (Mongoose ODM) |
| Auth | JWT, bcryptjs |
| Charts | Recharts |
| Email | Nodemailer |

## Project Structure

```
hospital-management-system/
├── client/                 # React frontend
│   └── src/
│       ├── api/            # Axios instance
│       ├── components/     # Reusable components
│       ├── contexts/       # Auth context
│       ├── hooks/          # Custom hooks
│       ├── layouts/        # Auth & Dashboard layouts
│       ├── pages/          # Route pages (admin/doctor/patient)
│       └── utils/          # Constants, formatters, validators
├── server/                 # Express backend
│   ├── config/             # DB & email config
│   ├── controllers/        # Route handlers
│   ├── middleware/          # Auth, role, validation, error handling
│   ├── models/             # Mongoose schemas
│   ├── routes/             # API routes
│   ├── templates/          # Email templates
│   ├── utils/              # Helpers (token, email, seed)
│   └── validators/         # Request validation rules
└── README.md
```

## Setup Instructions

### Prerequisites
- Node.js v18+
- MongoDB Atlas account (or local MongoDB)
- Gmail account (for email features, use App Passwords)

### 1. Clone the repository
```bash
git clone <repo-url>
cd hospital-management-system
```

### 2. Backend Setup
```bash
cd server
npm install
```

Create a `.env` file in `/server`:
```env
PORT=5000
MONGO_URI=mongodb+srv://<username>:<password>@cluster0.xxxxx.mongodb.net/hospital-ms
JWT_SECRET=your_secure_jwt_secret
JWT_REFRESH_SECRET=your_secure_refresh_secret
JWT_EXPIRE=15m
JWT_REFRESH_EXPIRE=7d
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your_email@gmail.com
EMAIL_PASS=your_app_password
CLIENT_URL=http://localhost:5173
ADMIN_EMAIL=admin@hospital.com
ADMIN_PASSWORD=Admin@123456
```

Start the backend:
```bash
npm run dev
```

### 3. Frontend Setup
```bash
cd client
npm install
npm run dev
```

The app will be available at `http://localhost:5173`.

### Default Admin Account
On first server start, a default admin is auto-created:
- **Email**: admin@hospital.com
- **Password**: Admin@123456

## API Endpoints Overview

### Authentication (`/api/auth`)
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/register` | Register new user |
| GET | `/verify-email/:token` | Verify email |
| POST | `/login` | Login |
| POST | `/refresh-token` | Refresh access token |
| POST | `/logout` | Logout |
| POST | `/forgot-password` | Request password reset |
| POST | `/reset-password/:token` | Reset password |

### Users (`/api/users`) - Admin only
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/` | List all users |
| GET | `/me` | Get own profile |
| PUT | `/me` | Update own profile |
| POST | `/` | Create user |
| PUT | `/:id` | Update user |
| DELETE | `/:id` | Deactivate user |

### Departments (`/api/departments`)
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/` | List departments |
| POST | `/` | Create (admin) |
| PUT | `/:id` | Update (admin) |
| DELETE | `/:id` | Deactivate (admin) |

### Doctors (`/api/doctors`)
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/` | List doctors |
| GET | `/:id` | Get doctor profile |
| GET | `/:id/appointments` | Doctor's appointments |
| GET | `/:id/patients` | Doctor's patients |

### Appointments (`/api/appointments`)
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/` | List appointments |
| POST | `/` | Book appointment |
| PUT | `/:id` | Update appointment |
| PATCH | `/:id/cancel` | Cancel appointment |
| GET | `/available-slots` | Get available time slots |

### Prescriptions (`/api/prescriptions`)
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/` | List prescriptions |
| POST | `/` | Create (doctor) |
| GET | `/patient/:patientId` | Patient's prescriptions |

### Lab Reports (`/api/lab-reports`)
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/` | List lab reports |
| POST | `/` | Create (doctor/admin) |
| GET | `/patient/:patientId` | Patient's reports |

### Billing (`/api/billing`)
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/` | List invoices |
| POST | `/` | Generate invoice (admin) |
| PUT | `/:id` | Update/mark paid (admin) |
| GET | `/patient/:patientId` | Patient's invoices |
| GET | `/stats/revenue` | Revenue statistics |

### Beds/Wards (`/api/beds`)
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/` | List beds |
| POST | `/` | Add bed (admin) |
| PATCH | `/:id/assign` | Assign patient |
| PATCH | `/:id/discharge` | Discharge patient |
| GET | `/stats/occupancy` | Occupancy stats |

## User Roles & Permissions

| Feature | Admin | Doctor | Patient |
|---------|-------|--------|---------|
| Manage users | Yes | No | No |
| Manage departments | Yes | No | No |
| Manage beds/wards | Yes | No | No |
| View all appointments | Yes | Own only | Own only |
| Confirm/complete appointments | Yes | Yes | No |
| Book appointments | Yes | No | Yes |
| Write prescriptions | No | Yes | No |
| Create lab reports | Yes | Yes | No |
| Generate invoices | Yes | No | No |
| View own profile | Yes | Yes | Yes |
| Update own profile | Yes | Yes | Yes |

## Security Measures

- **Password hashing**: bcrypt with salt rounds of 12
- **JWT tokens**: Short-lived access tokens (15min) + httpOnly refresh token cookies
- **Input validation**: express-validator on all endpoints
- **NoSQL injection prevention**: express-mongo-sanitize
- **XSS protection**: Helmet security headers
- **Rate limiting**: 100 requests per 15 minutes
- **CORS**: Restricted to client origin
- **HTTP Parameter Pollution**: hpp middleware
