import laravelClient from './http/laravelClient'
import type { AuthResponse, LoginCredentials, User } from '../types/auth'

export const authService = {
  async login(credentials: LoginCredentials): Promise<AuthResponse> {
    const response = await laravelClient.post<AuthResponse>('/auth/login', credentials)
    return response.data
  },

  async logout(): Promise<void> {
    await laravelClient.post('/auth/logout')
  },

  async fetchCurrentUser(): Promise<User> {
    const response = await laravelClient.get<User>('/auth/me')
    return response.data
  },

  async forgotPassword(email: string): Promise<{ status: string; message: string; reset_url?: string }> {
    const response = await laravelClient.post<{ status: string; message: string; reset_url?: string }>(
      '/auth/forgot-password',
      { email }
    )
    return response.data
  },

  async resetPassword(payload: {
    email: string
    token: string
    password: string
    password_confirmation: string
  }): Promise<{ status: string; message: string }> {
    const response = await laravelClient.post<{ status: string; message: string }>(
      '/auth/reset-password',
      payload
    )
    return response.data
  }
}

export default authService
