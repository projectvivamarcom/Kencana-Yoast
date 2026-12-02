import ExcelJS from 'exceljs'
import type { MarketingHubOverviewResponse } from '../services/marketingHub.service'

const COLOR_RED = 'FFE30613'
const COLOR_DARK = 'FF0F172A'
const COLOR_SUB = 'FFF1F5F9'
const COLOR_ZEBRA = 'FFF8FAFC'
const COLOR_WHITE = 'FFFFFFFF'
const COLOR_BORDER = 'FFCBD5E1'

const thinBorder: Partial<ExcelJS.Borders> = {
  top: { style: 'thin', color: { argb: COLOR_BORDER } },
  left: { style: 'thin', color: { argb: COLOR_BORDER } },
  bottom: { style: 'thin', color: { argb: COLOR_BORDER } },
  right: { style: 'thin', color: { argb: COLOR_BORDER } }
}

const addBanner = (ws: ExcelJS.Worksheet, title: string, subtitle: string, lastCol: string) => {
  const r1 = ws.addRow([title])
  r1.height = 28
  r1.font = { name: 'Segoe UI', size: 12, bold: true, color: { argb: COLOR_WHITE } }
  r1.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: COLOR_RED } }
  r1.alignment = { vertical: 'middle', horizontal: 'center' }
  ws.mergeCells(`A1:${lastCol}1`)

  const r2 = ws.addRow([subtitle])
  r2.height = 20
  r2.font = { name: 'Segoe UI', size: 9, italic: true, color: { argb: 'FF475569' } }
  r2.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: COLOR_SUB } }
  r2.alignment = { vertical: 'middle', horizontal: 'center' }
  ws.mergeCells(`A2:${lastCol}2`)

  ws.addRow([]).height = 8
}

const styleHeader = (row: ExcelJS.Row) => {
  row.height = 24
  row.eachCell((c) => {
    c.font = { name: 'Segoe UI', size: 9.5, bold: true, color: { argb: COLOR_WHITE } }
    c.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: COLOR_DARK } }
    c.alignment = { vertical: 'middle', horizontal: 'center', wrapText: true }
    c.border = thinBorder
  })
}

const styleDataRow = (row: ExcelJS.Row, idx: number, centerCols: number[] = []) => {
  row.height = 21
  const bg = idx % 2 === 1 ? COLOR_ZEBRA : COLOR_WHITE
  row.eachCell({ includeEmpty: true }, (c, col) => {
    c.font = { name: 'Segoe UI', size: 9.5, color: { argb: 'FF1E293B' } }
    c.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: bg } }
    c.border = thinBorder
    c.alignment = {
      vertical: 'middle',
      horizontal: centerCols.includes(col) ? 'center' : 'left',
      wrapText: true
    }
  })
}

