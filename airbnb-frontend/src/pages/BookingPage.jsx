import { useState } from 'react'
import { useParams, useLocation, useNavigate, Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { format, differenceInCalendarDays } from 'date-fns'
import { bookingService } from '../services'
import Layout from '../components/layout/Layout'
import { Spinner } from '../components/ui'
import { formatPrice, placeholderImage } from '../utils'
import toast from 'react-hot-toast'

const Step = ({ number, label, active, done }) => (
  <div className="flex items-center gap-2">
    <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold transition-all ${
      done ? 'bg-green-500 text-white' : active ? 'bg-rouge-500 text-white' : 'bg-gray-200 text-gray-500'
    }`}>
      {done ? '✓' : number}
    </div>
    <span className={`text-sm font-medium hidden sm:block ${active ? 'text-gray-900' : 'text-gray-400'}`}>
      {label}
    </span>
  </div>
)

const Divider = () => <div className="flex-1 h-px bg-gray-200 mx-2" />

export default function BookingPage() {
  const { propertyId } = useParams()
  const { state } = useLocation()
  const navigate = useNavigate()
  const [step, setStep] = useState(1) // 1=review, 2=payment, 3=confirm
  const [bookingId, setBookingId] = useState(null)
  const [loading, setLoading] = useState(false)
  const [cardNum, setCardNum] = useState('')
  const [specialRequests, setSpecialRequests] = useState('')

  // Data from booking widget navigation state
  const { checkIn, checkOut, adults = 1, property } = state || {}

  if (!checkIn || !checkOut || !property) {
    return (
      <Layout>
        <div className="section-pad py-20 text-center">
          <p className="text-gray-500 text-lg mb-4">No booking details found.</p>
          <Link to={`/properties/${propertyId}`} className="btn-primary">
            Back to property
          </Link>
        </div>
      </Layout>
    )
  }

  const nights = differenceInCalendarDays(new Date(checkOut), new Date(checkIn))
  const subtotal = nights * (property.price?.perNight || 0)
  const cleaningFee = property.price?.cleaningFee || 0
  const serviceFee = property.price?.serviceFee || 0
  const total = subtotal + cleaningFee + serviceFee

  const img = property.images?.[0]
    ? property.images[0].startsWith('http')
      ? property.images[0]
      : `http://localhost:5000${property.images[0]}`
    : placeholderImage(0)

  // Step 1 → Create booking
  const handleCreateBooking = async () => {
    setLoading(true)
    try {
      const res = await bookingService.create({
        propertyId,
        checkIn,
        checkOut,
        guests: { adults, children: 0, infants: 0 },
        specialRequests,
      })
      setBookingId(res.data._id)
      setStep(2)
      toast.success('Booking created! Proceed to payment.')
    } catch (err) {
      toast.error(err?.message || 'Failed to create booking')
    } finally {
      setLoading(false)
    }
  }

  // Step 2 → Simulate payment
  const handlePayment = async () => {
    if (!cardNum || cardNum.replace(/\s/g, '').length < 16) {
      toast.error('Enter a valid 16-digit card number')
      return
    }
    setLoading(true)
    try {
      // Create payment intent then simulate webhook
      await bookingService.createPaymentIntent(bookingId)
      await bookingService.simulatePayment(bookingId)
      setStep(3)
      toast.success('Payment successful! 🎉')
    } catch (err) {
      toast.error(err?.message || 'Payment failed')
    } finally {
      setLoading(false)
    }
  }

  const formatCard = (v) =>
    v.replace(/\D/g, '').slice(0, 16).replace(/(.{4})/g, '$1 ').trim()

  return (
    <Layout>
      <div className="section-pad py-10">
        {/* Steps */}
        <div className="flex items-center max-w-lg mx-auto mb-10">
          <Step number={1} label="Review" active={step === 1} done={step > 1} />
          <Divider />
          <Step number={2} label="Payment" active={step === 2} done={step > 2} />
          <Divider />
          <Step number={3} label="Confirmed" active={step === 3} done={false} />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-5 gap-10 max-w-5xl mx-auto">
          {/* LEFT: Steps content */}
          <div className="lg:col-span-3">
            {/* ── STEP 1: Review ── */}
            {step === 1 && (
              <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} className="space-y-6">
                <h2 className="font-display font-bold text-2xl text-gray-900">Review your trip</h2>

                <div className="bg-white border border-gray-200 rounded-2xl p-5 space-y-4">
                  <div>
                    <h4 className="text-xs font-bold text-gray-500 uppercase tracking-wide mb-1">Dates</h4>
                    <p className="font-medium text-gray-900">
                      {format(new Date(checkIn), 'MMM d')} → {format(new Date(checkOut), 'MMM d, yyyy')}
                    </p>
                    <p className="text-sm text-gray-400">{nights} night{nights !== 1 ? 's' : ''}</p>
                  </div>
                  <div className="border-t border-gray-100 pt-3">
                    <h4 className="text-xs font-bold text-gray-500 uppercase tracking-wide mb-1">Guests</h4>
                    <p className="font-medium text-gray-900">{adults} adult{adults !== 1 ? 's' : ''}</p>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Special requests <span className="text-gray-400 font-normal">(optional)</span>
                  </label>
                  <textarea
                    value={specialRequests}
                    onChange={e => setSpecialRequests(e.target.value)}
                    placeholder="Any special requests or notes for the host?"
                    rows={3}
                    className="input-base resize-none"
                    maxLength={500}
                  />
                </div>

                <div className="bg-sand-50 rounded-xl p-4 border border-sand-200 text-sm text-gray-600">
                  <p className="font-semibold text-gray-800 mb-1">Cancellation policy</p>
                  <p>Free cancellation before check-in. Review the full policy on the listing page.</p>
                </div>

                <button
                  onClick={handleCreateBooking}
                  disabled={loading}
                  className="btn-primary w-full py-4 text-base"
                >
                  {loading ? <Spinner size="sm" /> : 'Continue to payment →'}
                </button>
              </motion.div>
            )}

            {/* ── STEP 2: Payment ── */}
            {step === 2 && (
              <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} className="space-y-6">
                <h2 className="font-display font-bold text-2xl text-gray-900">Payment details</h2>

                <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 text-sm text-blue-700 flex items-start gap-2">
                  <svg className="w-4 h-4 mt-0.5 shrink-0" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd"/>
                  </svg>
                  <span>This is a <strong>test environment</strong>. Use any 16-digit number — no real charge will occur.</span>
                </div>

                <div className="bg-white border border-gray-200 rounded-2xl p-5 space-y-4">
                  <div>
                    <label className="text-xs font-bold text-gray-500 uppercase tracking-wide block mb-2">Card number</label>
                    <div className="relative">
                      <input
                        type="text"
                        value={cardNum}
                        onChange={e => setCardNum(formatCard(e.target.value))}
                        placeholder="1234 5678 9012 3456"
                        className="input-base font-mono text-lg tracking-widest pr-12"
                        maxLength={19}
                      />
                      <div className="absolute right-3 top-1/2 -translate-y-1/2 flex gap-1">
                        <div className="w-6 h-4 bg-yellow-400 rounded-sm" />
                        <div className="w-6 h-4 bg-red-500 rounded-sm -ml-2 opacity-80" />
                      </div>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="text-xs font-bold text-gray-500 uppercase tracking-wide block mb-2">Expiry</label>
                      <input type="text" placeholder="MM / YY" className="input-base" />
                    </div>
                    <div>
                      <label className="text-xs font-bold text-gray-500 uppercase tracking-wide block mb-2">CVC</label>
                      <input type="text" placeholder="···" maxLength={4} className="input-base font-mono" />
                    </div>
                  </div>
                  <div>
                    <label className="text-xs font-bold text-gray-500 uppercase tracking-wide block mb-2">Cardholder name</label>
                    <input type="text" placeholder="Jane Doe" className="input-base" />
                  </div>
                </div>

                <div className="flex items-center gap-2 text-xs text-gray-400">
                  <svg className="w-3.5 h-3.5 text-green-500" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M5 9V7a5 5 0 0110 0v2a2 2 0 012 2v5a2 2 0 01-2 2H5a2 2 0 01-2-2v-5a2 2 0 012-2zm8-2v2H7V7a3 3 0 016 0z" clipRule="evenodd"/>
                  </svg>
                  Secured with 256-bit SSL encryption via Stripe
                </div>

                <button
                  onClick={handlePayment}
                  disabled={loading}
                  className="btn-primary w-full py-4 text-base"
                >
                  {loading ? <Spinner size="sm" /> : `Pay ${formatPrice(total)} →`}
                </button>
              </motion.div>
            )}

            {/* ── STEP 3: Confirmed ── */}
            {step === 3 && (
              <motion.div
                initial={{ opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                className="text-center py-12"
              >
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ type: 'spring', damping: 14, delay: 0.1 }}
                  className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6"
                >
                  <svg className="w-10 h-10 text-green-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7"/>
                  </svg>
                </motion.div>
                <h2 className="font-display font-bold text-3xl text-gray-900 mb-3">
                  Booking confirmed! 🎉
                </h2>
                <p className="text-gray-500 mb-2">
                  Your stay at <strong>{property.title}</strong> is booked.
                </p>
                <p className="text-sm text-gray-400 mb-8">
                  Confirmation ID: <span className="font-mono text-gray-700">{bookingId}</span>
                </p>
                <div className="flex flex-col sm:flex-row gap-3 justify-center">
                  <Link to="/bookings" className="btn-primary">
                    View my bookings
                  </Link>
                  <Link to="/properties" className="btn-outline">
                    Explore more
                  </Link>
                </div>
              </motion.div>
            )}
          </div>

          {/* RIGHT: Summary card */}
          <div className="lg:col-span-2">
            <div className="sticky top-24 bg-white border border-gray-200 rounded-2xl shadow-card overflow-hidden">
              <img src={img} alt={property.title} className="w-full h-44 object-cover" />
              <div className="p-5 space-y-4">
                <div>
                  <p className="text-xs text-gray-400 uppercase tracking-wide font-semibold capitalize">
                    {property.propertyType}
                  </p>
                  <h3 className="font-display font-semibold text-lg text-gray-900 leading-snug mt-0.5">
                    {property.title}
                  </h3>
                  <p className="text-sm text-gray-400">
                    {[property.location?.city, property.location?.country].filter(Boolean).join(', ')}
                  </p>
                </div>

                <div className="border-t border-gray-100 pt-4 space-y-2.5 text-sm">
                  <div className="flex justify-between text-gray-600">
                    <span>{formatPrice(property.price?.perNight)} × {nights} night{nights > 1 ? 's' : ''}</span>
                    <span>{formatPrice(subtotal)}</span>
                  </div>
                  {cleaningFee > 0 && (
                    <div className="flex justify-between text-gray-600">
                      <span>Cleaning fee</span>
                      <span>{formatPrice(cleaningFee)}</span>
                    </div>
                  )}
                  {serviceFee > 0 && (
                    <div className="flex justify-between text-gray-600">
                      <span>Service fee</span>
                      <span>{formatPrice(serviceFee)}</span>
                    </div>
                  )}
                  <div className="flex justify-between font-bold text-gray-900 border-t border-gray-100 pt-2.5 text-base">
                    <span>Total (USD)</span>
                    <span>{formatPrice(total)}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  )
}
