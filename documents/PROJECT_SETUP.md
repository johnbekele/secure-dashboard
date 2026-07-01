# Project Setup Instructions

This guide covers setting up the Hospital Management System for local development.

---

## Prerequisites

- **Node.js** v18 or higher
- **npm** v9 or higher
- **MongoDB Atlas** account (free tier) — or local MongoDB installation
- **Gmail** account with App Password (for email features)
- **Git**

---

## 1. Clone the Repository

```bash
git clone https://github.com/johnbekele/secure-dashboard.git
cd secure-dashboard
```

---

## 2. Backend Setup

### Install dependencies

```bash
cd server
npm install
```

### Configure environment variables

Create a `.env` file in the `server/` directory:

```bash
cp .env.example .env
```

Edit `server/.env` with your values:

```env
# Server
PORT=5000

# MongoDB Atlas
MONGO_URI=mongodb+srv://<username>:<password>@cluster0.xxxxx.mongodb.net/hospital-ms?retryWrites=true&w=majority

# JWT Secrets (generate with: node -e "console.log(require('crypto').randomBytes(64).toString('hex'))")
JWT_SECRET=your_jwt_secret_here
JWT_REFRESH_SECRET=your_jwt_refresh_secret_here
JWT_EXPIRE=15m
JWT_REFRESH_EXPIRE=7d

# Email (Gmail with App Password)
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your_email@gmail.com
EMAIL_PASS=your_16_char_app_password

# Frontend URL (for CORS and email links)
CLIENT_URL=http://localhost:5173

# Default Admin Account
ADMIN_EMAIL=admin@hospital.com
ADMIN_PASSWORD=Admin@123456
```

### MongoDB Atlas Setup

1. Create a free account at [mongodb.com/atlas](https://www.mongodb.com/atlas)
2. Create a free M0 cluster
3. Create a database user under **Database Access**
4. Add your IP under **Network Access** (or `0.0.0.0/0` for development)
5. Click **Connect** → **Drivers** → Copy the connection string
6. Replace `<username>` and `<password>` in the string

### Gmail App Password Setup

1. Enable 2-Step Verification on your Google account
2. Go to [myaccount.google.com/security](https://myaccount.google.com/security)
3. Search "App Passwords" → Generate one for "Mail"
4. Use the 16-character code as `EMAIL_PASS`

### Start the backend server

```bash
# Development mode (auto-restart on changes)
npm run dev

# Production mode
npm start
```

The server will start on `http://localhost:5000`. On first start, it will:
- Connect to MongoDB Atlas
- Create a default admin user if none exists
- Log: `Server running on port 5000`

---

## 3. Frontend Setup

Open a new terminal:

```bash
cd client
npm install
```

### Configure environment variables (optional for local dev)

The Vite proxy handles API routing in development, so no `.env` is needed locally. But you can create one:

```bash
cp .env.example .env
```

```env
VITE_API_URL=http://localhost:5000/api
```

> **Note:** In local development, the Vite dev server proxies `/api` requests to `http://localhost:5000`, so this variable is optional.

### Start the frontend dev server

```bash
npm run dev
```

The app will be available at `http://localhost:5173`.

---

## 4. Verify the Setup

1. Open `http://localhost:5173` in your browser
2. You should see the login page
3. Login with the default admin account:
   - **Email:** `admin@hospital.com`
   - **Password:** `Admin@123456`
4. You should see the Admin Dashboard

### Quick Test Checklist

- [ ] Backend server starts without errors
- [ ] Frontend loads the login page
- [ ] Admin login works
- [ ] Admin Dashboard displays (may show empty data initially)
- [ ] Can navigate to Users, Departments, Beds, Billing pages
- [ ] Can create a new department
- [ ] Can register a new patient account
- [ ] Email verification is sent (check Gmail)

---

## 5. Project Structure

```
secure-dashboard/
├── client/                     # React frontend (Vite + Tailwind CSS)
│   ├── src/
│   │   ├── api/axios.js        # API client with JWT interceptors
│   │   ├── components/         # Reusable UI components
│   │   │   ├── common/         # Button, Input, Modal, Table, etc.
│   │   │   └── charts/         # Dashboard chart components
│   │   ├── contexts/           # AuthContext for auth state
│   │   ├── hooks/              # useFetch, useForm, useAuth
│   │   ├── layouts/            # AuthLayout, DashboardLayout, Sidebar
│   │   ├── pages/              # Route page components
│   │   │   ├── admin/          # Admin dashboard & management pages
│   │   │   ├── auth/           # Login, Register, Reset Password
│   │   │   ├── doctor/         # Doctor dashboard & clinical pages
│   │   │   └── patient/        # Patient dashboard & self-service
│   │   └── utils/              # Constants, formatters, validators
│   ├── tailwind.config.js
│   └── vite.config.js
├── server/                     # Express.js backend
│   ├── config/                 # Database & email configuration
│   ├── controllers/            # Request handlers (10 controllers)
│   ├── middleware/             # auth, role, validate, errorHandler
│   ├── models/                 # Mongoose schemas (9 models)
│   ├── routes/                 # API route definitions (10 route files)
│   ├── templates/              # Email HTML templates
│   ├── utils/                  # Token generation, email, admin seed
│   └── validators/             # express-validator rules
├── documents/                  # Project documentation
└── README.md
```

---

## 6. Available Scripts

### Backend (`server/`)

| Command | Description |
|---------|-------------|
| `npm run dev` | Start with nodemon (auto-restart) |
| `npm start` | Start in production mode |

### Frontend (`client/`)

| Command | Description |
|---------|-------------|
| `npm run dev` | Start Vite dev server on port 5173 |
| `npm run build` | Build for production (outputs to `dist/`) |
| `npm run preview` | Preview the production build locally |

---

## Troubleshooting

| Issue | Solution |
|-------|----------|
| `ECONNREFUSED` on MongoDB | Check your `MONGO_URI` and that your IP is whitelisted in Atlas |
| Emails not sending | Verify Gmail 2FA is on and you're using an App Password |
| CORS errors in browser | Ensure backend is running on port 5000 and `CLIENT_URL=http://localhost:5173` |
| `Cannot find module` errors | Run `npm install` in both `server/` and `client/` directories |
| Port already in use | Kill the process: `lsof -ti:5000 \| xargs kill` or change the port in `.env` |
