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

export interface UserItem {
  id: number
  name: string
  email: string
  username: string
  phone?: string | null
  avatar?: string | null
  created_at: string
  updated_at: string
  roles: RoleItem[]
  estimation_histories_count?: number
  career_applications_count?: number
  estimation_histories?: any[]
  career_applications?: any[]
}

export interface UserStats {
  total_staff: number
  total_members: number
  new_members_this_month: number
  total_estimations: number
  total_applications: number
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
  }
}

export default userService
