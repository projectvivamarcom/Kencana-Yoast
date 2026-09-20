import { laravelClient } from './http/laravelClient'
import { seoClient } from './http/seoClient'
import { authService } from './auth.service'
import { seoService } from '../pages/SEO/services/seo.service'
import type { AnalyzeRequest, AnalyzeResponse } from '../types/seo'
import type { AuthResponse, LoginCredentials, User } from '../types/auth'

export const laravelApi = laravelClient
export const seoApi = seoClient

// Authentication API methods
export async function loginApi(credentials: LoginCredentials): Promise<AuthResponse> {
  return authService.login(credentials)
}

export async function logoutApi(): Promise<void> {
  return authService.logout()
}

export async function fetchCurrentUserApi(): Promise<User> {
  return authService.fetchCurrentUser()
}

export async function fetchDashboardStatsApi(): Promise<any> {
  const response = await laravelClient.get('/dashboard/stats')
  return response.data
}

// SEO Engine API methods
export async function analyzeContent(payload: AnalyzeRequest): Promise<AnalyzeResponse> {
  try {
    return await seoService.analyze(payload)
  } catch (error: any) {
    console.warn('API call to /analyze failed or timed out:', error)
    throw error
  }
}

export async function checkBackendHealth(): Promise<boolean> {
  try {
    const res = await seoService.checkHealth()
    return !!res
  } catch {
    return false
  }
}

export default {
  laravelApi,
  seoApi,
  loginApi,
  logoutApi,
  fetchCurrentUserApi,
  fetchDashboardStatsApi,
  analyzeContent,
  checkBackendHealth,
}
