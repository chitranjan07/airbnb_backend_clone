import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import Layout from '../components/layout/Layout'

export default function NotFoundPage() {
  return (
    <Layout noFooter>
      <div className="min-h-[80vh] flex items-center justify-center px-4">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center max-w-md"
        >
          <div className="text-8xl mb-6">🏚️</div>
          <h1 className="font-display font-bold text-5xl text-gray-900 mb-3">404</h1>
          <h2 className="font-display text-2xl text-gray-700 mb-4">Page not found</h2>
          <p className="text-gray-500 mb-8 leading-relaxed">
            Looks like you've wandered into uncharted territory. This page doesn't exist — but there are plenty of great stays waiting for you.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Link to="/" className="btn-primary">Go home</Link>
            <Link to="/properties" className="btn-outline">Browse properties</Link>
          </div>
        </motion.div>
      </div>
    </Layout>
  )
}
