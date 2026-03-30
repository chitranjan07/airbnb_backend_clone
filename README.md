<<<<<<< HEAD
# Airbnb Backend Clone

## Overview
A simplified backend inspired by Airbnb with authentication, property listings, booking system, payments, and reviews.

## Features
- User authentication
- Property listings CRUD
- Search & filters
- Booking system
- Payments (Stripe simulation)
- Reviews & ratings

## Tech Stack
- Node.js + Express
- MongoDB / PostgreSQL
- JWT Authentication
- Stripe API (test mode)

## Getting Started
1. Clone the repo
2. Install dependencies: `npm install`
3. Run server: `npm start`

## License
MIT
=======
# 🏠 Airbnb-like Backend API

A production-ready RESTful backend built with Node.js, Express, MongoDB, JWT, and Stripe.

---

## ✨ Features

- **Auth** – JWT access + refresh token rotation, bcrypt password hashing, role-based access (user / host / admin)
- **Users** – Profile management, avatar upload, public profiles
- **Properties** – Full CRUD for listings, full-text search, pagination, filtering, image uploads
- **Bookings** – Double-booking prevention, status state machine, date validation
- **Payments** – Stripe Payment Intents, webhook verification, refund tracking
- **Reviews** – Post-stay reviews, sub-ratings, aggregate rating recalculation, host responses
- **Security** – Helmet, CORS, rate limiting, NoSQL injection sanitisation, input validation (Joi)
- **Observability** – Structured Winston logging, Morgan HTTP logging, health check endpoint
- **Docker** – Multi-stage Dockerfile, docker-compose with MongoDB + Mongo Express

---

## 🗂 Project Structure

```
src/
├── config/         # DB + Stripe clients
├── controllers/    # Thin HTTP layer – parse req, call service, send response
├── middleware/     # Auth, error handler, rate limiter, upload, validation
├── models/         # Mongoose schemas (User, Property, Booking, Review, Payment)
├── routes/         # Express routers (+ webhook router)
├── services/       # Business logic (auth, user, property, booking, payment, review)
├── utils/          # Logger, AppError classes, apiResponse helpers
├── validators/     # Joi schemas
├── app.js          # Express app setup
└── server.js       # HTTP server bootstrap + graceful shutdown
```

---

## 🚀 Quick Start

### Prerequisites
- Node.js ≥ 18
- MongoDB running locally **or** a MongoDB Atlas URI
- Stripe test-mode API keys (optional – simulator works without real keys)

### 1. Install

```bash
git clone <repo>
cd airbnb-backend
npm install
```

### 2. Configure environment

```bash
cp .env.example .env
# Edit .env and fill in your values
```

### 3. Run (development)

```bash
npm run dev          # nodemon with hot-reload
```

### 4. Run (production)

```bash
npm start
```

---

## 🐳 Docker

```bash
# Production only
docker compose up -d

# With Mongo Express UI at http://localhost:8081
docker compose --profile dev up -d
```

---

## 🌐 API Routes

All routes are prefixed with `/api/v1`.

### Auth  `/api/v1/auth`

| Method | Path               | Auth | Description                        |
|--------|--------------------|------|------------------------------------|
| POST   | /register          | –    | Create account (user or host)      |
| POST   | /login             | –    | Login, returns token pair          |
| POST   | /refresh           | –    | Rotate access + refresh tokens     |
| POST   | /logout            | ✅   | Invalidate refresh token           |
| GET    | /me                | ✅   | Get current user profile           |
| PATCH  | /change-password   | ✅   | Change password                    |

### Users  `/api/v1/users`

| Method | Path           | Auth     | Description                  |
|--------|----------------|----------|------------------------------|
| GET    | /profile       | ✅       | My full profile               |
| PATCH  | /profile       | ✅       | Update name / phone / bio     |
| POST   | /avatar        | ✅       | Upload avatar image           |
| GET    | /bookings      | ✅       | My booking history            |
| GET    | /listings      | ✅ host  | My property listings          |
| GET    | /:userId       | –        | Public profile of any user    |

### Properties  `/api/v1/properties`

| Method | Path                        | Auth      | Description                          |
|--------|-----------------------------|-----------|--------------------------------------|
| GET    | /                           | –         | List + search + filter properties    |
| GET    | /:propertyId                | –         | Get single property                  |
| GET    | /:propertyId/availability   | –         | Check date availability              |
| GET    | /:propertyId/reviews        | –         | Get property reviews (paginated)     |
| POST   | /                           | ✅ host   | Create new listing                   |
| PATCH  | /:propertyId                | ✅ host   | Update listing                       |
| DELETE | /:propertyId                | ✅ host   | Soft-delete listing                  |
| POST   | /:propertyId/images         | ✅ host   | Upload property images               |

