import { format, differenceInCalendarDays } from 'date-fns'

export const formatPrice = (n, currency = 'USD') =>
  new Intl.NumberFormat('en-US', { style: 'currency', currency, maximumFractionDigits: 0 }).format(n)

export const formatDate = (d, fmt = 'MMM d, yyyy') => format(new Date(d), fmt)

export const countNights = (checkIn, checkOut) =>
  Math.max(0, differenceInCalendarDays(new Date(checkOut), new Date(checkIn)))

export const buildImageUrl = (path) => {
  if (!path) return 'https://images.unsplash.com/photo-1564013799919-ab600027ffc6?w=800&q=80'
  if (path.startsWith('http')) return path
  return `http://localhost:5000${path}`
}

export const clamp = (n, min, max) => Math.min(Math.max(n, min), max)

export const truncate = (str, len = 80) =>
  str?.length > len ? str.slice(0, len) + '…' : str

export const cn = (...classes) => classes.filter(Boolean).join(' ')

// Placeholder images by seed (Unsplash collection)
const UNSPLASH_IDS = [
  'photo-1564013799919-ab600027ffc6',
  'photo-1600585154340-be6161a56a0c',
  'photo-1580587771525-78b9dba3b914',
  'photo-1512917774080-9991f1c4c750',
  'photo-1613490493576-7fde63acd811',
  'photo-1571896349842-33c89424de2d',
  'photo-1502005097973-6a7082348e28',
  'photo-1560448204-e02f11c3d0e2',
  'photo-1600596542815-ffad4c1539a9',
  'photo-1493809842364-78817add7ffb',
]

export const placeholderImage = (seed = 0) =>
  `https://images.unsplash.com/${UNSPLASH_IDS[seed % UNSPLASH_IDS.length]}?w=800&q=80`
