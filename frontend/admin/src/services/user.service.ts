import laravelClient from './http/laravelClient'

export interface RolePermission {
  id: number
  name: string
  group: string
  description: string
}

export interface RoleItem {
  id: number
  name: string
  label: string
  description: string
  users_count?: number
  permissions?: RolePermission[]
}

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
  ip_address?: string | null
  user_agent?: string | null
  created_at: string
  updated_at: string
  user?: {
    id: number
    name: string
    email: string
    username?: string
    phone?: string | null
  }
}

export interface UserItem {
  id: number
  name: string
  email: string
  username: string
  phone?: string | null
  division?: string | null
  avatar?: string | null
  created_at: string
  updated_at: string
  roles: RoleItem[]
  estimation_histories_count?: number
  career_applications_count?: number
  mican_chat_sessions_count?: number
  estimation_histories?: any[]
  career_applications?: any[]
  mican_chat_sessions?: MicanChatSessionItem[]
}

export interface UserStats {
  total_staff: number
  total_members: number
  new_members_this_month: number
  total_estimations: number
  total_applications: number
  total_mican_chats?: number
}

export interface UserListParams {
  type?: 'staff' | 'member' | 'all'
  role?: string
  search?: string
  page?: number
  per_page?: number
  sort_by?: string
  sort_order?: 'asc' | 'desc'
}

export interface UserListResponse {
  status: string
  data: UserItem[]
  meta: {
    current_page: number
    last_page: number
    per_page: number
    total: number
  }
}

export interface PicItem {
  id: number
  name: string
  email: string
  branch_id?: number | null
  branch?: {
    id: number
    name: string
  } | null
  created_at: string
}

export const userService = {
  async getStats(): Promise<UserStats> {
    const res = await laravelClient.get<{ status: string; data: UserStats }>('/admin/users/stats')
    return res.data.data
  },

  async getRoles(): Promise<RoleItem[]> {
    const res = await laravelClient.get<{ status: string; data: RoleItem[] }>('/admin/users/roles')
    return res.data.data
  },

  async getUsers(params: UserListParams = {}): Promise<UserListResponse> {
    const res = await laravelClient.get<UserListResponse>('/admin/users', { params })
    return res.data
  },

  async getUser(id: number): Promise<UserItem> {
    const res = await laravelClient.get<{ status: string; data: UserItem }>(`/admin/users/${id}`)
    return res.data.data
  },

  async createUser(payload: {
    name: string
    email: string
    username?: string
    phone?: string
    division?: string
    role: string
    password: string
    password_confirmation: string
  }): Promise<{ status: string; message: string; data: UserItem }> {
    const res = await laravelClient.post<{ status: string; message: string; data: UserItem }>(
      '/admin/users',
      payload
    )
    return res.data
  },

  async updateUser(
    id: number,
    payload: {
      name: string
      email: string
      username?: string
      phone?: string
      division?: string
      role?: string
      password?: string
      password_confirmation?: string
    }
  ): Promise<{ status: string; message: string; data: UserItem }> {
    const res = await laravelClient.put<{ status: string; message: string; data: UserItem }>(
      `/admin/users/${id}`,
      payload
    )
    return res.data
  },

  async deleteUser(id: number): Promise<{ status: string; message: string }> {
    const res = await laravelClient.delete<{ status: string; message: string }>(`/admin/users/${id}`)
    return res.data
  },

  async getPermissions(): Promise<RolePermission[]> {
    const res = await laravelClient.get<{ status: string; data: RolePermission[] }>('/admin/users/permissions')
    return res.data.data
  },

  async createRole(payload: {
    name: string
    label: string
    description?: string
    permission_ids?: number[]
    permissions?: string[]
  }): Promise<{ status: string; message: string; data: RoleItem }> {
    const res = await laravelClient.post<{ status: string; message: string; data: RoleItem }>(
      '/admin/users/roles',
      payload
    )
    return res.data
  },

  async updateRole(
    id: number,
    payload: {
      name?: string
      label: string
      description?: string
      permission_ids?: number[]
      permissions?: string[]
    }
  ): Promise<{ status: string; message: string; data: RoleItem }> {
    const res = await laravelClient.put<{ status: string; message: string; data: RoleItem }>(
      `/admin/users/roles/${id}`,
      payload
    )
    return res.data
  },

  async deleteRole(id: number): Promise<{ status: string; message: string }> {
    const res = await laravelClient.delete<{ status: string; message: string }>(`/admin/users/roles/${id}`)
    return res.data
  },

  async getMicanChats(params: { search?: string; page?: number; per_page?: number } = {}) {
    const res = await laravelClient.get<{
      status: string
      data: MicanChatSessionItem[]
      meta: { current_page: number; last_page: number; per_page: number; total: number }
    }>('/admin/mican-chats', { params })
    return res.data
  },

  async getMicanChatDetail(id: number) {
    const res = await laravelClient.get<{ status: string; data: MicanChatSessionItem }>(`/admin/mican-chats/${id}`)
    return res.data.data
  },

  async deleteMicanChat(id: number): Promise<{ status: string; message: string }> {
    const res = await laravelClient.delete<{ status: string; message: string }>(`/admin/mican-chats/${id}`)
    return res.data
  },

  // =====================
  // PIC Cabang
  // =====================

  async getPicList(params?: { search?: string; branch_id?: number; page?: number }): Promise<{
    status: string
    data: PicItem[]
    meta: { current_page: number; last_page: number; per_page: number; total: number }
  }> {
    const res = await laravelClient.get<{
      status: string
      data: PicItem[]
      meta: { current_page: number; last_page: number; per_page: number; total: number }
    }>('/admin/users/pic', { params })
    return res.data
  },

  async bulkImportPic(file: File): Promise<{ success: any[]; skipped: any[]; errors: any[] }> {
    const formData = new FormData()
    formData.append('file', file)
    const res = await laravelClient.post<{ status: string; data: { success: any[]; skipped: any[]; errors: any[] } }>(
      '/admin/users/pic/bulk-import',
      formData,
      { headers: { 'Content-Type': 'multipart/form-data' } }
    )
    return res.data.data
  },

  async deletePic(id: number): Promise<void> {
    await laravelClient.delete(`/admin/users/pic/${id}`)
  }
}

export default userService
