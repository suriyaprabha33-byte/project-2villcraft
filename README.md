# VILLCRAFT
### *Connecting Rural Artisans to the Digital World.*

Full-stack Rural Handicrafts Marketplace & District-to-Village Craft Development Monitoring System built with React, Tailwind CSS, Framer Motion, Node.js, Express, and MongoDB.

---

## Features Across 6 User Roles

1. **Super Admin**: Platform-wide KPIs, officer creation & district/mandal/village assignment, user & category management, audit logs, platform configuration.
2. **Deputy Director**: *District Handicrafts Development & Monitoring* — district-scoped KPIs, Assistant Director/FMO activity, report approvals, OpenStreetMap cluster maps, PDF & Excel exports.
3. **Assistant Director**: *Handicrafts Field Monitoring & Development* — mandal/village artisan directory, artisan verification, field task scheduling, report review & forwarding to Deputy Director.
4. **Field Monitoring Officer**: *Village-Level Handicrafts Field Monitoring* — daily field visit schedule, browser GPS capture, inspection form with photos, report correction & resubmission.
5. **Artisan / Seller**: 5-step onboarding registration, seller studio dashboard, product CRUD, inventory management, order status updates, revenue & product analytics.
6. **Customer**: Search & filter across 12 craft categories, artisan profiles, cart, wishlist, checkout (Razorpay + COD), order tracking, verified reviews.

---

## Local Setup & Run Commands

### 1. Environment Configuration
Copy `.env.example` to `.env` at the project root:
```bash
cp .env.example .env
```
- Configure `MONGODB_URI` to point to your local MongoDB (`mongodb://127.0.0.1:27017/villcraft`) or MongoDB Atlas URI.
- *(Optional for local demo without a local `mongod` service)*: set `USE_MEMORY_DB=true` in `.env` to run against `mongodb-memory-server`.
- *(Optional)*: add `CLOUDINARY_*` and `RAZORPAY_*` keys in `.env`.

### 2. Install Dependencies
```bash
cd backend && npm install
cd ../frontend && npm install
```

### 3. Run Backend & Frontend Locally
Open two terminals:

**Terminal 1 — Backend API (port 5000):**
```bash
cd backend
npm run dev
```

**Terminal 2 — Frontend Vite App (port 5173):**
```bash
cd frontend
npm run dev
```

Open `http://localhost:5173` in your browser.

### 4. Run Automated Verification Tests
```bash
cd backend
npm test
```

---

## Demo Accounts (Sample Data)
All demo accounts use password `VillCraft@2026` and are clearly tagged `isDemo: true`:
- **Super Admin**: `admin@villcraft.demo`
- **Deputy Director (Visakhapatnam)**: `dd.vizag@villcraft.demo`
- **Deputy Director (East Godavari)**: `dd.godavari@villcraft.demo`
- **Assistant Director (Visakhapatnam)**: `ad.vizag@villcraft.demo`
- **Field Monitoring Officer (Etikoppaka)**: `fmo.etikoppaka@villcraft.demo`
- **Artisan / Seller**: `artisan.etikoppaka@villcraft.demo`
- **Customer**: `customer@villcraft.demo`

---

## Documentation
- [Database Design](docs/database-design.md)
- [API Documentation](docs/api-documentation.md)
- [Project Architecture](docs/project-architecture.md)

---

## Production Deployment

### Option A: Single Full-Stack Service (Render / Railway / VPS)
1. Provision a MongoDB Atlas cluster and copy your `MONGODB_URI`.
2. Set environment variables (`NODE_ENV=production`, `SERVE_FRONTEND=true`, `MONGODB_URI`, `JWT_SECRET`, plus `CLOUDINARY_*` for persistent cloud image storage and `RAZORPAY_*` for live payments).
3. Use `render.yaml` or run:
   ```bash
   npm run install:all
   npm run build
   npm start
   ```
4. Express automatically serves `frontend/dist` with SPA fallback routing, `/api/*`, and `/uploads/*`.

### Option B: Split Deployment (Vercel Frontend + Render/Railway Backend)
1. Deploy `backend/` with `FRONTEND_URL=https://your-frontend.vercel.app` (supports comma-separated origins).
2. Deploy `frontend/` to Vercel (uses `frontend/vercel.json` for React Router rewrites) with `VITE_API_URL=https://your-backend.onrender.com/api`.

### Option C: Docker
```bash
docker build -t villcraft .
docker run -p 5000:5000 -e MONGODB_URI="your_atlas_uri" -e JWT_SECRET="your_secret" villcraft
```
