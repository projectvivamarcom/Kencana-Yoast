import axios from 'axios'

const LARAVEL_API_BASE_URL = import.meta.env.VITE_LARAVEL_API_BASE_URL !== undefined 
  ? import.meta.env.VITE_LARAVEL_API_BASE_URL 
  : (import.meta.env.PROD ? '' : '/api-laravel')

export const laravelClient = axios.create({
  baseURL: `${LARAVEL_API_BASE_URL}/api/v1`,
  headers: {
    'Content-Type': 'application/json',
    Accept: 'application/json'
  },
  timeout: 30000
})

// Attach Bearer Token automatically
laravelClient.interceptors.request.use((config) => {
  const token = localStorage.getItem('kencana_auth_token')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

// Global Response Interceptor for Unauthorized / Forbidden
laravelClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('kencana_auth_token')
      localStorage.removeItem('kencana_auth_user')
      const base = import.meta.env.BASE_URL || '/admin/'
      const loginUrl = `${base.replace(/\/$/, '')}/login`
      if (!window.location.pathname.includes('/login')) {
        window.location.href = loginUrl
      }
    }
    return Promise.reject(error)
  }
)

export default laravelClient