**Query params for `GET /`:**

| Param        | Type    | Example                      |
|--------------|---------|------------------------------|
| city         | string  | `?city=Barcelona`            |
| country      | string  | `?country=Spain`             |
| minPrice     | number  | `?minPrice=50`               |
| maxPrice     | number  | `?maxPrice=300`              |
| minRating    | number  | `?minRating=4`               |
| amenities    | string  | `?amenities=pool&amenities=wifi` |
| propertyType | string  | `?propertyType=villa`        |
| bedrooms     | number  | `?bedrooms=2`                |
| maxGuests    | number  | `?maxGuests=4`               |
| checkIn      | ISO date| `?checkIn=2025-07-01`        |
| checkOut     | ISO date| `?checkOut=2025-07-10`       |
| sortBy       | string  | `price_asc`, `price_desc`, `rating_desc`, `newest` |
| search       | string  | `?search=beachfront villa`   |
| page         | number  | `?page=2`                    |
| limit        | number  | `?limit=12`                  |

### Bookings  `/api/v1/bookings`

| Method | Path                            | Auth     | Description                        |
|--------|---------------------------------|----------|------------------------------------|
| POST   | /                               | ✅       | Create booking                     |
| GET    | /my                             | ✅       | My bookings (as guest)             |
| GET    | /host                           | ✅ host  | Incoming bookings (as host)        |
| GET    | /:bookingId                     | ✅       | Get single booking                 |
| PATCH  | /:bookingId/status              | ✅ host  | Confirm / reject booking           |
| POST   | /:bookingId/cancel              | ✅       | Cancel booking                     |
| POST   | /:bookingId/payment-intent      | ✅       | Create Stripe Payment Intent       |
| GET    | /:bookingId/payment             | ✅       | Get payment details                |
| POST   | /:bookingId/simulate-webhook    | ✅       | Simulate Stripe webhook (dev only) |

### Reviews  `/api/v1/reviews`

| Method | Path                     | Auth      | Description                  |
|--------|--------------------------|-----------|------------------------------|
| POST   | /                        | ✅        | Submit a review              |
| GET    | /:reviewId               | –         | Get single review            |
| POST   | /:reviewId/response      | ✅ host   | Host reply to a review       |
| DELETE | /:reviewId               | ✅        | Delete own review            |

### Webhook  `/api/v1/webhooks`

| Method | Path    | Description                           |
|--------|---------|---------------------------------------|
| POST   | /stripe | Stripe webhook receiver (raw body)    |

### System

| Method | Path    | Description           |
|--------|---------|-----------------------|
| GET    | /health | Health + uptime check |

---

## 📦 Standard Response Format

```json
{
  "success": true,
  "message": "Properties retrieved",
  "data": [ ... ],
  "meta": {
    "page": 1,
    "limit": 12,
    "total": 87,
    "totalPages": 8,
    "hasNext": true,
    "hasPrev": false
  }
}
```

Error response:

```json
{
  "success": false,
  "message": "Validation failed",
  "errors": [
    { "field": "checkIn", "message": "checkIn must be a valid date" }
  ]
}
```

---

## 🔐 Authentication

Send the JWT in every protected request:

```
Authorization: Bearer <accessToken>
```

When the access token expires (7 days by default), call `POST /api/v1/auth/refresh` with the refresh token to get a new pair.

---

## 💳 Stripe Integration

1. Create a booking → `POST /api/v1/bookings`
2. Create a Payment Intent → `POST /api/v1/bookings/:id/payment-intent`
   - Returns `{ clientSecret, paymentIntentId }`
3. Use Stripe.js on the frontend to confirm payment with `clientSecret`
4. Stripe sends a webhook to `POST /api/v1/webhooks/stripe`
   - `payment_intent.succeeded` → booking status set to `confirmed`, payment to `paid`
   - `payment_intent.payment_failed` → payment status set to `failed`

**Dev shortcut (no real Stripe keys needed):**

```http
POST /api/v1/bookings/:bookingId/simulate-webhook
{ "eventType": "payment_intent.succeeded" }
```

---

## 🛡 Rate Limits

| Endpoint group | Window    | Max requests |
|----------------|-----------|--------------|
| Global API     | 15 min    | 100          |
| Auth endpoints | 15 min    | 10           |
| File uploads   | 60 min    | 30           |

---

## 🧩 Roles

| Role  | Can do                                              |
|-------|-----------------------------------------------------|
| user  | Browse, book, review, manage own profile            |
| host  | Everything user can + create/manage own listings, confirm/reject bookings |
| admin | Full access to all resources                        |

---

## 📝 Environment Variables

See `.env.example` for full list and descriptions.
>>>>>>> 88f2a36 (update v1)
