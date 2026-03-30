import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { useAuth } from '../context/AuthContext'
import { FormField } from '../components/auth/FormField'
import { Spinner } from '../components/ui'
import toast from 'react-hot-toast'

const validate = ({ name, email, password, confirmPassword }) => {
  const errs = {}
  if (!name || name.trim().length < 2) errs.name = 'Name must be at least 2 characters'
  if (!email) errs.email = 'Email is required'
  else if (!/^\S+@\S+\.\S+$/.test(email)) errs.email = 'Enter a valid email'
  if (!password) errs.password = 'Password is required'
  else if (password.length < 8) errs.password = 'At least 8 characters'
  else if (!/(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/.test(password))
    errs.password = 'Include upper, lower, and a number'
  if (password !== confirmPassword) errs.confirmPassword = 'Passwords do not match'
  return errs
}

const PasswordStrength = ({ password }) => {
  const score = [
    password.length >= 8,
    /[A-Z]/.test(password),
    /[0-9]/.test(password),
    /[^A-Za-z0-9]/.test(password),
  ].filter(Boolean).length

  const labels = ['Weak', 'Fair', 'Good', 'Strong']
  const colors = ['bg-red-400', 'bg-yellow-400', 'bg-blue-400', 'bg-green-400']

  if (!password) return null
  return (
    <div className="space-y-1">
      <div className="flex gap-1">
        {[0,1,2,3].map(i => (
          <div key={i} className={`h-1 flex-1 rounded-full transition-colors duration-300 ${i < score ? colors[score - 1] : 'bg-gray-200'}`} />
        ))}
      </div>
      <p className={`text-xs font-medium ${score <= 1 ? 'text-red-500' : score === 2 ? 'text-yellow-600' : score === 3 ? 'text-blue-600' : 'text-green-600'}`}>
        {labels[score - 1] || ''}
      </p>
    </div>
  )
}

export default function RegisterPage() {
  const { register } = useAuth()
  const navigate = useNavigate()

  const [form, setForm] = useState({
    name: '', email: '', password: '', confirmPassword: '', role: 'user',
  })
  const [errors, setErrors] = useState({})
  const [loading, setLoading] = useState(false)

  const onChange = e => {
    setForm(f => ({ ...f, [e.target.name]: e.target.value }))
    if (errors[e.target.name]) setErrors(v => ({ ...v, [e.target.name]: '' }))
  }

  const onSubmit = async (e) => {
    e.preventDefault()
    const errs = validate(form)
    if (Object.keys(errs).length) { setErrors(errs); return }

    setLoading(true)
    try {
      await register(form)
      toast.success('Welcome to StayNest! 🎉')
      navigate('/')
    } catch (err) {
      const msg = err?.message || 'Registration failed. Please try again.'
      toast.error(msg)
      if (msg.toLowerCase().includes('email')) {
        setErrors({ email: 'This email is already registered' })
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex">
      {/* Left: decorative */}
      <div className="hidden lg:block flex-1 relative overflow-hidden">
        <img
          src="https://images.unsplash.com/photo-1512917774080-9991f1c4c750?w=1200&q=80"
          alt="Beautiful home"
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-br from-gray-900/70 to-rouge-600/50" />
        <div className="absolute top-12 left-12 right-12 text-white">
          <Link to="/" className="flex items-center gap-2 mb-8">
            <div className="w-9 h-9 bg-white/20 backdrop-blur-sm rounded-xl flex items-center justify-center">
              <svg viewBox="0 0 24 24" fill="white" className="w-5 h-5">
                <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z"/>
              </svg>
            </div>
            <span className="font-display font-bold text-xl">StayNest</span>
          </Link>
          <h2 className="font-display font-bold text-4xl leading-tight mb-4">
            Your dream stay<br />is one step away.
          </h2>
          <div className="space-y-3 mt-8">
            {['Find unique homes worldwide', 'Book with confidence', 'Earn as a host'].map(item => (
              <div key={item} className="flex items-center gap-2 text-white/80 text-sm">
                <div className="w-5 h-5 rounded-full bg-white/20 flex items-center justify-center shrink-0">
                  <svg className="w-3 h-3 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7"/>
                  </svg>
                </div>
                {item}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Right: form */}
      <div className="flex-1 flex items-center justify-center px-4 py-12 overflow-y-auto">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="w-full max-w-md"
        >
          <Link to="/" className="flex items-center gap-2 mb-10 lg:hidden">
            <div className="w-9 h-9 bg-rouge-500 rounded-xl flex items-center justify-center shadow-rouge">
              <svg viewBox="0 0 24 24" fill="white" className="w-5 h-5">
                <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z"/>
              </svg>
            </div>
            <span className="font-display font-bold text-xl text-gray-900">
              Stay<span className="text-rouge-500">Nest</span>
            </span>
          </Link>

          <h1 className="font-display font-bold text-3xl text-gray-900 mb-2">Create your account</h1>
          <p className="text-gray-500 text-sm mb-8">
            Already have an account?{' '}
            <Link to="/login" className="text-rouge-500 font-medium hover:underline">Log in</Link>
          </p>

          <form onSubmit={onSubmit} className="space-y-4" noValidate>
            <FormField
              label="Full name"
              name="name"
              value={form.name}
              onChange={onChange}
              error={errors.name}
              placeholder="Jane Doe"
              required
              icon={
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"/>
                </svg>
              }
            />

            <FormField
              label="Email address"
              name="email"
              type="email"
              value={form.email}
              onChange={onChange}
              error={errors.email}
              placeholder="you@example.com"
              required
              icon={
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"/>
                </svg>
              }
            />

            <div>
              <FormField
                label="Password"
                name="password"
                type="password"
                value={form.password}
                onChange={onChange}
                error={errors.password}
                placeholder="Create a strong password"
                required
              />
              <div className="mt-2">
                <PasswordStrength password={form.password} />
              </div>
            </div>

            <FormField
              label="Confirm password"
              name="confirmPassword"
              type="password"
              value={form.confirmPassword}
              onChange={onChange}
              error={errors.confirmPassword}
              placeholder="Re-enter your password"
              required
            />

            {/* Role */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">I want to…</label>
              <div className="grid grid-cols-2 gap-3">
                {[
                  { value: 'user', label: '🏖️ Find stays', desc: 'Browse & book properties' },
                  { value: 'host', label: '🏡 Host guests', desc: 'List & rent your space' },
                ].map(opt => (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => setForm(f => ({ ...f, role: opt.value }))}
                    className={`text-left p-3 rounded-xl border-2 transition-all ${
                      form.role === opt.value
                        ? 'border-rouge-400 bg-rouge-50'
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                  >
                    <p className="text-sm font-semibold text-gray-900">{opt.label}</p>
                    <p className="text-xs text-gray-400 mt-0.5">{opt.desc}</p>
                  </button>
                ))}
              </div>
            </div>

            <p className="text-xs text-gray-400 leading-relaxed">
              By signing up you agree to our{' '}
              <Link to="#" className="text-rouge-500 hover:underline">Terms of Service</Link> and{' '}
              <Link to="#" className="text-rouge-500 hover:underline">Privacy Policy</Link>.
            </p>

            <button type="submit" disabled={loading} className="btn-primary w-full py-3.5 text-base">
              {loading ? <Spinner size="sm" /> : 'Create account'}
            </button>
          </form>
        </motion.div>
      </div>
    </div>
  )
}
