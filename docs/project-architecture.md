# VILLCRAFT — Project Architecture

## Overview
VillCraft combines a cultural rural handicrafts e-commerce marketplace with a hierarchical, jurisdiction-scoped Craft Development & Field Monitoring System.

## Architecture Layers

1. **Frontend (`frontend/`)**:
   - **React 18 + Vite + Tailwind CSS + Framer Motion + Lucide React**
   - Dual visual themes:
     - *Marketplace Layout*: Terracotta (`#C85A32`), Forest Green (`#1F4D36`), Cream (`#FAF6EE`), Warm Beige (`#EDE3D2`), Gold (`#C99738`)
     - *Administrative & Monitoring Layout*: Navy (`#0F2744`), White, Gold (`#C99738`), Emerald Green (`#1F6E4A`), featuring the custom **VILLCRAFT – RURAL CRAFT MONITORING** emblem
   - **Recharts** for interactive Bar, Pie, and Line analytics charts
   - **React-Leaflet + OpenStreetMap** for village craft cluster maps

2. **Backend (`backend/`)**:
   - **Node.js + Express.js** REST API
   - **Security**: Helmet HTTP headers, CORS, express-rate-limit, express-validator, bcryptjs (12 rounds), JWT RBAC, and `buildAreaScopeFilter` jurisdiction enforcement
   - **File Storage**: Cloudinary integration with automatic fallback to validated Multer disk uploads (`/uploads`)
   - **Reporting & Exports**: `pdfkit` PDF generation + `exceljs` multi-sheet Excel export
   - **Payments**: Genuine Razorpay order creation + HMAC-SHA256 verification (returns `503` if keys are unconfigured) plus Cash on Delivery

3. **Multi-Tier Monitoring Workflow**:
   ```
   Field Monitoring Officer (draft / submitted)
          ↓
   Assistant Director (under_review -> returned_for_correction OR forward_to_dd)
          ↓
   Deputy Director (under_review -> returned_for_correction OR approved)
          ↓
   District Monitoring Report + Audit Trail (ReportApprovals & AuditLogs)
   ```
