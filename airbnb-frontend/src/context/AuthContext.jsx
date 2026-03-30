import { createContext, useContext, useEffect, useReducer, useCallback } from 'react'
import { authService } from '../services'

const AuthContext = createContext(null)

const initialState = {
  user: null,
  isAuthenticated: false,
  isLoading: true,
}

const reducer = (state, action) => {
  switch (action.type) {
    case 'SET_USER':
      return { ...state, user: action.payload, isAuthenticated: !!action.payload, isLoading: false }
    case 'LOGOUT':
      return { ...initialState, isLoading: false }
    case 'SET_LOADING':
      return { ...state, isLoading: action.payload }
    default:
      return state
  }
}

export const AuthProvider = ({ children }) => {
  const [state, dispatch] = useReducer(reducer, initialState)

  // Bootstrap: re-hydrate from stored token
  useEffect(() => {
    const token = localStorage.getItem('accessToken')
    if (!token) { dispatch({ type: 'SET_LOADING', payload: false }); return }
    authService.getMe()
      .then((res) => dispatch({ type: 'SET_USER', payload: res.data }))
      .catch(() => { localStorage.clear(); dispatch({ type: 'LOGOUT' }) })
  }, [])

  const login = useCallback(async (credentials) => {
    const res = await authService.login(credentials)
    const { user, accessToken, refreshToken } = res.data
    localStorage.setItem('accessToken', accessToken)
    localStorage.setItem('refreshToken', refreshToken)
    dispatch({ type: 'SET_USER', payload: user })
    return user
  }, [])

  const register = useCallback(async (data) => {
    const res = await authService.register(data)
    const { user, accessToken, refreshToken } = res.data
    localStorage.setItem('accessToken', accessToken)
    localStorage.setItem('refreshToken', refreshToken)
    dispatch({ type: 'SET_USER', payload: user })
    return user
  }, [])

  const logout = useCallback(async () => {
    try { await authService.logout() } catch (_) {}
    localStorage.clear()
    dispatch({ type: 'LOGOUT' })
  }, [])

  return (
    <AuthContext.Provider value={{ ...state, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}
