import { useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { propertyService } from '../services'
import { useFetch } from '../hooks'
import Layout from '../components/layout/Layout'
import BookingWidget from '../components/booking/BookingWidget'
import { StarRating, SkeletonDetail, EmptyState, Badge } from '../components/ui'
import { formatPrice, formatDate, placeholderImage, truncate } from '../utils'

const AMENITY_MAP = {
  wifi: { icon: '📶', label: 'WiFi' },
  pool: { icon: '🏊', label: 'Swimming Pool' },
  parking: { icon: '🚗', label: 'Free Parking' },
  kitchen: { icon: '🍳', label: 'Full Kitchen' },
  ac: { icon: '❄️', label: 'Air Conditioning' },
  gym: { icon: '💪', label: 'Gym / Fitness' },
  heating: { icon: '🔥', label: 'Heating' },
  tv: { icon: '📺', label: 'Smart TV' },
  workspace: { icon: '💻', label: 'Workspace' },
  pet_friendly: { icon: '🐾', label: 'Pet Friendly' },
  smoking_allowed: { icon: '🚬', label: 'Smoking Allowed' },
  elevator: { icon: '🛗', label: 'Elevator' },
  balcony: { icon: '🌅', label: 'Balcony' },
  backyard: { icon: '🌿', label: 'Backyard' },
  bbq: { icon: '🔥', label: 'BBQ Grill' },
  hot_tub: { icon: '🛁', label: 'Hot Tub' },
  washer: { icon: '🫧', label: 'Washer' },
  dryer: { icon: '💨', label: 'Dryer' },
  doorman: { icon: '🚪', label: 'Doorman' },
}

// ── Image Gallery ─────────────────────────────────────────────────────────────
const Gallery = ({ images = [], title }) => {
  const [lightbox, setLightbox] = useState(null)

  const imgs = images.length > 0
    ? images.map(img => img.startsWith('http') ? img : `http://localhost:5000${img}`)
    : Array.from({ length: 5 }, (_, i) => placeholderImage(i))

  return (
    <>
      <div className="grid grid-cols-4 grid-rows-2 gap-2 h-72 sm:h-96 rounded-2xl overflow-hidden">
        {/* Main image */}
        <div className="col-span-2 row-span-2 relative group cursor-pointer" onClick={() => setLightbox(0)}>
          <img src={imgs[0]} alt={title} className="w-full h-full object-cover group-hover:brightness-90 transition" />
        </div>
        {/* Secondary images */}
        {imgs.slice(1, 5).map((src, i) => (
          <div key={i} className="relative group cursor-pointer overflow-hidden" onClick={() => setLightbox(i + 1)}>
            <img src={src} alt="" className="w-full h-full object-cover group-hover:brightness-90 transition" />
            {i === 3 && imgs.length > 5 && (
              <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
                <span className="text-white font-semibold text-sm">+{imgs.length - 5} more</span>
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Lightbox */}
      <AnimatePresence>
        {lightbox !== null && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/95 flex items-center justify-center p-4"
            onClick={() => setLightbox(null)}
          >
            <button
              className="absolute top-4 right-4 text-white/70 hover:text-white btn-ghost p-2"
              onClick={() => setLightbox(null)}
            >
              <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12"/>
              </svg>
            </button>
            <button
              className="absolute left-4 text-white/70 hover:text-white p-2"
              onClick={e => { e.stopPropagation(); setLightbox(i => Math.max(0, i - 1)) }}
            >
              <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7"/>
              </svg>
            </button>
            <motion.img
              key={lightbox}
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              src={imgs[lightbox]}
              alt=""
              className="max-h-[85vh] max-w-full object-contain rounded-xl"
              onClick={e => e.stopPropagation()}
            />
            <button
              className="absolute right-4 text-white/70 hover:text-white p-2"
              onClick={e => { e.stopPropagation(); setLightbox(i => Math.min(imgs.length - 1, i + 1)) }}
            >
              <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7"/>
              </svg>
            </button>
            <div className="absolute bottom-4 text-white/60 text-sm">
              {lightbox + 1} / {imgs.length}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}

// ── Reviews Section ───────────────────────────────────────────────────────────
const ReviewsSection = ({ propertyId }) => {
  const { data, loading } = useFetch(
    () => propertyService.getReviews(propertyId, { limit: 6, sortBy: 'newest' }),
    [propertyId]
  )
  const reviews = data?.data || []

  if (loading) return <div className="skeleton h-40 rounded-xl" />
  if (reviews.length === 0) return (
    <p className="text-gray-400 text-sm italic">No reviews yet. Be the first!</p>
  )

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      {reviews.map((review, i) => (
        <motion.div
          key={review._id}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: i * 0.06 }}
          className="bg-white border border-gray-100 rounded-2xl p-5 shadow-card"
        >
          <div className="flex items-center gap-3 mb-3">
            <div className="w-9 h-9 rounded-full bg-rouge-100 flex items-center justify-center text-rouge-600 font-bold text-sm overflow-hidden shrink-0">
              {review.reviewer?.avatar
                ? <img src={review.reviewer.avatar} alt="" className="w-full h-full object-cover" />
                : review.reviewer?.name?.charAt(0)}
            </div>
            <div className="flex-1 min-w-0">
              <p className="font-semibold text-gray-900 text-sm">{review.reviewer?.name}</p>
              <p className="text-gray-400 text-xs">{formatDate(review.createdAt, 'MMM yyyy')}</p>
            </div>
            <StarRating value={review.rating?.overall} />
          </div>
          <p className="text-gray-600 text-sm leading-relaxed">{truncate(review.comment, 200)}</p>
          {review.hostResponse?.comment && (
            <div className="mt-3 p-3 bg-sand-50 rounded-xl border-l-3 border-rouge-300">
              <p className="text-xs font-semibold text-gray-700 mb-1">Host response</p>
              <p className="text-xs text-gray-500">{truncate(review.hostResponse.comment, 150)}</p>
            </div>
          )}
        </motion.div>
      ))}
    </div>
  )
}

// ── Page ──────────────────────────────────────────────────────────────────────
export default function PropertyDetailPage() {
  const { propertyId } = useParams()
  const [showFullDesc, setShowFullDesc] = useState(false)

  const { data, loading, error } = useFetch(
    () => propertyService.getById(propertyId),
    [propertyId]
  )
  const property = data?.data

  if (loading) return <Layout><div className="section-pad py-10"><SkeletonDetail /></div></Layout>

  if (error || !property) return (
    <Layout>
      <EmptyState
        icon="😔"
        title="Property not found"
        description="This listing may have been removed or is temporarily unavailable."
        action={<Link to="/properties" className="btn-primary">Browse all properties</Link>}
      />
    </Layout>
  )

  const {
    title, description, location, price, rating, amenities = [],
    bedrooms, bathrooms, maxGuests, propertyType, host, rules, minimumStay,
  } = property

  return (
    <Layout>
      <div className="section-pad py-8">
        {/* Breadcrumb */}
        <nav className="flex items-center gap-1.5 text-xs text-gray-400 mb-4">
          <Link to="/" className="hover:text-rouge-500">Home</Link>
          <span>/</span>
          <Link to="/properties" className="hover:text-rouge-500">Properties</Link>
          <span>/</span>
          <span className="text-gray-700 font-medium truncate max-w-xs">{title}</span>
        </nav>

        {/* Title row */}
        <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4 mb-6">
          <div>
            <h1 className="font-display font-bold text-3xl sm:text-4xl text-gray-900 mb-2">{title}</h1>
            <div className="flex items-center gap-3 flex-wrap text-sm text-gray-500">
              {rating?.count > 0 && <StarRating value={rating.average} count={rating.count} />}
              <span>·</span>
              <span>{[location?.city, location?.country].filter(Boolean).join(', ')}</span>
              <span>·</span>
              <Badge variant="default">{propertyType}</Badge>
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button className="btn-ghost gap-1.5 text-sm">
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z"/>
              </svg>
              Share
            </button>
          </div>
        </div>

        {/* Gallery */}
        <Gallery images={property.images} title={title} />

        {/* Main content */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-10 mt-10">
          {/* Left column */}
          <div className="lg:col-span-2 space-y-8">
            {/* Host + stats */}
            <div className="flex items-center justify-between pb-8 border-b border-gray-100">
              <div>
                <h2 className="font-display font-semibold text-xl text-gray-900 mb-1">
                  Hosted by {host?.name}
                </h2>
                <div className="flex items-center gap-3 text-sm text-gray-500 flex-wrap">
                  <span>{bedrooms} bedroom{bedrooms !== 1 ? 's' : ''}</span>
                  <span>·</span>
                  <span>{bathrooms} bath{bathrooms !== 1 ? 's' : ''}</span>
                  <span>·</span>
                  <span>Up to {maxGuests} guests</span>
                  {minimumStay > 1 && <><span>·</span><span>{minimumStay} night min</span></>}
                </div>
              </div>
              <Link to={`/users/${host?._id}`}>
                <div className="w-14 h-14 rounded-full bg-rouge-100 flex items-center justify-center text-rouge-600 font-bold text-xl overflow-hidden ring-2 ring-rouge-200 shrink-0">
                  {host?.avatar
                    ? <img src={host.avatar} alt={host.name} className="w-full h-full object-cover" />
                    : host?.name?.charAt(0)}
                </div>
              </Link>
            </div>

            {/* Description */}
            <div>
              <h3 className="font-display font-semibold text-xl text-gray-900 mb-3">About this place</h3>
              <div className="text-gray-600 text-sm leading-relaxed">
                <p>{showFullDesc ? description : truncate(description, 320)}</p>
                {description?.length > 320 && (
                  <button
                    onClick={() => setShowFullDesc(v => !v)}
                    className="text-gray-900 font-semibold mt-2 hover:underline text-sm"
                  >
                    {showFullDesc ? 'Show less ↑' : 'Show more ↓'}
                  </button>
                )}
              </div>
            </div>

            {/* Amenities */}
            <div>
              <h3 className="font-display font-semibold text-xl text-gray-900 mb-4">What this place offers</h3>
              {amenities.length === 0 ? (
                <p className="text-gray-400 text-sm">No amenities listed.</p>
              ) : (
                <div className="grid grid-cols-2 gap-3">
                  {amenities.map(a => (
                    <div key={a} className="flex items-center gap-2.5 text-gray-700 text-sm">
                      <span className="text-lg">{AMENITY_MAP[a]?.icon || '✓'}</span>
                      <span>{AMENITY_MAP[a]?.label || a}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Location */}
            <div className="border-t border-gray-100 pt-8">
              <h3 className="font-display font-semibold text-xl text-gray-900 mb-3">Where you'll be</h3>
              <p className="text-gray-600 text-sm mb-4">
                {[location?.address, location?.city, location?.state, location?.country]
                  .filter(Boolean).join(', ')}
              </p>
              {/* Map placeholder */}
              <div className="w-full h-52 bg-sand-100 rounded-2xl flex items-center justify-center">
                <div className="text-center text-gray-400">
                  <div className="text-4xl mb-2">🗺️</div>
                  <p className="text-sm">Map view coming soon</p>
                </div>
              </div>
            </div>

            {/* House rules */}
            {rules && (
              <div className="border-t border-gray-100 pt-8">
                <h3 className="font-display font-semibold text-xl text-gray-900 mb-3">House rules</h3>
                <p className="text-gray-600 text-sm leading-relaxed whitespace-pre-line">{rules}</p>
              </div>
            )}

            {/* Reviews */}
            <div className="border-t border-gray-100 pt-8">
              <div className="flex items-center gap-3 mb-6">
                <h3 className="font-display font-semibold text-xl text-gray-900">Reviews</h3>
                {rating?.count > 0 && (
                  <div className="flex items-center gap-1.5 bg-rouge-50 rounded-full px-3 py-1">
                    <svg className="w-3.5 h-3.5 fill-rouge-500" viewBox="0 0 24 24">
                      <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/>
                    </svg>
                    <span className="text-sm font-bold text-rouge-600">{Number(rating.average).toFixed(1)}</span>
                    <span className="text-rouge-400 text-xs">({rating.count})</span>
                  </div>
                )}
              </div>
              <ReviewsSection propertyId={propertyId} />
            </div>
          </div>

          {/* Booking widget */}
          <div className="lg:col-span-1">
            <BookingWidget property={property} />
          </div>
        </div>
      </div>
    </Layout>
  )
}
