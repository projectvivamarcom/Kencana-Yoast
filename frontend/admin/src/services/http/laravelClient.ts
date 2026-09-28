import axios from 'axios'

const LARAVEL_API_BASE_URL = import.meta.env.VITE_LARAVEL_API_BASE_URL || 'http://127.0.0.1:8080'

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
      if (window.location.pathname !== '/login') {
        window.location.href = '/login'
      }
    }
    return Promise.reject(error)
  }
)

export default laravelClient
