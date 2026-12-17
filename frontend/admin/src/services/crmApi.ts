import { laravelClient } from './http/laravelClient'

export async function crmFetch<T = unknown>(
  path: string,
  options?: { method?: string; body?: string | FormData }
): Promise<{ ok: boolean; status: number; data: T }> {
  try {
    const method = (options?.method || 'GET').toUpperCase()
    const payload =
      options?.body instanceof FormData
        ? options.body
        : options?.body
          ? JSON.parse(options.body)
          : undefined
    const url = `/admin/crm${path}`
    const response =
      method === 'POST'
        ? await laravelClient.post<T>(url, payload)
        : method === 'PUT'
          ? await laravelClient.put<T>(url, payload)
          : method === 'PATCH'
            ? await laravelClient.patch<T>(url, payload)
            : method === 'DELETE'
              ? await laravelClient.delete<T>(url)
              : await laravelClient.get<T>(url)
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
