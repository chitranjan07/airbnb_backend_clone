# 🏠 StayNest — React Frontend

A modern, production-grade Airbnb-inspired frontend built with React, Vite, Tailwind CSS, Framer Motion, and Axios.

---

## ✨ Feature Highlights

| Feature | Details |
|---------|---------|
| **Design** | Playfair Display + DM Sans — editorial, refined aesthetic |
| **Theme** | Warm neutrals + Airbnb-inspired rouge (#FF385C) accent |
| **Animations** | Framer Motion — staggered cards, page transitions, lightbox |
| **Auth** | JWT with silent refresh, protected routes, role-aware nav |
| **Search** | Full-text + city/country + date availability filtering |
| **Filters** | Sidebar with sort, price, type, amenities, bedrooms, rating |
| **Gallery** | Multi-image viewer with keyboard-navigable lightbox |
| **Booking** | 3-step flow: Review → Payment (Stripe mock) → Confirmation |
| **UX** | Skeleton loaders, toast notifications, empty states, 404 |

---

## 📁 Project Structure

```
src/
├── components/
│   ├── auth/          FormField (reusable input with validation UI)
│   ├── booking/       BookingWidget (sticky price + date selector)
│   ├── layout/        Navbar · Footer · Layout
│   ├── property/      PropertyCard · SearchBar · FilterSidebar
│   └── ui/            Spinner · SkeletonCard · EmptyState · StarRating · Badge
│   └── ProtectedRoute.jsx
├── context/           AuthContext (useReducer + JWT refresh)
├── hooks/             useFetch · useDebounce · useLocalStorage · useInView
├── pages/
│   ├── HomePage.jsx          Hero · Categories · Featured · Stats · CTA
│   ├── PropertiesPage.jsx    Grid + Filter sidebar + Load more
│   ├── PropertyDetailPage.jsx Gallery · Amenities · Reviews · BookingWidget
│   ├── LoginPage.jsx
│   ├── RegisterPage.jsx      Password strength meter · role picker
│   ├── BookingPage.jsx       3-step booking + Stripe mock payment
│   ├── BookingsPage.jsx      Tabbed booking history
│   └── NotFoundPage.jsx
├── services/          api.js (Axios + interceptors) · index.js (all endpoints)
└── utils/             formatPrice · formatDate · placeholderImage · cn
```

---

## 🚀 Quick Start

### Prerequisites
- Node.js ≥ 18
- Backend running on `http://localhost:5000`

### 1. Install

```bash
cd airbnb-frontend
npm install
```

### 2. Configure environment

```bash
cp .env.example .env
# Edit VITE_API_URL if your backend is on a different port
```

### 3. Run

```bash
npm run dev       # → http://localhost:3000
npm run build     # Production build
npm run preview   # Preview production build
```

---

## 🎨 Design System

### Colors
| Token | Value | Usage |
|-------|-------|-------|
| `rouge-500` | `#FF385C` | Primary CTA, icons, accents |
| `sand-50–900` | Warm neutrals | Backgrounds, surfaces |
| Gray scale | Tailwind defaults | Text, borders |

### Typography
| Role | Font |
|------|------|
| Display / headings | Playfair Display (serif) |
| Body / UI | DM Sans |
| Code / mono | DM Mono |

### Component Classes (global CSS)
```
.btn-primary    — Red fill CTA button
.btn-outline    — Black outline button
.btn-ghost      — Transparent ghost button
.input-base     — Standard form input
.glass          — Frosted glass surface
.section-pad    — Responsive horizontal padding + max-width
.skeleton       — Shimmer loading placeholder
```

---

## 🔌 API Integration

All calls go through `src/services/api.js` (Axios instance):

- Auto-attaches `Authorization: Bearer <token>` from localStorage
- On 401: silently refreshes token and retries
- On other errors: shows `react-hot-toast` error notification

### Endpoint map

| Service | Methods |
|---------|---------|
| `authService` | `register · login · logout · getMe · changePassword` |
| `propertyService` | `list · getById · checkAvailability · getReviews · create · update · delete` |
| `bookingService` | `create · getMyBookings · getById · cancel · createPaymentIntent · simulatePayment` |
| `reviewService` | `create · getById` |

---

## 📱 Responsive Breakpoints

| Breakpoint | Layout change |
|------------|---------------|
| `sm` (640px) | 2-col property grid · auth social buttons |
| `md` (768px) | SearchBar goes horizontal · footer 4-col |
| `lg` (1024px) | Filter sidebar always visible · detail 3-col |
| `xl` (1280px) | 4-col property grid on listing page |

---

## ⚡ Performance Notes

- Images: `loading="lazy"` + Unsplash fallbacks for missing images
- Animations: `useInView` intersection observer for off-screen sections
- Search: `useDebounce(400ms)` prevents API spam while typing
- Pagination: "Load more" pattern avoids full-page re-renders

---

## 🗺️ Route Map

| Path | Page | Auth |
|------|------|------|
| `/` | Home | Public |
| `/properties` | Listings + filters | Public |
| `/properties/:id` | Property detail | Public |
| `/login` | Login | Public |
| `/register` | Register | Public |
| `/book/:propertyId` | Booking flow | 🔒 Required |
| `/bookings` | My bookings | 🔒 Required |
| `*` | 404 | Public |
