import { useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { propertyService } from '../services'
import { useFetch, useInView } from '../hooks'
import Layout from '../components/layout/Layout'
import SearchBar from '../components/property/SearchBar'
import PropertyCard from '../components/property/PropertyCard'
import { SkeletonGrid, EmptyState } from '../components/ui'

// ── Hero ──────────────────────────────────────────────────────────────────────
const Hero = () => (
  <section className="relative min-h-[92vh] flex items-center justify-center overflow-hidden bg-gray-900">
    {/* Background image */}
    <div className="absolute inset-0">
      <img
        src="https://images.unsplash.com/photo-1499793983690-e29da59ef1c2?w=1600&q=80"
        alt="Beautiful coastal home"
        className="w-full h-full object-cover opacity-50"
      />
      <div className="absolute inset-0 bg-gradient-to-b from-gray-900/60 via-gray-900/30 to-gray-900/70" />
    </div>

    {/* Decorative pattern overlay */}
    <div className="absolute inset-0 bg-hero-pattern opacity-20" />

    {/* Content */}
    <div className="relative z-10 section-pad w-full text-center">
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7, ease: 'easeOut' }}
        className="max-w-3xl mx-auto"
      >
        <motion.span
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.1 }}
          className="inline-block bg-rouge-500/20 border border-rouge-400/40 text-rouge-300 text-xs font-semibold px-4 py-1.5 rounded-full mb-6 backdrop-blur-sm"
        >
          ✦ Over 50,000 unique properties worldwide
        </motion.span>

        <h1 className="font-display font-bold text-5xl sm:text-6xl lg:text-7xl text-white mb-6 leading-tight text-balance">
          Find your{' '}
          <em className="not-italic text-rouge-400">perfect</em>
          <br />home away from home
        </h1>

        <p className="text-gray-300 text-lg sm:text-xl mb-12 max-w-xl mx-auto leading-relaxed">
          Discover extraordinary places to stay — curated homes, cozy cabins, beachside villas, and city escapes.
        </p>

        {/* Search bar */}
        <SearchBar className="max-w-4xl mx-auto text-left" />
      </motion.div>
    </div>

    {/* Scroll indicator */}
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ delay: 1.2 }}
      className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-1 text-white/50"
    >
      <span className="text-xs font-body">Scroll to explore</span>
      <motion.div
        animate={{ y: [0, 6, 0] }}
        transition={{ repeat: Infinity, duration: 1.4 }}
      >
        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7"/>
        </svg>
      </motion.div>
    </motion.div>
  </section>
)

// ── Category chips ────────────────────────────────────────────────────────────
const CATEGORIES = [
  { label: 'Beachfront', icon: '🏖️', params: 'amenities=pool&city=beach' },
  { label: 'Villas', icon: '🏛️', params: 'propertyType=villa' },
  { label: 'Cabins', icon: '🌲', params: 'propertyType=cabin' },
  { label: 'City stays', icon: '🌆', params: 'propertyType=apartment' },
  { label: 'Countryside', icon: '🌿', params: 'propertyType=house' },
  { label: 'Studio', icon: '🎨', params: 'propertyType=studio' },
]

const Categories = () => (
  <section className="section-pad py-10 overflow-x-auto">
    <div className="flex gap-3 min-w-max mx-auto">
      {CATEGORIES.map(({ label, icon, params }, i) => (
        <motion.div
          key={label}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: i * 0.06 }}
        >
          <Link
            to={`/properties?${params}`}
            className="flex flex-col items-center gap-1.5 px-5 py-3 rounded-2xl border-2 border-gray-100 hover:border-rouge-300 hover:bg-rouge-50 transition-all duration-200 group"
          >
            <span className="text-2xl">{icon}</span>
            <span className="text-xs font-semibold text-gray-600 group-hover:text-rouge-600 whitespace-nowrap">{label}</span>
          </Link>
        </motion.div>
      ))}
    </div>
  </section>
)