export async function exportMarketingHubToExcel(data: MarketingHubOverviewResponse): Promise<void> {
  const wb = new ExcelJS.Workbook()
  wb.creator = 'PT Kencana Maju Bersama'
  wb.created = new Date()

  const periodLabel = data.period === '7d' ? '7 Hari Terakhir' : data.period === '14d' ? '14 Hari Terakhir' : '30 Hari Terakhir'
  const downloaded = new Date().toLocaleString('id-ID')

  // Sheet 1: Audiens Accept & Cookie Consent
  const ws1 = wb.addWorksheet('Audiens Accept & Cookie', {
    properties: { tabColor: { argb: COLOR_RED } },
    views: [{ showGridLines: true }]
  })
  addBanner(
    ws1,
    'PT KENCANA MAJU BERSAMA — LAPORAN AUDIENS ACCEPT & COOKIE CONSENT',
    `Periode: ${periodLabel}  |  Total Accept: ${data.consent_audience.summary.accepted_count}  |  Accept Rate: ${data.consent_audience.summary.accept_rate}%  |  Diunduh: ${downloaded} WIB`,
    'E'
  )
  ws1.columns = [{ width: 8 }, { width: 38 }, { width: 24 }, { width: 16 }, { width: 16 }]

  const sec1 = ws1.addRow(['RINGKASAN COOKIE CONSENT'])
  sec1.font = { name: 'Segoe UI', size: 10, bold: true }
  ws1.mergeCells(`A${sec1.number}:E${sec1.number}`)
  styleHeader(ws1.addRow(['No', 'Metrik', 'Keterangan', 'Jumlah', 'Persentase']))
  const summaryRows = [
    [1, 'Total Respon Banner Cookie', 'Klik Accept + Reject', data.consent_audience.summary.total_events, '100%'],
    [2, 'Terima Semua (Accept)', 'Pengunjung mengizinkan tracking', data.consent_audience.summary.accepted_count, `${data.consent_audience.summary.accept_rate}%`],
    [3, 'Tolak Semua (Reject)', 'Pengunjung menolak tracking opsional', data.consent_audience.summary.declined_count, `${data.consent_audience.summary.decline_rate}%`],
    [4, 'Perangkat Unik Accept', 'Distinct device_id', data.consent_audience.summary.unique_accepted, '-']
  ]
  summaryRows.forEach((vals, idx) => styleDataRow(ws1.addRow(vals), idx, [1, 4, 5]))

  ws1.addRow([]).height = 10
  const sec2 = ws1.addRow(['SUMBER TRAFIK PENGUNJUNG ACCEPT'])
  sec2.font = { name: 'Segoe UI', size: 10, bold: true }
  ws1.mergeCells(`A${sec2.number}:E${sec2.number}`)
  styleHeader(ws1.addRow(['No', 'Channel / Sumber', 'Segmen', 'Pengunjung Unik', 'Total Kunjungan']))
  data.consent_audience.profile.channels.forEach((ch, idx) => {
    styleDataRow(ws1.addRow([idx + 1, ch.channel, 'Accept Cookie', ch.users, ch.visits]), idx, [1, 4, 5])
  })

  ws1.addRow([]).height = 10
  const sec3 = ws1.addRow(['PRODUK PALING DIMINATI PENGUNJUNG ACCEPT'])
  sec3.font = { name: 'Segoe UI', size: 10, bold: true }
  ws1.mergeCells(`A${sec3.number}:E${sec3.number}`)
  styleHeader(ws1.addRow(['No', 'Nama Produk', 'Kategori', 'ViewContent', 'Pengunjung Unik']))
  data.consent_audience.profile.top_products.forEach((p, idx) => {
    styleDataRow(ws1.addRow([idx + 1, p.product, p.category, p.views, p.users]), idx, [1, 4, 5])
  })

  // Sheet 2: Meta Pixel Funnel & Ads
  const ws2 = wb.addWorksheet('Meta Pixel & Ads', {
    properties: { tabColor: { argb: 'FF2563EB' } },
    views: [{ showGridLines: true }]
  })
  addBanner(
    ws2,
    'META PIXEL FUNNEL & ADS INSIGHTS',
    `Pixel ID: ${data.meta.pixel_id}  |  Periode: ${periodLabel}  |  Diunduh: ${downloaded} WIB`,
    'E'
  )
  ws2.columns = [{ width: 8 }, { width: 38 }, { width: 24 }, { width: 16 }, { width: 16 }]
  styleHeader(ws2.addRow(['No', 'Produk / Konten', 'Kategori', 'ViewContent', 'Lead / Contact']))
  data.meta.internal_mirror.top_products.forEach((item, idx) => {
    styleDataRow(
      ws2.addRow([idx + 1, item.content_name, item.content_category, item.views, item.leads]),
      idx,
      [1, 4, 5]
    )
  })

  // Sheet 3: Search Console & GA4
  const ws3 = wb.addWorksheet('GA4 & Search Console', {
    properties: { tabColor: { argb: 'FF059669' } },
    views: [{ showGridLines: true }]
  })
  addBanner(
    ws3,
    'GOOGLE ANALYTICS 4 & SEARCH CONSOLE',
    `Periode: ${periodLabel}  |  GA4: ${data.ga4?.is_live ? 'Live' : 'Preview'}  |  GSC: ${data.gsc.is_live ? 'Live' : 'Belum Terhubung'}`,
    'E'
  )
  ws3.columns = [{ width: 8 }, { width: 42 }, { width: 16 }, { width: 16 }, { width: 16 }]
  styleHeader(ws3.addRow(['No', 'Keyword Pencarian (GSC)', 'Klik', 'Impresi', 'CTR / Posisi']))
  data.gsc.top_queries.forEach((q, idx) => {
    styleDataRow(ws3.addRow([idx + 1, q.query, q.clicks, q.impressions, `${q.ctr}% (#${q.position})`]), idx, [1, 3, 4, 5])
  })

  const buffer = await wb.xlsx.writeBuffer()
  const blob = new Blob([buffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `Marketing_Analytics_Hub_Kencana_${data.period}_${new Date().toISOString().slice(0, 10)}.xlsx`
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
  URL.revokeObjectURL(url)
}
