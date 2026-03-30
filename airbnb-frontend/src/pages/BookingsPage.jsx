import { useState } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { format } from 'date-fns'
import { bookingService } from '../services'
import { useFetch } from '../hooks'
import Layout from '../components/layout/Layout'
import { PageLoader, EmptyState, Badge } from '../components/ui'
import { formatPrice, placeholderImage } from '../utils'
import toast from 'react-hot-toast'

const statusVariant = {
  pending: 'warning',
  confirmed: 'success',
  cancelled: 'danger',
  completed: 'info',
  rejected: 'danger',
}

const TABS = ['all', 'pending', 'confirmed', 'completed', 'cancelled']

export default function BookingsPage() {
  const [activeTab, setActiveTab] = useState('all')
  const [cancelling, setCancelling] = useState(null)

  const { data, loading, refetch } = useFetch(
    () => bookingService.getMyBookings({ limit: 50 }),
    []
  )
  const allBookings = data?.data || []
  const bookings = activeTab === 'all'
    ? allBookings
    : allBookings.filter(b => b.status === activeTab)

  const handleCancel = async (bookingId) => {
    if (!window.confirm('Are you sure you want to cancel this booking?')) return
    setCancelling(bookingId)
    try {
      await bookingService.cancel(bookingId, 'Guest requested cancellation')
      toast.success('Booking cancelled')
      refetch()
    } catch (err) {
      toast.error(err?.message || 'Could not cancel booking')
    } finally {
      setCancelling(null)
    }
  }

  if (loading) return <Layout><PageLoader /></Layout>

  return (
    <Layout>
      <div className="section-pad py-10">
        <div className="max-w-4xl mx-auto">
          <h1 className="font-display font-bold text-3xl text-gray-900 mb-2">My Bookings</h1>
          <p className="text-gray-500 text-sm mb-8">{allBookings.length} total booking{allBookings.length !== 1 ? 's' : ''}</p>

          {/* Tabs */}
          <div className="flex gap-1 overflow-x-auto mb-8 bg-gray-100 p-1 rounded-xl w-fit">
            {TABS.map(tab => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`px-4 py-2 rounded-lg text-sm font-medium capitalize whitespace-nowrap transition-all ${
                  activeTab === tab
                    ? 'bg-white text-gray-900 shadow-sm'
                    : 'text-gray-500 hover:text-gray-700'
                }`}
              >
                {tab}
              </button>
            ))}
          </div>

          {bookings.length === 0 ? (
            <EmptyState
              icon="🗓️"
              title="No bookings here"
              description={activeTab === 'all' ? "You haven't made any bookings yet." : `No ${activeTab} bookings.`}
              action={<Link to="/properties" className="btn-primary">Browse properties</Link>}
            />
          ) : (
            <div className="space-y-4">
              {bookings.map((booking, i) => {
                const property = booking.property
                const img = property?.images?.[0]
                  ? property.images[0].startsWith('http')
                    ? property.images[0]
                    : `http://localhost:5000${property.images[0]}`
                  : placeholderImage(i)

                return (
                  <motion.div
                    key={booking._id}
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.05 }}
                    className="bg-white border border-gray-200 rounded-2xl overflow-hidden shadow-card hover:shadow-card-hover transition-shadow"
                  >
                    <div className="flex flex-col sm:flex-row">
                      {/* Image */}
                      <Link to={`/properties/${property?._id}`} className="shrink-0">
                        <img
                          src={img}
                          alt={property?.title}
                          className="w-full sm:w-44 h-44 sm:h-full object-cover"
                        />
                      </Link>

                      {/* Details */}
                      <div className="flex-1 p-5 flex flex-col justify-between">
                        <div className="flex items-start justify-between gap-3">
                          <div>
                            <Link to={`/properties/${property?._id}`}>
                              <h3 className="font-display font-semibold text-lg text-gray-900 hover:text-rouge-500 transition-colors">
                                {property?.title || 'Property'}
                              </h3>
                            </Link>
                            <p className="text-sm text-gray-400 mt-0.5">
                              {[property?.location?.city, property?.location?.country].filter(Boolean).join(', ')}
                            </p>
                          </div>
                          <Badge variant={statusVariant[booking.status] || 'default'}>
                            {booking.status}
                          </Badge>
                        </div>

                        <div className="mt-4 grid grid-cols-2 sm:grid-cols-4 gap-3 text-sm">
                          <div>
                            <p className="text-xs text-gray-400 mb-0.5">Check-in</p>
                            <p className="font-medium text-gray-800">
                              {format(new Date(booking.checkIn), 'MMM d, yyyy')}
                            </p>
                          </div>
                          <div>
                            <p className="text-xs text-gray-400 mb-0.5">Check-out</p>
                            <p className="font-medium text-gray-800">
                              {format(new Date(booking.checkOut), 'MMM d, yyyy')}
                            </p>
                          </div>
                          <div>
                            <p className="text-xs text-gray-400 mb-0.5">Guests</p>
                            <p className="font-medium text-gray-800">
                              {booking.guests?.adults || 1} adult{(booking.guests?.adults || 1) > 1 ? 's' : ''}
                            </p>
                          </div>
                          <div>
                            <p className="text-xs text-gray-400 mb-0.5">Total</p>
                            <p className="font-bold text-gray-900">
                              {formatPrice(booking.pricing?.total || 0)}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center gap-2 mt-4 pt-3 border-t border-gray-100">
                          <span className="text-xs text-gray-400">
                            Booked {format(new Date(booking.createdAt), 'MMM d, yyyy')}
                          </span>
                          <span className="flex-1" />
                          {['pending', 'confirmed'].includes(booking.status) && (
                            <button
                              onClick={() => handleCancel(booking._id)}
                              disabled={cancelling === booking._id}
                              className="text-xs text-rouge-500 font-medium hover:underline disabled:opacity-50"
                            >
                              {cancelling === booking._id ? 'Cancelling…' : 'Cancel booking'}
                            </button>
                          )}
                          <Link to={`/properties/${property?._id}`} className="text-xs font-medium text-gray-700 hover:text-rouge-500 transition-colors">
                            View property →
                          </Link>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                )
              })}
            </div>
          )}
        </div>
      </div>
    </Layout>
  )
}
