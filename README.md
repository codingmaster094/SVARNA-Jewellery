# Svarna — Jewellery That Tells Your Story

A complete, production-ready women's jewellery e-commerce platform built as a **single Next.js (App Router) project** with TypeScript, Tailwind CSS, Framer Motion, MongoDB Atlas (Mongoose), JWT httpOnly cookie authentication (`jose` + `bcryptjs`), Cloudinary uploads, and pluggable Razorpay / COD checkout.

---

## 1. Local Setup

### Prerequisites
- Node.js 20+
- A MongoDB Atlas cluster (database name: `Svarna-jewellery`)

### Install Dependencies
```bash
npm install
```

### Configure Environment Variables
Copy `.env.example` to `.env.local` and fill in your `MONGODB_URI` (and optional Cloudinary / Razorpay / Upstash Redis keys):

```env
MONGODB_URI=mongodb+srv://<user>:<password>@cluster0.xxxxx.mongodb.net/Svarna-jewellery?retryWrites=true&w=majority
JWT_SECRET=your-long-random-secret-at-least-32-chars
NEXT_PUBLIC_SITE_URL=http://localhost:3000

# Cloudinary (required for Admin image uploads in production on Vercel)
CLOUDINARY_CLOUD_NAME=
CLOUDINARY_API_KEY=
CLOUDINARY_API_SECRET=

# Razorpay (optional; COD works out of the box)
RAZORPAY_KEY_ID=
RAZORPAY_KEY_SECRET=

# Optional Upstash Redis for distributed rate limiting
UPSTASH_REDIS_REST_URL=
UPSTASH_REDIS_REST_TOKEN=

# Local images source directory used by scripts/seed.ts
IMAGES_SOURCE_DIR=C:\Users\UI Designer\Desktop\kalyan-jewellery-images
```

> **Note:** Ensure your `MONGODB_URI` database name is `Svarna-jewellery` with **no spaces**.

---

## 2. Seed the Database

The seed script copies all jewellery images from `IMAGES_SOURCE_DIR` into `public/images/products/`, creates one product per image, and seeds categories, collections, coupons (`WELCOME10`, `SVARNA500`), offers, banners, reels, and an admin user. It is **idempotent** and safe to re-run.

```bash
npm run seed
```

### Default Admin Credentials
- **Email:** `admin@svarnajewels.in`
- **Password:** `SvarnaAdmin@2026`

*(Printed in the console when `npm run seed` completes. Change the password after first login in production.)*

---

## 3. Run Locally

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

---

## 4. MongoDB Atlas Network Access (Required for Vercel)

Vercel serverless functions run across dynamic IP addresses. In **MongoDB Atlas → Network Access → IP Access List**, you **must** allow access from Vercel:
- Add `0.0.0.0/0` (Allow Access from Anywhere), and rely on strong database user credentials + TLS.

---

## 5. Deploy to Vercel

1. Push this repository to GitHub / GitLab / Bitbucket.
2. Import the repository as a **single Next.js project** in Vercel (no `vercel.json` rewrites required).
3. In **Vercel Project Settings → Environment Variables**, add:
   - `MONGODB_URI`
   - `JWT_SECRET`
   - `NEXT_PUBLIC_SITE_URL` (your production `https://...` URL)
   - `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`
   - `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET` (if using Razorpay)
   - `UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN` (optional, for distributed rate limiting)
4. Deploy! All backend Route Handlers (`app/api/**`), SSR/ISR pages, and `proxy.ts` run natively on Vercel's serverless runtime.
