# HMS Deployment Guide

This guide covers deploying the Hospital Management System using **MongoDB Atlas** (database), **Render** (backend), and **Vercel** (frontend) — all free tiers.

---

## Prerequisites

- GitHub account (repo: `johnbekele/secure-dashboard`)
- MongoDB Atlas account
- Gmail account (for email features)
- Render account
- Vercel account

---

## Step 1: MongoDB Atlas (Database)

1. Go to [mongodb.com/atlas](https://www.mongodb.com/atlas) and create a free account
2. Create a **free M0 cluster**
3. Go to **Database Access** → Add a database user
   - Choose username & password authentication
   - Save the credentials — you'll need them for the connection string
4. Go to **Network Access** → Click **Add IP Address** → Select **Allow Access from Anywhere** (`0.0.0.0/0`)
5. Go to **Database** → Click **Connect** → Choose **Drivers**
6. Copy the connection string:
   ```
   mongodb+srv://<username>:<password>@cluster0.xxxxx.mongodb.net/hospital-ms?retryWrites=true&w=majority
   ```
   Replace `<username>` and `<password>` with your database user credentials.

---

## Step 2: Gmail App Password (for Email Features)

The system sends emails for verification and password reset. You need a Gmail App Password:

1. Go to [myaccount.google.com/security](https://myaccount.google.com/security)
2. Enable **2-Step Verification** if not already enabled
3. Search for **App Passwords** in the security settings
4. Generate a new App Password for "Mail"
5. Save the 16-character password — this is your `EMAIL_PASS`

> **Note:** You must use an App Password, not your regular Gmail password.

---

## Step 3: Deploy Backend on Render (Free)

1. Go to [render.com](https://render.com) and sign in with your GitHub account
2. Click **New** → **Web Service**
3. Connect your `johnbekele/secure-dashboard` repository
4. Configure the service:

   | Setting | Value |
   |---------|-------|
   | **Name** | `hms-api` |
   | **Root Directory** | `server` |
   | **Runtime** | Node |
   | **Build Command** | `npm install` |
   | **Start Command** | `npm start` |
   | **Instance Type** | Free |

5. Go to the **Environment** tab and add these variables:

   | Key | Value |
   |-----|-------|
   | `PORT` | `10000` |
   | `MONGO_URI` | Your MongoDB Atlas connection string from Step 1 |
   | `JWT_SECRET` | A random 64-character hex string (see below) |
   | `JWT_REFRESH_SECRET` | A different random 64-character hex string |
   | `JWT_EXPIRE` | `15m` |
   | `JWT_REFRESH_EXPIRE` | `7d` |
   | `EMAIL_HOST` | `smtp.gmail.com` |
   | `EMAIL_PORT` | `587` |
   | `EMAIL_USER` | Your Gmail address |
   | `EMAIL_PASS` | App Password from Step 2 |
   | `CLIENT_URL` | `https://your-app.vercel.app` (update after Step 4) |
   | `ADMIN_EMAIL` | `admin@hospital.com` |
   | `ADMIN_PASSWORD` | `Admin@123456` |

   **To generate JWT secrets**, run this in your terminal:
   ```bash
   node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
   ```
   Run it twice — once for `JWT_SECRET` and once for `JWT_REFRESH_SECRET`.

6. Click **Deploy Web Service**
7. Wait for the build to complete. Copy the live URL (e.g., `https://hms-api-xxxx.onrender.com`)

> **Note:** The free tier on Render spins down after 15 minutes of inactivity. The first request after inactivity takes ~30 seconds to wake up.

---

## Step 4: Deploy Frontend on Vercel (Free)

1. Go to [vercel.com](https://vercel.com) and sign in with your GitHub account
2. Click **Add New Project**
3. Import the `johnbekele/secure-dashboard` repository
4. Configure the project:

   | Setting | Value |
   |---------|-------|
   | **Framework Preset** | Vite |
   | **Root Directory** | `client` |
   | **Build Command** | `npm run build` |
   | **Output Directory** | `dist` |

5. Add an **Environment Variable**:

   | Key | Value |
   |-----|-------|
   | `VITE_API_URL` | `https://hms-api-xxxx.onrender.com/api` |

   Replace `hms-api-xxxx` with your actual Render service URL from Step 3. Make sure to include `/api` at the end.

6. Click **Deploy**
7. Copy your Vercel URL (e.g., `https://secure-dashboard-xxx.vercel.app`)

---

## Step 5: Update CORS Configuration

After deploying the frontend, go back to Render:

1. Navigate to your `hms-api` service → **Environment**
2. Update `CLIENT_URL` to your actual Vercel URL:
   ```
   https://secure-dashboard-xxx.vercel.app
   ```
3. Render will automatically redeploy with the updated CORS setting

---

## Step 6: Verify Deployment

1. Visit your Vercel URL
2. Login with the default admin credentials:
   - **Email:** `admin@hospital.com`
   - **Password:** `Admin@123456`
3. The admin dashboard should load with full functionality
4. Test these flows:
   - Register a new patient account
   - Check email verification
   - Login as admin and manage users
   - Create departments and doctors

---

## Troubleshooting

| Issue | Solution |
|-------|----------|
| **CORS errors in browser** | Ensure `CLIENT_URL` on Render matches your exact Vercel domain (no trailing slash) |
| **Database connection fails** | Check Atlas Network Access allows `0.0.0.0/0` and credentials are correct in `MONGO_URI` |
| **Emails not sending** | Ensure Gmail 2FA is enabled and you're using an App Password, not your regular password |
| **Render service sleeps** | Normal on free tier. First request after inactivity takes ~30s. Consider upgrading for production |
| **Frontend shows blank page** | Check `VITE_API_URL` is set correctly on Vercel with `/api` suffix |
| **401 errors on all requests** | Verify `JWT_SECRET` and `JWT_REFRESH_SECRET` are set on Render |
| **Build fails on Vercel** | Ensure Root Directory is set to `client` and Framework Preset is `Vite` |

---

## Optional: Custom Domain

### Vercel (Frontend)
1. Go to your project on Vercel → **Settings** → **Domains**
2. Add your custom domain and follow DNS instructions

### Render (Backend)
1. Go to your service on Render → **Settings** → **Custom Domains**
2. Add your API subdomain (e.g., `api.yourdomain.com`)
3. Update `VITE_API_URL` on Vercel to use the new domain
4. Update `CLIENT_URL` on Render to match the frontend domain
