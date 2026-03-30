import { useState, useEffect, useCallback } from 'react'
import { useSearchParams } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { propertyService } from '../services'
import Layout from '../components/layout/Layout'
import PropertyCard from '../components/property/PropertyCard'
import FilterSidebar from '../components/property/FilterSidebar'
import SearchBar from '../components/property/SearchBar'
import { SkeletonGrid, EmptyState, Spinner } from '../components/ui'
import { useDebounce } from '../hooks'

const DEFAULT_FILTERS = {
  sortBy: 'newest',
  minPrice: '',
  maxPrice: '',
  propertyType: '',
  minRating: '',
  amenities: [],
  bedrooms: '',
}

export default function PropertiesPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const [properties, setProperties] = useState([])
  const [total, setTotal] = useState(0)
  const [page, setPage] = useState(1)
  const [loading, setLoading] = useState(true)
  const [loadingMore, setLoadingMore] = useState(false)
  const [search, setSearch] = useState(searchParams.get('search') || '')
  const [showFilters, setShowFilters] = useState(false)
  const [filters, setFilters] = useState({
    ...DEFAULT_FILTERS,
    sortBy: searchParams.get('sortBy') || 'newest',
    propertyType: searchParams.get('propertyType') || '',
    minPrice: searchParams.get('minPrice') || '',
    maxPrice: searchParams.get('maxPrice') || '',
  })

  const debouncedSearch = useDebounce(search, 400)
  const LIMIT = 12

  // Read URL params on mount
  const city = searchParams.get('city') || ''
  const country = searchParams.get('country') || ''
  const checkIn = searchParams.get('checkIn') || ''
  const checkOut = searchParams.get('checkOut') || ''

  const buildParams = useCallback((pg = 1) => {
    const p = { page: pg, limit: LIMIT, ...filters }
    if (city) p.city = city
    if (country) p.country = country
    if (checkIn) p.checkIn = checkIn
    if (checkOut) p.checkOut = checkOut
    if (debouncedSearch) p.search = debouncedSearch
    if (filters.amenities?.length) p.amenities = filters.amenities
    // Strip empty values
    return Object.fromEntries(Object.entries(p).filter(([, v]) => v !== '' && v != null && (!Array.isArray(v) || v.length > 0)))
  }, [filters, city, country, checkIn, checkOut, debouncedSearch])

  const fetchProperties = useCallback(async (pg = 1, append = false) => {
    if (!append) setLoading(true)
    else setLoadingMore(true)
    try {
      const res = await propertyService.list(buildParams(pg))
      const list = res.data || []
      setProperties(prev => append ? [...prev, ...list] : list)
      setTotal(res.meta?.total || 0)
      setPage(pg)
    } catch (_) {}
    finally {
      setLoading(false)
      setLoadingMore(false)
    }
  }, [buildParams])

  useEffect(() => { fetchProperties(1) }, [fetchProperties])

  const handleFilterChange = (next) => setFilters(next)
  const handleClearFilters = () => { setFilters(DEFAULT_FILTERS); setSearch('') }
  const hasMore = properties.length < total

  const activeFilterCount = [
    filters.minPrice, filters.maxPrice, filters.propertyType, filters.minRating,
    ...(filters.amenities || []), filters.bedrooms,
  ].filter(v => v !== '' && v !== undefined && v !== null && v !== false).length

  return (
    <Layout>
      <div className="section-pad py-8">
        {/* Top bar */}
        <div className="flex flex-col gap-4 mb-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="font-display font-bold text-2xl text-gray-900">
                {city || country ? `Stays in ${[city, country].filter(Boolean).join(', ')}` : 'All Properties'}
              </h1>
              {!loading && (
                <p className="text-sm text-gray-400 mt-0.5">
                  {total.toLocaleString()} {total === 1 ? 'property' : 'properties'} found
                </p>
              )}
            </div>
            <button
              onClick={() => setShowFilters(v => !v)}
              className={`flex items-center gap-2 border rounded-xl px-4 py-2.5 text-sm font-medium transition-all lg:hidden ${
                activeFilterCount > 0
                  ? 'border-rouge-400 text-rouge-500 bg-rouge-50'
                  : 'border-gray-200 text-gray-600'
              }`}
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2a1 1 0 01-.293.707L13 13.414V19a1 1 0 01-.553.894l-4 2A1 1 0 017 21v-7.586L3.293 6.707A1 1 0 013 6V4z"/>
              </svg>
              Filters {activeFilterCount > 0 && `(${activeFilterCount})`}
            </button>
          </div>

          {/* Inline search */}
          <div className="relative">
            <svg className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"/>
            </svg>
            <input
              type="text"
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Search by title, city, description…"
              className="input-base pl-10 max-w-md"
            />
          </div>
        </div>

        <div className="flex gap-8">
          {/* Sidebar — desktop always visible, mobile drawer */}
          <AnimatePresence>
            {(showFilters || window.innerWidth >= 1024) && (
              <motion.aside
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="w-64 shrink-0 hidden lg:block"
              >
                <div className="sticky top-24 bg-white rounded-2xl border border-gray-100 shadow-card p-6">
                  <FilterSidebar
                    filters={filters}
                    onChange={handleFilterChange}
                    onClear={handleClearFilters}
                  />
                </div>
              </motion.aside>
            )}
          </AnimatePresence>

          {/* Mobile filter drawer */}
          <AnimatePresence>
            {showFilters && (
              <>
                <motion.div
                  initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                  className="fixed inset-0 z-40 bg-black/40 lg:hidden"
                  onClick={() => setShowFilters(false)}
                />
                <motion.div
                  initial={{ x: '-100%' }} animate={{ x: 0 }} exit={{ x: '-100%' }}
                  transition={{ type: 'spring', damping: 25, stiffness: 250 }}
                  className="fixed inset-y-0 left-0 z-50 w-80 bg-white shadow-2xl overflow-y-auto p-6 lg:hidden"
                >
                  <div className="flex items-center justify-between mb-6">
                    <h2 className="font-display font-bold text-xl">Filters</h2>
                    <button onClick={() => setShowFilters(false)} className="btn-ghost p-1.5">
                      <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12"/>
                      </svg>
                    </button>
                  </div>
                  <FilterSidebar
                    filters={filters}
                    onChange={handleFilterChange}
                    onClear={handleClearFilters}
                  />
                  <button onClick={() => setShowFilters(false)} className="btn-primary w-full mt-6">
                    Show {total} results
                  </button>
                </motion.div>
              </>
            )}
          </AnimatePresence>

          {/* Grid */}
          <div className="flex-1 min-w-0">
            {loading ? (
              <SkeletonGrid count={LIMIT} />
            ) : properties.length === 0 ? (
              <EmptyState
                icon="🔍"
                title="No properties found"
                description="Try adjusting your filters or search for a different location."
                action={
                  <button onClick={handleClearFilters} className="btn-primary">
                    Clear all filters
                  </button>
                }
              />
            ) : (
              <>
                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
                  {properties.map((p, i) => (
                    <PropertyCard key={p._id} property={p} index={i} />
                  ))}
                </div>

                {/* Load more */}
                {hasMore && (
                  <div className="text-center mt-12">
                    <button
                      onClick={() => fetchProperties(page + 1, true)}
                      disabled={loadingMore}
                      className="btn-outline min-w-[160px]"
                    >
                      {loadingMore ? <Spinner size="sm" className="mx-auto" /> : 'Load more'}
                    </button>
                    <p className="text-xs text-gray-400 mt-2">
                      Showing {properties.length} of {total}
                    </p>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </Layout>
  )
}
