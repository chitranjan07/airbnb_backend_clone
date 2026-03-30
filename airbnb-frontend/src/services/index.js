import api from './api'

// ── Auth ──────────────────────────────────────────────────────────────────────
export const authService = {
  register: (data) => api.post('/auth/register', data),
  login: (data) => api.post('/auth/login', data),
  logout: () => api.post('/auth/logout'),
  getMe: () => api.get('/auth/me'),
  changePassword: (data) => api.patch('/auth/change-password', data),
}

// ── Properties ────────────────────────────────────────────────────────────────
export const propertyService = {
  list: (params) => api.get('/properties', { params }),
  getById: (id) => api.get(`/properties/${id}`),
  checkAvailability: (id, checkIn, checkOut) =>
    api.get(`/properties/${id}/availability`, { params: { checkIn, checkOut } }),
  getReviews: (id, params) => api.get(`/properties/${id}/reviews`, { params }),
  create: (data) => api.post('/properties', data),
  update: (id, data) => api.patch(`/properties/${id}`, data),
  delete: (id) => api.delete(`/properties/${id}`),
}

// ── Bookings ──────────────────────────────────────────────────────────────────
export const bookingService = {
  create: (data) => api.post('/bookings', data),
  getMyBookings: (params) => api.get('/bookings/my', { params }),
  getById: (id) => api.get(`/bookings/${id}`),
  cancel: (id, reason) => api.post(`/bookings/${id}/cancel`, { reason }),
  createPaymentIntent: (id) => api.post(`/bookings/${id}/payment-intent`),
  simulatePayment: (id) =>
    api.post(`/bookings/${id}/simulate-webhook`, { eventType: 'payment_intent.succeeded' }),
}

// ── Reviews ───────────────────────────────────────────────────────────────────
export const reviewService = {
  create: (data) => api.post('/reviews', data),
  getById: (id) => api.get(`/reviews/${id}`),
}
