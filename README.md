# Secure Dashboard

A full-featured user management dashboard with authentication, role-based access control (RBAC), and activity tracking. Built with Next.js 14, Turso (SQLite), and Tailwind CSS.

## Features

- **User Authentication**: Registration with email verification, login with bcrypt-hashed passwords, password reset via email, JWT session management
- **Personalized Dashboard**: User profile with update options, recent activity feed, account settings
- **Role-Based Access Control**: Admin panel for managing users (view/edit roles/delete), regular users restricted to their own dashboard
- **Security**: Input validation with Zod, protection against SQL injection (parameterized queries via Drizzle ORM), XSS protection (React auto-escaping), httpOnly secure cookies, anti-enumeration on forgot-password
- **Responsive UI**: Mobile-first design with Tailwind CSS, collapsible sidebar navigation

## Tech Stack

| Layer      | Technology                  |
| ---------- | --------------------------- |
| Framework  | Next.js 14 (App Router)     |
| Database   | Turso (libSQL / SQLite)     |
| ORM        | Drizzle ORM                 |
| Auth       | JWT (jose) + bcryptjs       |
| Validation | Zod                         |
| Styling    | Tailwind CSS                |
| Email      | Resend (free tier)          |
| Hosting    | Vercel (frontend + API)     |

## Project Setup

### Prerequisites

- Node.js 18+
- A [Turso](https://turso.tech) account (free tier)
- A [Resend](https://resend.com) account (free tier, optional for email)

### 1. Clone and Install

```bash
cd secure-dashboard
npm install
```

### 2. Configure Environment

```bash
cp .env.example .env
```

Edit `.env` with your values:

```
TURSO_DATABASE_URL=libsql://your-db.turso.io
TURSO_AUTH_TOKEN=your-token
JWT_SECRET=generate-with-openssl-rand-base64-32
NEXT_PUBLIC_APP_URL=http://localhost:3000
RESEND_API_KEY=re_your_key        # optional
EMAIL_FROM=onboarding@resend.dev  # optional
```

**Generate a JWT secret:**

```bash
openssl rand -base64 32
```

### 3. Setup Database

Create a Turso database:

```bash
turso db create secure-dashboard
turso db show secure-dashboard --url    # copy the URL
turso db tokens create secure-dashboard # copy the token
```

Push the schema:

```bash
npm run db:push
```

Seed demo users (optional):

```bash
npm run db:seed
```

This creates:
- **Admin**: admin@example.com / Admin123!
- **User**: user@example.com / User1234!

### 4. Run Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

## API Endpoints

### Authentication

| Method | Endpoint                      | Description                  | Auth Required |
| ------ | ----------------------------- | ---------------------------- | ------------- |
| POST   | `/api/auth/register`          | Register a new user          | No            |
| POST   | `/api/auth/login`             | Login and get session cookie | No            |
| POST   | `/api/auth/logout`            | Clear session                | No            |
| POST   | `/api/auth/verify-email`      | Verify email with token      | No            |
| POST   | `/api/auth/forgot-password`   | Request password reset email | No            |
| POST   | `/api/auth/reset-password`    | Reset password with token    | No            |

### User Management

| Method | Endpoint         | Description                | Auth Required |
| ------ | ---------------- | -------------------------- | ------------- |
| GET    | `/api/users/me`  | Get current user profile   | User          |
| PATCH  | `/api/users/me`  | Update profile or password | User          |
| GET    | `/api/users`     | List all users             | Admin         |
| PATCH  | `/api/users`     | Update user role           | Admin         |
| DELETE | `/api/users`     | Delete a user              | Admin         |

### Activity

| Method | Endpoint        | Description           | Auth Required |
| ------ | --------------- | --------------------- | ------------- |
| GET    | `/api/activity` | Get activity log      | User          |

Query params: `limit` (max 100), `userId` (admin only)

## User Roles & Permissions

### Regular User (`user`)
- View and edit own profile (name, email, password)
- View own activity log
- Access dashboard, profile, and settings pages

### Administrator (`admin`)
- All regular user permissions
- Access admin panel (`/dashboard/admin`)
- View all registered users
- Promote/demote users between roles
- Delete user accounts
- View any user's activity log

## Security Measures

1. **Password Hashing**: bcrypt with 12 salt rounds
2. **JWT Sessions**: Signed with HS256, 7-day expiration, httpOnly cookies
3. **Input Validation**: All inputs validated with Zod schemas
4. **SQL Injection Prevention**: Parameterized queries via Drizzle ORM
5. **XSS Protection**: React's built-in escaping + no `dangerouslySetInnerHTML`
6. **CSRF Protection**: SameSite=Lax cookies
7. **Email Enumeration Prevention**: Forgot-password always returns generic message
8. **Route Protection**: Middleware-level auth checks + API-level verification
9. **Role Authorization**: Server-side role checks on all admin endpoints
10. **Secure Cookies**: httpOnly, secure (in production), SameSite=Lax

## Deployment to Vercel

1. Push to GitHub
2. Import project in [Vercel](https://vercel.com)
3. Add environment variables in Vercel dashboard:
   - `TURSO_DATABASE_URL`
   - `TURSO_AUTH_TOKEN`
   - `JWT_SECRET`
   - `NEXT_PUBLIC_APP_URL` (your Vercel URL)
   - `RESEND_API_KEY` (optional)
   - `EMAIL_FROM` (optional)
4. Deploy

## Project Structure

```
src/
├── app/
│   ├── api/
│   │   ├── auth/          # Auth endpoints (register, login, etc.)
│   │   ├── users/         # User management endpoints
│   │   └── activity/      # Activity log endpoint
│   ├── dashboard/         # Protected dashboard pages
│   │   ├── admin/         # Admin-only pages
│   │   ├── profile/       # User profile page
│   │   └── settings/      # Account settings page
│   ├── login/             # Login page
│   ├── register/          # Registration page
│   ├── forgot-password/   # Password reset request page
│   ├── reset-password/    # Password reset form page
│   └── verify-email/      # Email verification page
├── components/            # Reusable UI components
├── hooks/                 # React hooks (useAuth)
├── lib/                   # Server utilities
│   ├── schema.ts          # Database schema (Drizzle)
│   ├── db.ts              # Database connection
│   ├── auth.ts            # JWT & session helpers
│   ├── email.ts           # Email sending (Resend)
│   ├── validators.ts      # Zod validation schemas
│   ├── activity.ts        # Activity logging helper
│   └── seed.ts            # Database seeder
└── middleware.ts           # Route protection middleware
```
