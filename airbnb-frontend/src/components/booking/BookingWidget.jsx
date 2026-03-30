import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { format, differenceInCalendarDays } from 'date-fns'
import { useAuth } from '../../context/AuthContext'
import { formatPrice } from '../../utils'
import { Spinner } from '../ui'
import toast from 'react-hot-toast'

export default function BookingWidget({ property }) {
  const { isAuthenticated } = useAuth()
  const navigate = useNavigate()
  const [checkIn, setCheckIn] = useState('')
  const [checkOut, setCheckOut] = useState('')
  const [adults, setAdults] = useState(1)

  const nights = checkIn && checkOut
    ? Math.max(0, differenceInCalendarDays(new Date(checkOut), new Date(checkIn)))
    : 0

  const subtotal = nights * (property?.price?.perNight || 0)
  const cleaningFee = property?.price?.cleaningFee || 0
  const serviceFee = property?.price?.serviceFee || 0
  const total = subtotal + cleaningFee + serviceFee

  const handleBook = () => {
    if (!isAuthenticated) {
      toast.error('Please log in to make a booking')
      navigate('/login')
      return
    }
    if (!checkIn || !checkOut) {
      toast.error('Please select check-in and check-out dates')
      return
    }
    if (nights < 1) {
      toast.error('Check-out must be after check-in')
      return
    }
    navigate(`/book/${property._id}`, {
      state: { checkIn, checkOut, adults, property },
    })
  }

  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: 0.3 }}
      className="bg-white rounded-2xl border border-gray-200 shadow-card-hover p-6 sticky top-24"
    >
      {/* Price header */}
      <div className="flex items-baseline gap-1 mb-5">
        <span className="font-display font-bold text-2xl text-gray-900">
          {formatPrice(property?.price?.perNight)}
        </span>
        <span className="text-gray-400 text-sm">/ night</span>
        {property?.rating?.count > 0 && (
          <div className="ml-auto flex items-center gap-1">
            <svg className="w-3.5 h-3.5 fill-rouge-500 text-rouge-500" viewBox="0 0 24 24">
              <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/>
            </svg>
            <span className="text-sm font-semibold">{Number(property.rating.average).toFixed(1)}</span>
            <span className="text-gray-400 text-xs">({property.rating.count})</span>
          </div>
        )}
      </div>

      {/* Date fields */}
      <div className="border border-gray-200 rounded-xl overflow-hidden mb-3">
        <div className="grid grid-cols-2 divide-x divide-gray-200">
          <div className="p-3">
            <label className="block text-xs font-bold text-gray-700 mb-1">CHECK-IN</label>
            <input
              type="date"
              value={checkIn}
              min={format(new Date(), 'yyyy-MM-dd')}
              onChange={e => { setCheckIn(e.target.value); if (checkOut <= e.target.value) setCheckOut('') }}
              className="w-full text-sm text-gray-700 bg-transparent outline-none font-body cursor-pointer"
            />
          </div>
          <div className="p-3">
            <label className="block text-xs font-bold text-gray-700 mb-1">CHECK-OUT</label>
            <input
              type="date"
              value={checkOut}
              min={checkIn || format(new Date(), 'yyyy-MM-dd')}
              onChange={e => setCheckOut(e.target.value)}
              className="w-full text-sm text-gray-700 bg-transparent outline-none font-body cursor-pointer"
            />
          </div>
        </div>
        <div className="border-t border-gray-200 p-3">
          <label className="block text-xs font-bold text-gray-700 mb-1">GUESTS</label>
          <div className="flex items-center justify-between">
            <span className="text-sm text-gray-700">{adults} {adults === 1 ? 'adult' : 'adults'}</span>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setAdults(v => Math.max(1, v - 1))}
                className="w-7 h-7 rounded-full border border-gray-300 flex items-center justify-center text-gray-500 hover:border-gray-500 transition-colors disabled:opacity-40"
                disabled={adults <= 1}
              >
                <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 12H4"/>
                </svg>
              </button>
              <span className="w-6 text-center text-sm font-medium">{adults}</span>
              <button
                onClick={() => setAdults(v => Math.min(property?.maxGuests || 10, v + 1))}
                className="w-7 h-7 rounded-full border border-gray-300 flex items-center justify-center text-gray-500 hover:border-gray-500 transition-colors"
              >
                <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4"/>
                </svg>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Book button */}
      <button onClick={handleBook} className="btn-primary w-full py-3.5 text-base rounded-xl mb-4">
        {nights > 0 ? `Reserve · ${nights} night${nights > 1 ? 's' : ''}` : 'Check availability'}
      </button>

      <p className="text-center text-xs text-gray-400 mb-5">You won't be charged yet</p>

      {/* Price breakdown */}
      {nights > 0 && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="space-y-3 border-t border-gray-100 pt-4"
        >
          <div className="flex justify-between text-sm text-gray-700">
            <span>{formatPrice(property.price.perNight)} × {nights} night{nights > 1 ? 's' : ''}</span>
            <span>{formatPrice(subtotal)}</span>
          </div>
          {cleaningFee > 0 && (
            <div className="flex justify-between text-sm text-gray-700">
              <span>Cleaning fee</span>
              <span>{formatPrice(cleaningFee)}</span>
            </div>
          )}
          {serviceFee > 0 && (
            <div className="flex justify-between text-sm text-gray-700">
              <span>Service fee</span>
              <span>{formatPrice(serviceFee)}</span>
            </div>
          )}
          <div className="flex justify-between font-bold text-gray-900 border-t border-gray-100 pt-3">
            <span>Total</span>
            <span>{formatPrice(total)}</span>
          </div>
        </motion.div>
      )}
    </motion.div>
  )
}
