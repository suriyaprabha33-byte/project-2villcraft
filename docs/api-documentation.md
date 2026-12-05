# VILLCRAFT — REST API Documentation

Base URL: `http://localhost:5000/api`
Authentication: `Authorization: Bearer <JWT_TOKEN>`

## 1. Authentication (`/api/auth`)
- `POST /auth/register` — Register Customer account
- `POST /auth/register-artisan` — Multi-step Artisan registration (`pending` verification)
- `POST /auth/login` — Authenticate and receive JWT + user/assignment/artisan context
- `GET /auth/me` — Current authenticated user profile
- `PUT /auth/profile` — Update current user profile

## 2. Public Marketplace & Customer (`/api/marketplace`, `/api/orders`)
- `GET /marketplace/categories` — List active craft categories
- `GET /marketplace/products` — Search & filter products (`search`, `category`, `district`, `minPrice`, `maxPrice`, `sort`)
- `GET /marketplace/products/:id` — Product details + artisan + reviews
- `GET /marketplace/artisans` — Verified rural artisan directory
- `GET /marketplace/artisans/:id` — Artisan public profile + products
- `GET /marketplace/cart`, `POST /marketplace/cart`, `PUT /marketplace/cart`, `DELETE /marketplace/cart/:productId`
- `GET /marketplace/wishlist`, `POST /marketplace/wishlist/toggle`
- `POST /marketplace/reviews` — Submit product review
- `GET /orders/payment-config` — Check Razorpay gateway availability
- `POST /orders` — Place COD or Razorpay order (returns 503 if Razorpay keys are unconfigured)
- `POST /orders/verify-razorpay` — Cryptographically verify Razorpay HMAC-SHA256 signature
- `GET /orders/my-orders`, `GET /orders/:id`

## 3. Artisan Seller Studio (`/api/artisans`)
- `GET /artisans/dashboard` — Earnings, orders, product performance, reviews
- `GET /artisans/profile`, `PUT /artisans/profile`
- `GET /artisans/products`, `POST /artisans/products`, `PUT /artisans/products/:id`, `DELETE /artisans/products/:id`
- `GET /artisans/orders`, `PATCH /artisans/orders/:id/status`

## 4. Field Monitoring & Approval Workflow (`/api/monitoring`)
All endpoints enforce officer district/mandal/village scope via `buildAreaScopeFilter`.
- `GET /monitoring/locations` — Districts, mandals, villages with coordinates
- `GET /monitoring/schemes` — Government/department schemes
- `GET /artisans/monitoring/list`, `PATCH /artisans/monitoring/:id/verify` — Scoped artisan verification
- `GET /monitoring/reports`, `GET /monitoring/reports/:id`, `GET /monitoring/reports/:id/pdf`
- `POST /monitoring/reports` — FMO/AD creates & submits inspection report
- `PUT /monitoring/reports/:id/resubmit` — Authoring officer corrects & resubmits returned report
- `PATCH /monitoring/reports/:id/review` — AD forwards (`forward_to_dd`) or returns; DD approves (`approve`) or returns
- `GET /monitoring/tasks`, `POST /monitoring/tasks`, `PATCH /monitoring/tasks/:id`

## 5. Administration & Analytics (`/api/admin`, `/api/analytics`)
- `GET /admin/overview` — Super Admin platform-wide statistics
- `GET /admin/officers`, `POST /admin/officers`, `PUT /admin/officers/:id/assignment`
- `GET /admin/users`, `PATCH /admin/users/:id/toggle`
- `GET /admin/categories`, `POST /admin/categories`, `PATCH /admin/categories/:id/toggle`
- `GET /admin/products`, `PATCH /admin/products/:id/toggle`
- `GET /admin/audit-logs`, `GET /admin/settings`, `PUT /admin/settings`
- `GET /analytics/overview` — Real MongoDB aggregations (district, mandal, village, category, sales, officer activity)
- `GET /analytics/export/pdf` — Download District/Platform PDF development report
- `GET /analytics/export/excel` — Download multi-sheet Excel `.xlsx` workbook
