import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { format } from 'date-fns'

const Field = ({ icon, label, children }) => (
  <div className="flex-1 min-w-0 px-5 py-3">
    <p className="text-xs font-bold text-gray-800 mb-0.5">{label}</p>
    <div className="flex items-center gap-2 text-gray-400">
      {icon}
      {children}
    </div>
  </div>
)

export default function SearchBar({ className = '', inline = false }) {
  const navigate = useNavigate()
  const [location, setLocation] = useState('')
  const [checkIn, setCheckIn] = useState('')
  const [checkOut, setCheckOut] = useState('')
  const [guests, setGuests] = useState(1)
  const [maxPrice, setMaxPrice] = useState('')

  const handleSearch = (e) => {
    e.preventDefault()
    const params = new URLSearchParams()
    if (location) params.set('city', location)
    if (checkIn)   params.set('checkIn', checkIn)
    if (checkOut)  params.set('checkOut', checkOut)
    if (guests > 1) params.set('maxGuests', guests)
    if (maxPrice)  params.set('maxPrice', maxPrice)
    navigate(`/properties?${params.toString()}`)
  }

  const baseClass = inline
    ? 'bg-white rounded-2xl border border-gray-200 shadow-card'
    : 'glass rounded-2xl shadow-glass'

  return (
    <motion.form
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.3, duration: 0.5 }}
      onSubmit={handleSearch}
      className={`${baseClass} ${className}`}
    >
      <div className="flex flex-col md:flex-row items-stretch divide-y md:divide-y-0 md:divide-x divide-gray-200">
        {/* Location */}
        <Field
          label="Where"
          icon={
            <svg className="w-4 h-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"/>
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"/>
            </svg>
          }
        >
          <input
            type="text"
            value={location}
            onChange={e => setLocation(e.target.value)}
            placeholder="Anywhere"
            className="w-full bg-transparent outline-none text-sm text-gray-700 placeholder-gray-400 font-body"
          />
        </Field>

        {/* Check-in */}
        <Field
          label="Check in"
          icon={
            <svg className="w-4 h-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"/>
            </svg>
          }
        >
          <input
            type="date"
            value={checkIn}
            min={format(new Date(), 'yyyy-MM-dd')}
            onChange={e => setCheckIn(e.target.value)}
            className="w-full bg-transparent outline-none text-sm text-gray-700 font-body cursor-pointer"
          />
        </Field>

        {/* Check-out */}
        <Field
          label="Check out"
          icon={
            <svg className="w-4 h-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"/>
            </svg>
          }
        >
          <input
            type="date"
            value={checkOut}
            min={checkIn || format(new Date(), 'yyyy-MM-dd')}
            onChange={e => setCheckOut(e.target.value)}
            className="w-full bg-transparent outline-none text-sm text-gray-700 font-body cursor-pointer"
          />
        </Field>

        {/* Guests */}
        <Field
          label="Guests"
          icon={
            <svg className="w-4 h-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z"/>
            </svg>
          }
        >
          <input
            type="number"
            value={guests}
            min={1}
            max={20}
            onChange={e => setGuests(+e.target.value)}
            className="w-full bg-transparent outline-none text-sm text-gray-700 font-body"
          />
        </Field>

        {/* Search button */}
        <div className="flex items-center px-4 py-3">
          <button
            type="submit"
            className="btn-primary rounded-xl px-5 py-3 whitespace-nowrap"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"/>
            </svg>
            <span className="hidden sm:inline">Search</span>
          </button>
        </div>
      </div>
    </motion.form>
  )
}
