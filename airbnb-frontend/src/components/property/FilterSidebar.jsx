import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'

const PROPERTY_TYPES = ['apartment', 'house', 'villa', 'condo', 'cabin', 'studio', 'room']
const AMENITIES = [
  { key: 'wifi', label: 'WiFi', icon: '📶' },
  { key: 'pool', label: 'Pool', icon: '🏊' },
  { key: 'parking', label: 'Parking', icon: '🚗' },
  { key: 'kitchen', label: 'Kitchen', icon: '🍳' },
  { key: 'ac', label: 'Air conditioning', icon: '❄️' },
  { key: 'gym', label: 'Gym', icon: '💪' },
  { key: 'heating', label: 'Heating', icon: '🔥' },
  { key: 'pet_friendly', label: 'Pet friendly', icon: '🐾' },
  { key: 'hot_tub', label: 'Hot tub', icon: '🛁' },
]

const Section = ({ title, children, defaultOpen = true }) => {
  const [open, setOpen] = useState(defaultOpen)
  return (
    <div className="border-b border-gray-100 pb-6 last:border-0">
      <button
        onClick={() => setOpen(v => !v)}
        className="flex items-center justify-between w-full mb-4 group"
      >
        <span className="font-semibold text-gray-900 text-sm">{title}</span>
        <svg
          className={`w-4 h-4 text-gray-400 transition-transform ${open ? 'rotate-180' : ''}`}
          fill="none" viewBox="0 0 24 24" stroke="currentColor"
        >
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7"/>
        </svg>
      </button>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden"
          >
            {children}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

export default function FilterSidebar({ filters, onChange, onClear }) {
  const set = (key, value) => onChange({ ...filters, [key]: value })
  const toggle = (key, value) => {
    const current = filters[key] || []
    const next = current.includes(value)
      ? current.filter(v => v !== value)
      : [...current, value]
    set(key, next)
  }

  const hasFilters = Object.values(filters).some(v =>
    v !== '' && v !== undefined && v !== null && (!Array.isArray(v) || v.length > 0)
  )

  return (
    <aside className="w-full space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h3 className="font-display font-semibold text-lg text-gray-900">Filters</h3>
        {hasFilters && (
          <button onClick={onClear} className="text-xs text-rouge-500 font-medium hover:underline">
            Clear all
          </button>
        )}
      </div>

      {/* Sort */}
      <Section title="Sort by">
        <div className="space-y-2">
          {[
            { value: 'newest', label: 'Newest first' },
            { value: 'price_asc', label: 'Price: Low to High' },
            { value: 'price_desc', label: 'Price: High to Low' },
            { value: 'rating_desc', label: 'Top rated' },
          ].map(opt => (
            <label key={opt.value} className="flex items-center gap-2.5 cursor-pointer group">
              <div className={`w-4 h-4 rounded-full border-2 flex items-center justify-center transition-colors ${
                filters.sortBy === opt.value
                  ? 'border-rouge-500 bg-rouge-500'
                  : 'border-gray-300 group-hover:border-rouge-300'
              }`}>
                {filters.sortBy === opt.value && (
                  <div className="w-1.5 h-1.5 rounded-full bg-white" />
                )}
              </div>
              <span className="text-sm text-gray-700">{opt.label}</span>
            </label>
          ))}
        </div>
      </Section>

      {/* Price Range */}
      <Section title="Price range">
        <div className="space-y-4">
          <div className="flex gap-3">
            <div className="flex-1">
              <label className="text-xs text-gray-500 block mb-1">Min / night</label>
              <input
                type="number"
                value={filters.minPrice || ''}
                onChange={e => set('minPrice', e.target.value)}
                placeholder="$0"
                className="input-base py-2 text-sm"
                min={0}
              />
            </div>
            <div className="flex-1">
              <label className="text-xs text-gray-500 block mb-1">Max / night</label>
              <input
                type="number"
                value={filters.maxPrice || ''}
                onChange={e => set('maxPrice', e.target.value)}
                placeholder="Any"
                className="input-base py-2 text-sm"
                min={0}
              />
            </div>
          </div>
        </div>
      </Section>

      {/* Property Type */}
      <Section title="Property type">
        <div className="grid grid-cols-2 gap-2">
          {PROPERTY_TYPES.map(type => (
            <button
              key={type}
              onClick={() => set('propertyType', filters.propertyType === type ? '' : type)}
              className={`py-2 px-3 rounded-xl text-xs font-medium border transition-all capitalize ${
                filters.propertyType === type
                  ? 'bg-rouge-500 text-white border-rouge-500'
                  : 'border-gray-200 text-gray-600 hover:border-rouge-300 hover:text-rouge-500'
              }`}
            >
              {type}
            </button>
          ))}
        </div>
      </Section>

      {/* Rating */}
      <Section title="Minimum rating">
        <div className="flex gap-2">
          {[3, 3.5, 4, 4.5].map(r => (
            <button
              key={r}
              onClick={() => set('minRating', filters.minRating === r ? '' : r)}
              className={`flex-1 py-1.5 rounded-lg text-xs font-medium border transition-all ${
                filters.minRating === r
                  ? 'bg-rouge-500 text-white border-rouge-500'
                  : 'border-gray-200 text-gray-600 hover:border-rouge-300'
              }`}
            >
              {r}★+
            </button>
          ))}
        </div>
      </Section>

      {/* Amenities */}
      <Section title="Amenities">
        <div className="space-y-2">
          {AMENITIES.map(({ key, label, icon }) => (
            <label key={key} className="flex items-center gap-2.5 cursor-pointer group">
              <div
                onClick={() => toggle('amenities', key)}
                className={`w-4 h-4 rounded border-2 flex items-center justify-center transition-colors cursor-pointer ${
                  (filters.amenities || []).includes(key)
                    ? 'border-rouge-500 bg-rouge-500'
                    : 'border-gray-300 group-hover:border-rouge-300'
                }`}
              >
                {(filters.amenities || []).includes(key) && (
                  <svg className="w-2.5 h-2.5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7"/>
                  </svg>
                )}
              </div>
              <span className="text-sm text-gray-700">{icon} {label}</span>
            </label>
          ))}
        </div>
      </Section>

      {/* Bedrooms */}
      <Section title="Bedrooms">
        <div className="flex gap-2 flex-wrap">
          {['Any', 1, 2, 3, 4, '5+'].map(n => (
            <button
              key={n}
              onClick={() => set('bedrooms', n === 'Any' ? '' : n === '5+' ? 5 : n)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-all ${
                (n === 'Any' && !filters.bedrooms) || filters.bedrooms === n || (n === '5+' && filters.bedrooms === 5)
                  ? 'bg-gray-900 text-white border-gray-900'
                  : 'border-gray-200 text-gray-600 hover:border-gray-400'
              }`}
            >
              {n}
            </button>
          ))}
        </div>
      </Section>
    </aside>
  )
}