// ── Stats banner ──────────────────────────────────────────────────────────────
const Stats = () => {
  const { ref, inView } = useInView()
  return (
    <section ref={ref} className="bg-rouge-500 py-14">
      <div className="section-pad">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center text-white">
          {[
            { value: '50K+', label: 'Properties' },
            { value: '120+', label: 'Countries' },
            { value: '2M+', label: 'Happy guests' },
            { value: '4.9★', label: 'Average rating' },
          ].map(({ value, label }, i) => (
            <motion.div
              key={label}
              initial={{ opacity: 0, y: 20 }}
              animate={inView ? { opacity: 1, y: 0 } : {}}
              transition={{ delay: i * 0.1 }}
            >
              <p className="font-display font-bold text-4xl mb-1">{value}</p>
              <p className="text-rouge-200 text-sm font-body">{label}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )
}

// ── Featured Properties ───────────────────────────────────────────────────────
const FeaturedProperties = () => {
  const { data, loading } = useFetch(
    () => propertyService.list({ limit: 8, sortBy: 'rating_desc' }),
    []
  )
  const properties = data?.data || []

  return (
    <section className="section-pad py-16">
      <div className="flex items-end justify-between mb-8">
        <div>
          <p className="text-rouge-500 text-sm font-semibold mb-1">Top picks</p>
          <h2 className="font-display font-bold text-3xl text-gray-900">Featured stays</h2>
        </div>
        <Link to="/properties" className="btn-outline text-sm hidden sm:flex">
          View all →
        </Link>
      </div>

      {loading ? (
        <SkeletonGrid count={8} />
      ) : properties.length === 0 ? (
        <EmptyState
          icon="🏠"
          title="No properties yet"
          description="Check back soon for featured listings."
        />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {properties.map((p, i) => (
            <PropertyCard key={p._id} property={p} index={i} />
          ))}
        </div>
      )}

      <div className="text-center mt-10 sm:hidden">
        <Link to="/properties" className="btn-outline">View all properties</Link>
      </div>
    </section>
  )
}

// ── Why StayNest ──────────────────────────────────────────────────────────────
const WhyUs = () => {
  const { ref, inView } = useInView()
  const features = [
    {
      icon: '🔒',
      title: 'Secure booking',
      desc: 'Your payments are protected with industry-standard encryption and Stripe.',
    },
    {
      icon: '🏠',
      title: 'Verified listings',
      desc: 'Every property is reviewed and verified before going live on our platform.',
    },
    {
      icon: '💬',
      title: '24/7 support',
      desc: 'Our team is always here to help, before, during, and after your stay.',
    },
    {
      icon: '✨',
      title: 'Unique experiences',
      desc: 'From cozy studios to luxurious villas — find the perfect fit for any trip.',
    },
  ]

  return (
    <section ref={ref} className="bg-sand-50 py-20">
      <div className="section-pad">
        <div className="text-center mb-12">
          <p className="text-rouge-500 text-sm font-semibold mb-2">Why choose us</p>
          <h2 className="font-display font-bold text-3xl text-gray-900">
            Travel the way it should be
          </h2>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {features.map(({ icon, title, desc }, i) => (
            <motion.div
              key={title}
              initial={{ opacity: 0, y: 20 }}
              animate={inView ? { opacity: 1, y: 0 } : {}}
              transition={{ delay: i * 0.1 }}
              className="bg-white rounded-2xl p-6 shadow-card hover:shadow-card-hover transition-shadow"
            >
              <div className="text-3xl mb-4">{icon}</div>
              <h3 className="font-semibold text-gray-900 mb-2">{title}</h3>
              <p className="text-sm text-gray-500 leading-relaxed">{desc}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )
}

// ── CTA ───────────────────────────────────────────────────────────────────────
const CTA = () => (
  <section className="section-pad py-20">
    <div className="relative overflow-hidden bg-gray-900 rounded-3xl px-8 py-16 text-center">
      <div className="absolute inset-0 bg-hero-pattern opacity-10" />
      <div className="absolute -top-20 -right-20 w-64 h-64 bg-rouge-500/20 rounded-full blur-3xl" />
      <div className="absolute -bottom-20 -left-20 w-64 h-64 bg-rouge-500/10 rounded-full blur-3xl" />
      <div className="relative z-10">
        <p className="text-rouge-400 text-sm font-semibold mb-3">Become a host</p>
        <h2 className="font-display font-bold text-4xl text-white mb-4">
          Share your space, earn extra income
        </h2>
        <p className="text-gray-400 mb-8 max-w-md mx-auto">
          Join thousands of hosts earning by renting their spare rooms or entire homes.
        </p>
        <Link to="/register" className="btn-primary text-base px-8 py-4">
          Get started →
        </Link>
      </div>
    </div>
  </section>
)

// ── Page ──────────────────────────────────────────────────────────────────────
export default function HomePage() {
  return (
    <Layout>
      <Hero />
      <Categories />
      <FeaturedProperties />
      <Stats />
      <WhyUs />
      <CTA />
    </Layout>
  )
}
