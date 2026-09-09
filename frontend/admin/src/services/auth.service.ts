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
  }
}

export default authService

