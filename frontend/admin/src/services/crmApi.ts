import { laravelClient } from './http/laravelClient'

export async function crmFetch<T = unknown>(
  path: string,
  options?: { method?: string; body?: string }
): Promise<{ ok: boolean; status: number; data: T }> {
  try {
    const method = (options?.method || 'GET').toUpperCase()
    const payload = options?.body ? JSON.parse(options.body) : undefined
    const response =
      method === 'POST'
        ? await laravelClient.post<T>(`/admin/crm${path}`, payload)
        : method === 'PATCH'
          ? await laravelClient.patch<T>(`/admin/crm${path}`, payload)
          : await laravelClient.get<T>(`/admin/crm${path}`)
    return { ok: true, status: 200, data: response.data }
  } catch (err: any) {
    const status = err?.response?.status ?? 500
    const data = (err?.response?.data ?? { error: 'Gagal memuat data CRM' }) as T
    return { ok: false, status, data }
  }
}

export function crmExportUrl(): string {
  return '/api/admin/crm/export'
}

export function crmTemplateUrl(type: 'DM' | 'EVENT'): string {
  return `/api/admin/crm/import?template=${type}`
}
