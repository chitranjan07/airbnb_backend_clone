import { useState } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { StarRating } from '../ui'
import { formatPrice, placeholderImage, truncate } from '../../utils'

const amenityIcons = {
  wifi: '📶', pool: '🏊', parking: '🚗', kitchen: '🍳', ac: '❄️',
  gym: '💪', heating: '🔥', tv: '📺', pet_friendly: '🐾',
}

export default function PropertyCard({ property, index = 0 }) {
  const [imgError, setImgError] = useState(false)
  const [liked, setLiked] = useState(false)

  const img = !imgError && property.images?.[0]
    ? property.images[0].startsWith('http')
      ? property.images[0]
      : `http://localhost:5000${property.images[0]}`
    : placeholderImage(index)

  const {
    _id, title, location, price, rating, amenities = [], propertyType, maxGuests,
  } = property

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.04, duration: 0.4, ease: 'easeOut' }}
    >
      <Link to={`/properties/${_id}`} className="group block">
        <div className="relative overflow-hidden rounded-xl2 shadow-card group-hover:shadow-card-hover transition-all duration-300">
          {/* Image */}
          <div className="aspect-[4/3] overflow-hidden bg-gray-100">
            <img
              src={img}
              alt={title}
              onError={() => setImgError(true)}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              loading="lazy"
            />
          </div>

          {/* Type badge */}
          <div className="absolute top-3 left-3">
            <span className="bg-white/90 backdrop-blur-sm text-gray-700 text-xs font-semibold px-2.5 py-1 rounded-full capitalize shadow-sm">
              {propertyType}
            </span>
          </div>

          {/* Wishlist */}
          <button
            onClick={(e) => { e.preventDefault(); setLiked(v => !v) }}
            className="absolute top-3 right-3 w-8 h-8 rounded-full bg-white/90 backdrop-blur-sm flex items-center justify-center shadow-sm hover:scale-110 transition-transform"
          >
            <svg className={`w-4 h-4 transition-colors ${liked ? 'fill-rouge-500 text-rouge-500' : 'fill-transparent text-gray-500'}`}
              viewBox="0 0 24 24" stroke="currentColor" strokeWidth={liked ? 0 : 2}>
              <path strokeLinecap="round" strokeLinejoin="round"
                d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"/>
            </svg>
          </button>
        </div>

        {/* Info */}
        <div className="mt-3 space-y-1.5 px-0.5">
          <div className="flex items-start justify-between gap-2">
            <h3 className="font-semibold text-gray-900 text-sm leading-snug line-clamp-1 group-hover:text-rouge-500 transition-colors">
              {truncate(title, 50)}
            </h3>
            {rating?.count > 0 && (
              <StarRating value={rating.average} className="shrink-0" />
            )}
          </div>

          <p className="text-gray-400 text-xs">
            {[location?.city, location?.country].filter(Boolean).join(', ')}
          </p>

          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-xs text-gray-400">Up to {maxGuests} guests</span>
            {amenities.slice(0, 3).map(a => (
              <span key={a} title={a} className="text-xs">{amenityIcons[a] || '✓'}</span>
            ))}
          </div>

          <p className="text-sm font-semibold text-gray-900">
            {formatPrice(price?.perNight)}
            <span className="font-normal text-gray-400"> / night</span>
          </p>
        </div>
      </Link>
    </motion.div>
  )
}
