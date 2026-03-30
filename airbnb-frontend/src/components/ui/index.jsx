import { motion } from 'framer-motion'

// ── Spinner ───────────────────────────────────────────────────────────────────
export const Spinner = ({ size = 'md', className = '' }) => {
  const sizes = { sm: 'w-4 h-4', md: 'w-8 h-8', lg: 'w-12 h-12' }
  return (
    <div className={`${sizes[size]} ${className}`}>
      <svg className="animate-spin w-full h-full text-rouge-500" viewBox="0 0 24 24" fill="none">
        <circle className="opacity-20" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="3"/>
        <path className="opacity-80" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/>
      </svg>
    </div>
  )
}

export const PageLoader = () => (
  <div className="flex items-center justify-center min-h-[60vh]">
    <div className="text-center space-y-3">
      <Spinner size="lg" className="mx-auto" />
      <p className="text-sm text-gray-400 font-body">Loading…</p>
    </div>
  </div>
)

// ── Skeleton ──────────────────────────────────────────────────────────────────
export const SkeletonCard = () => (
  <div className="space-y-3">
    <div className="skeleton aspect-[4/3] rounded-xl2" />
    <div className="space-y-2 px-0.5">
      <div className="skeleton h-4 w-3/4 rounded-lg" />
      <div className="skeleton h-3 w-1/2 rounded-lg" />
      <div className="skeleton h-3 w-1/3 rounded-lg" />
    </div>
  </div>
)

export const SkeletonGrid = ({ count = 8 }) => (
  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
    {Array.from({ length: count }).map((_, i) => <SkeletonCard key={i} />)}
  </div>
)

export const SkeletonDetail = () => (
  <div className="space-y-6 animate-pulse">
    <div className="skeleton h-8 w-2/3 rounded-xl" />
    <div className="skeleton aspect-[16/7] rounded-xl2" />
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
      <div className="lg:col-span-2 space-y-4">
        {[1,2,3,4].map(i => <div key={i} className="skeleton h-4 rounded-lg" />)}
      </div>
      <div className="skeleton h-64 rounded-xl2" />
    </div>
  </div>
)

// ── Empty State ───────────────────────────────────────────────────────────────
export const EmptyState = ({ icon, title, description, action }) => (
  <motion.div
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    className="flex flex-col items-center justify-center py-20 px-4 text-center"
  >
    <div className="w-16 h-16 bg-rouge-50 rounded-2xl flex items-center justify-center mb-4 text-rouge-400 text-3xl">
      {icon || '🏠'}
    </div>
    <h3 className="font-display font-semibold text-xl text-gray-900 mb-2">{title}</h3>
    {description && <p className="text-gray-500 text-sm max-w-xs leading-relaxed mb-6">{description}</p>}
    {action}
  </motion.div>
)

// ── Star Rating ───────────────────────────────────────────────────────────────
export const StarRating = ({ value = 0, count, className = '' }) => (
  <div className={`flex items-center gap-1 ${className}`}>
    <svg className="w-3.5 h-3.5 text-rouge-500 fill-rouge-500" viewBox="0 0 24 24">
      <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/>
    </svg>
    <span className="text-sm font-semibold text-gray-800">{Number(value).toFixed(1)}</span>
    {count != null && <span className="text-sm text-gray-400">({count})</span>}
  </div>
)

// ── Badge ─────────────────────────────────────────────────────────────────────
export const Badge = ({ children, variant = 'default' }) => {
  const variants = {
    default: 'bg-gray-100 text-gray-700',
    success: 'bg-green-100 text-green-700',
    warning: 'bg-yellow-100 text-yellow-700',
    danger: 'bg-rouge-100 text-rouge-700',
    info: 'bg-blue-100 text-blue-700',
  }
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${variants[variant]}`}>
      {children}
    </span>
  )
}
