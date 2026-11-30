import laravelClient from './http/laravelClient'

export interface MicanChatMessage {
  id?: string
  role: 'assistant' | 'user' | 'system'
  content: string
  time?: string
  image?: string | null
}

export interface MicanChatSessionItem {
  id: number
  user_id: number | null
  session_id: string
  messages: MicanChatMessage[]
  message_count: number
  last_message?: string | null
  city?: string | null
  region?: string | null
  country?: string | null
  country_code?: string | null
  user_agent?: string | null
  created_at: string
  updated_at: string
  user?: {
    id: number
    name: string
    email: string
    username?: string
    phone?: string | null
  } | null
}

export interface MicanPagination {
  current_page: number
  last_page: number
  per_page: number
  total: number
}

export interface MicanStats {
  total: number
  member: number
  guest: number
  total_messages: number
}

export interface MicanListParams {
  search?: string
  type?: 'all' | 'member' | 'guest'
  page?: number
  per_page?: number
}

export const micanService = {
  async getChats(params: MicanListParams = {}) {
    const res = await laravelClient.get<{
      status: string
      data: MicanChatSessionItem[]
      meta: MicanPagination
      stats?: MicanStats
    }>('/admin/mican-chats', { params })
    return res.data
  },

  async getChatDetail(id: number) {
    const res = await laravelClient.get<{ status: string; data: MicanChatSessionItem }>(`/admin/mican-chats/${id}`)
    return res.data.data
  },

  async deleteChat(id: number): Promise<{ status: string; message: string }> {
    const res = await laravelClient.delete<{ status: string; message: string }>(`/admin/mican-chats/${id}`)
    return res.data
  }
}

export default micanService
