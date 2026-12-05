# VILLCRAFT — Database Design

All 20 core MongoDB collections (plus `PlatformSettings`) are defined via Mongoose schemas in `backend/models/` with indexes, foreign-key references (`ObjectId`), validation rules, and `isDemo` separation flags.

## Collections Summary

| # | Collection | Model File | Key Relationships & Indexes |
|---|------------|------------|-----------------------------|
| 1 | `Users` | `User.js` | Unique `email`, `role` index, `isDemo` flag, bcrypt `passwordHash` (`select: false`) |
| 2 | `Artisans` | `Artisan.js` | Links `user`, unique `registrationCode`, compound index `(address.district, address.mandal, address.village)` |
| 3 | `Officers` | `Officer.js` | Links `user`, unique `employeeCode`, `designation`, `reportingTo` |
| 4 | `OfficerAssignments` | `OfficerAssignment.js` | Links `officer` & `user`, stores `district`, `mandals[]`, `villages[]` for strict scope filtering |
| 5 | `Products` | `Product.js` | Links `artisan`, `user`, `category`, full-text index across `name`, `description`, `categoryName`, `location.district` |
| 6 | `Categories` | `Category.js` | Unique `name` & `slug`, supports all 12 craft disciplines |
| 7 | `Orders` | `Order.js` | Links `customer` & item `artisan`, unique `orderNumber`, embedded `statusHistory[]` |
| 8 | `Cart` | `Cart.js` | 1:1 `user`, array of `{ product, quantity }` |
| 9 | `Wishlist` | `Wishlist.js` | 1:1 `user`, array of `Product` refs |
| 10 | `Reviews` | `Review.js` | Unique composite `(product, customer)`, tracks `isVerifiedPurchase` |
| 11 | `Payments` | `Payment.js` | Links `order` & `customer`, stores Razorpay order/payment/signature or COD status |
| 12 | `Districts` | `District.js` | Unique `name` & `code`, `centerCoordinates` |
| 13 | `Mandals` | `Mandal.js` | Links `district`, unique `(districtName, name)` |
| 14 | `Villages` | `Village.js` | Links `mandal` & `district`, GPS `coordinates` for Leaflet map markers |
| 15 | `InspectionReports` | `InspectionReport.js` | Unique `reportId`, links `submittedBy`, `artisan`, `assignedAssistantDirector`, `assignedDeputyDirector`, indexed `(location.district, status, inspectionDate)` |
| 16 | `MonitoringTasks` | `MonitoringTask.js` | Unique `taskCode`, links `assignedTo`, `assignedBy`, `artisan`, `linkedReport` |
| 17 | `ReportApprovals` | `ReportApproval.js` | Immutable audit trail of every report transition (`created`, `submitted`, `forwarded_to_dd`, `returned_for_correction`, `resubmitted`, `approved`) |
| 18 | `Notifications` | `Notification.js` | Links `recipient`, `isRead` index |
| 19 | `AuditLogs` | `AuditLog.js` | Tracks actor, role, action, resourceType, district, IP address, timestamp |
| 20 | `Schemes` | `Scheme.js` | Unique `code`, subsidy percentage, target craft categories |
| + | `PlatformSettings` | `PlatformSetting.js` | Singleton config (`commissionPercent`, `shippingFlatFee`, `freeShippingThreshold`) |

## Demo vs Production Data Separation

Seeded demonstration records carry `isDemo: true` and `.demo` domain identifiers, allowing production registrations (`isDemo: false`) to coexist cleanly without mixing real and sample data.
