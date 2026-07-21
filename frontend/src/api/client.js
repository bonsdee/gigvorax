import axios from 'axios'

// Base axios instance for the Spring Boot backend.
// In dev, Vite proxies /api -> http://localhost:8080 (see vite.config.js).
export const api = axios.create({
  baseURL: '/api',
  headers: { 'Content-Type': 'application/json' },
})

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('gigvorax_token')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

// Flip this to true once the backend endpoints below are live.
// While false, screens fall back to the mock data in src/api/mockData.js
// so the whole app is browsable without a running backend.
export const USE_LIVE_API = false

export default api
