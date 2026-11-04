import { laravelClient } from './http/laravelClient'
import * as XLSX from 'xlsx'

export interface EstimationUser {
  id: number
  name: string
  username: string
  email: string
  phone?: string
  avatar?: string
}

export interface EstimationItem {
  id: number
  user_id: number
  calculation_type: 'rangkaAtap' | 'kebutuhanAtap' | 'paraPara' | 'furing'
  title: string
  ticket_code?: string
  inputs: Record<string, any>
  results: Record<string, any>
  total_cost?: number
  notes?: string
  contact_status?: 'inbound_cs' | 'completed' | 'escalated' | 'follow_up' | 'order' | 'pending' | 'contacted'
  sp_number?: string | null
  order_amount?: string | number | null
  contacted_at?: string | null
  contacted_by?: number | null
  contacted_by_user?: { id: number; name: string; username?: string } | null
  admin_notes?: string | null
  created_at: string
  updated_at: string
  user?: EstimationUser
}

export interface EstimationFilterParams {
  search?: string
  calculation_type?: string
  contact_status?: string
  source?: string
  date_preset?: string
  date_from?: string
  date_to?: string
  ids?: number[] | string
  format?: 'json' | 'csv'
}

export const estimationService = {
  /**
   * Fetch all estimation records matching active filters for export
   */
  async getExportData(params: EstimationFilterParams = {}): Promise<EstimationItem[]> {
    const cleanParams: Record<string, any> = { ...params }
    if (Array.isArray(cleanParams.ids)) {
      cleanParams.ids = cleanParams.ids.join(',')
    }
    const res = await laravelClient.get('/admin/estimations/export', {
      params: cleanParams
    })
    return res.data.data || []
  },

  /**
   * Stream CSV directly from backend
   */
  async exportCsvStream(params: EstimationFilterParams = {}): Promise<Blob> {
    const cleanParams: Record<string, any> = { ...params, format: 'csv' }
    if (Array.isArray(cleanParams.ids)) {
      cleanParams.ids = cleanParams.ids.join(',')
    }
    const res = await laravelClient.get('/admin/estimations/export', {
      params: cleanParams,
      responseType: 'blob'
    })
    return res.data
  },

  /**
   * Generate and download professional Excel (.xlsx) file
   */
  exportToExcel(leads: EstimationItem[], customFilename?: string) {
    if (!leads || leads.length === 0) {
      throw new Error('Tidak ada data leads penawaran yang dapat diekspor.')
    }

    const formatDate = (dateStr?: string | null) => {
      if (!dateStr) return '-'
      const d = new Date(dateStr)
      if (isNaN(d.getTime())) return dateStr
      return d.toLocaleString('id-ID', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      })
    }

    const statusLabels: Record<string, string> = {
      inbound_cs: 'Dialihkan ke Halo KENCANA',
      completed: 'Selesai Ditangani Halo KENCANA',
      escalated: 'Eskalasi ke Sales / Cabang',
      follow_up: 'Perlu Follow-up Tambahan',
      order: 'Order',
      pending: 'Belum Dihubungi',
      contacted: 'Selesai Ditangani Halo KENCANA'
    }

    const categoryLabels: Record<string, string> = {
      rangkaAtap: 'Rangka Atap',
      kebutuhanAtap: 'Penutup Atap',
      paraPara: 'Plafon Para-Para',
      furing: 'Furing Plafon'
    }

    const rows = leads.map((item, index) => {
      const clientName = (item.inputs?.client_name || item.user?.name || item.user?.username || '-').trim()
      const clientPhone = item.inputs?.client_phone || item.user?.phone || '-'
      const clientEmail = item.user?.email || '-'
      const rawTicket = item.ticket_code || `EST-${String(item.id).padStart(5, '0')}`
      const ticket = rawTicket.startsWith('#') ? rawTicket : `#${rawTicket}`

      const status = statusLabels[item.contact_status || 'inbound_cs'] || (item.contact_status || 'Dialihkan ke Halo KENCANA')
      const category = categoryLabels[item.calculation_type] || item.calculation_type || '-'
      const source = item.inputs?.source || item.notes || 'Website'

      // Material summary calculation
      let materialSummary = '-'
      const res = item.results || {}
      if (item.calculation_type === 'rangkaAtap') {
        const vol = res.volumeAtap ?? '-'
        const kanal = res.jumlahKanalCRounded ?? res.totalKanalC ?? '-'
        const reng = res.jumlahRengRounded ?? res.totalReng ?? '-'
        const sekrup = res.jumlahSekrup ? ` | Sekrup: ${res.jumlahSekrup} pcs` : ''
        materialSummary = `Luas Atap: ${vol} m² | Kanal C: ${kanal} btg | Reng: ${reng} btg${sekrup}`
      } else if (item.calculation_type === 'kebutuhanAtap') {
        const lembar = res.totalLembarOrder ?? res.totalLembar ?? '-'
        const meter = res.totalMeterOrder ?? '-'
        materialSummary = `Total: ${lembar} Lembar | Panjang: ${meter} m'`
      } else if (item.calculation_type === 'paraPara') {
        const hollow = res.jumlahParaPara ?? res.totalHollow ?? '-'
        const panjang = res.totalPanjangParaPara ?? '-'
        const hanger = res.jumlahHanger ? ` | ${res.jumlahHanger} Hanger` : ''
        const area = res.area ? ` | Luas: ${res.area} m²` : ''
        materialSummary = `Total: ${hollow} Hollow (${panjang} m)${hanger}${area}`
      } else if (item.calculation_type === 'furing') {
        const furing = res.jumlahBatangFuring ?? '-'
        const panjang = res.totalPanjangFuringM ? ` (${res.totalPanjangFuringM} m)` : ''
        const hanger = res.jumlahBatangHanger ? ` | ${res.jumlahBatangHanger} Hanger` : ''
        const statusIzin = res.statusIzin ? ` | Status: ${res.statusIzin}` : ''
        materialSummary = `${furing} Batang Furing${panjang}${hanger}${statusIzin}`
      }

      // Cost estimation
      let cost: string | number = res.totalSemua ?? item.total_cost ?? '-'
      if (typeof cost === 'number') {
        cost = new Intl.NumberFormat('id-ID', {
          style: 'currency',
          currency: 'IDR',
          maximumFractionDigits: 0
        }).format(cost)
      }

      // Order Amount
      let formattedOrderAmount = '-'
      if (item.order_amount) {
        const numStr = String(item.order_amount).replace(/[^0-9]/g, '')
        if (numStr) {
          formattedOrderAmount = `Rp ${new Intl.NumberFormat('id-ID').format(Number(numStr))}`
        } else {
          formattedOrderAmount = String(item.order_amount)
        }
      }

      // Input details
      const excludeKeys = ['client_name', 'client_phone', 'source']
      const inputParts: string[] = []
      if (item.inputs && typeof item.inputs === 'object') {
        for (const [k, v] of Object.entries(item.inputs)) {
          if (!excludeKeys.includes(k) && v !== null && v !== undefined && v !== '') {
            inputParts.push(`${k}: ${v}`)
          }
        }
      }
      const technicalDetails = inputParts.length ? inputParts.join('; ') : '-'

      return {
        'No': index + 1,
        'No. Tiket': ticket,
        'Tanggal Pengajuan': formatDate(item.created_at),
        'Nama Pemohon': clientName,
        'No. WhatsApp / HP': String(clientPhone),
        'Email': clientEmail,
        'Status Penanganan': status,
        'Nomor SP': item.sp_number || '-',
        'Nilai Order (Rp)': formattedOrderAmount,
        'Kategori Kalkulasi': category,
        'Judul Penawaran': item.title || '-',
        'Sumber Leads': source,
        'Ringkasan Material': materialSummary,
        'Estimasi Biaya': cost,
        'Waktu Update Status': formatDate(item.contacted_at),
        'Admin Penanggung Jawab': item.contacted_by_user?.name || '-',
        'Catatan Admin': item.admin_notes || '-',
        'Detail Parameter Teknis': technicalDetails,
        'Catatan Member / Sistem': item.notes || '-'
      }
    })

    const worksheet = XLSX.utils.json_to_sheet(rows)

    // Set column widths
    worksheet['!cols'] = [
      { wch: 6 },  // No
      { wch: 14 }, // No. Tiket
      { wch: 20 }, // Tanggal Pengajuan
      { wch: 24 }, // Nama Pemohon
      { wch: 18 }, // No. WhatsApp / HP
      { wch: 26 }, // Email
      { wch: 32 }, // Status Penanganan
      { wch: 16 }, // Nomor SP
      { wch: 22 }, // Nilai Order (Rp)
      { wch: 20 }, // Kategori Kalkulasi
      { wch: 38 }, // Judul Penawaran
      { wch: 18 }, // Sumber Leads
      { wch: 52 }, // Ringkasan Material
      { wch: 20 }, // Estimasi Biaya
      { wch: 20 }, // Waktu Update Status
      { wch: 26 }, // Admin Penanggung Jawab
      { wch: 35 }, // Catatan Admin
      { wch: 48 }, // Detail Parameter Teknis
      { wch: 35 }  // Catatan Member / Sistem
    ]

    const workbook = XLSX.utils.book_new()
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Leads Estimasi')

    const dateTag = new Date().toISOString().slice(0, 10)
    const filename = customFilename || `kencana-leads-estimasi-${dateTag}.xlsx`
    XLSX.writeFile(workbook, filename)
  }
}
