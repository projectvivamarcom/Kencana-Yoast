import ExcelJS from 'exceljs'
import type {
  ArticleSurveyResponseItem,
  ArticleSurveyStatsResponse
} from '../services/articleSurvey.service'

export interface ExportArticleSurveyOptions {
  stats: ArticleSurveyStatsResponse
  responses: ArticleSurveyResponseItem[]
  activeFilters?: {
    search?: string
    articleTitle?: string
    articleSlug?: string
    purpose?: string
    relevance?: string
    option?: string
  }
}

const COLOR_RED_BRAND = 'FFE30613'
const COLOR_DARK_HEADER = 'FF0F172A'
const COLOR_SUBHEADER_BG = 'FFF1F5F9'
const COLOR_SECTION_BG = 'FFE2E8F0'
const COLOR_ZEBRA = 'FFF8FAFC'
const COLOR_WHITE = 'FFFFFFFF'
const COLOR_TEXT = 'FF1E293B'
const COLOR_TEXT_MUTED = 'FF475569'
const COLOR_BORDER = 'FFCBD5E1'

const thinBorder: Partial<ExcelJS.Borders> = {
  top: { style: 'thin', color: { argb: COLOR_BORDER } },
  left: { style: 'thin', color: { argb: COLOR_BORDER } },
  bottom: { style: 'thin', color: { argb: COLOR_BORDER } },
  right: { style: 'thin', color: { argb: COLOR_BORDER } }
}

const formatDateTimeId = (iso?: string): string => {
  if (!iso) return '-'
  try {
    return new Date(iso).toLocaleString('id-ID', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  } catch {
    return iso
  }
}

/**
 * Estimate wrapped line count for a cell value given its column width in characters.
 */
const estimateLineCount = (text: string, colWidth: number): number => {
  if (!text) return 1
  const usableWidth = Math.max(8, colWidth - 3)
  return text.split(/\r?\n/).reduce((total, segment) => {
    const len = segment.trim().length
    return total + Math.max(1, Math.ceil(len / usableWidth))
  }, 0)
}

const applyBanner = (
  ws: ExcelJS.Worksheet,
  title: string,
  subtitle: string,
  lastColLetter: string
) => {
  const titleRow = ws.addRow([title])
  titleRow.height = 30
  titleRow.font = { name: 'Segoe UI', size: 13, bold: true, color: { argb: COLOR_WHITE } }
  titleRow.alignment = { vertical: 'middle', horizontal: 'center' }
  titleRow.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: COLOR_RED_BRAND } }
  ws.mergeCells(`A1:${lastColLetter}1`)

  const subRow = ws.addRow([subtitle])
  subRow.height = 20
  subRow.font = { name: 'Segoe UI', size: 9, italic: true, color: { argb: COLOR_TEXT_MUTED } }
  subRow.alignment = { vertical: 'middle', horizontal: 'center' }
  subRow.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: COLOR_SUBHEADER_BG } }
  ws.mergeCells(`A2:${lastColLetter}2`)

  const spacer = ws.addRow([])
  spacer.height = 8
}

const styleTableHeader = (row: ExcelJS.Row) => {
  row.height = 28
  row.eachCell((cell) => {
    cell.font = { name: 'Segoe UI', size: 10, bold: true, color: { argb: COLOR_WHITE } }
    cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: COLOR_DARK_HEADER } }
    cell.alignment = { vertical: 'middle', horizontal: 'center', wrapText: true }
    cell.border = thinBorder
  })
}

const buildFilterSummary = (activeFilters?: ExportArticleSurveyOptions['activeFilters']): string => {
  if (!activeFilters) return 'Semua Data'
  const parts: string[] = []
  if (activeFilters.articleSlug) {
    parts.push(`Artikel: ${activeFilters.articleTitle || activeFilters.articleSlug}`)
  }
  if (activeFilters.purpose && activeFilters.purpose !== 'all') {
    parts.push(`Q1: ${activeFilters.purpose}`)
  }
  if (activeFilters.relevance && activeFilters.relevance !== 'all') {
    parts.push(`Q2: ${activeFilters.relevance}`)
  }
  if (activeFilters.option && activeFilters.option !== 'all') {
    parts.push(`Q3: ${activeFilters.option}`)
  }
  if (activeFilters.search?.trim()) {
    parts.push(`Cari: "${activeFilters.search.trim()}"`)
  }
  return parts.length ? parts.join(' • ') : 'Semua Data'
}

export async function exportArticleSurveyToExcel({
  stats,
  responses,
  activeFilters
}: ExportArticleSurveyOptions): Promise<void> {
  const workbook = new ExcelJS.Workbook()
  workbook.creator = 'PT Kencana Maju Bersama'
  workbook.lastModifiedBy = 'Kencana Admin Portal'
  workbook.created = new Date()
  workbook.modified = new Date()

  const filterSummary = buildFilterSummary(activeFilters)
  const exportedAt = new Date().toLocaleString('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  })

  // =========================================================================
  // SHEET 1: Jawaban Responden (Detail Lengkap)
  // =========================================================================
  const ws = workbook.addWorksheet('Jawaban Responden', {
    properties: { tabColor: { argb: COLOR_RED_BRAND } },
    views: [{ showGridLines: true, state: 'frozen', ySplit: 4 }]
  })

  applyBanner(
    ws,
    'PT KENCANA MAJU BERSAMA — HASIL KUISIONER PEMBACA ARTIKEL',
    `Total Data Diekspor: ${responses.length} Responden  |  Filter: ${filterSummary}  |  Diunduh: ${exportedAt} WIB`,
    'H'
  )

  const colWidths = [6, 38, 28, 30, 18, 32, 56, 20]
  ws.columns = colWidths.map((width) => ({ width }))

  const headers = [
    'No',
    'Judul Artikel',
    'Slug Artikel',
    '1. Tujuan Membaca',
    '2. Relevansi Artikel',
    '3. Informasi yang Diinginkan',
    '4. Saran / Topik Berikutnya',
    'Waktu Masuk'
  ]
  const headerRow = ws.addRow(headers)
  styleTableHeader(headerRow)
  ws.autoFilter = 'A4:H4'

  responses.forEach((item, idx) => {
    const values = [
      idx + 1,
      item.article_title || '-',
      item.article_slug || '-',
      item.reading_purpose || '-',
      item.article_relevance || '-',
      item.selected_option || '-',
      item.suggestion || '-',
      formatDateTimeId(item.submitted_at)
    ]

    const row = ws.addRow(values)
    const bgArgb = idx % 2 === 1 ? COLOR_ZEBRA : COLOR_WHITE

    // Calculate row height dynamically so wrapped long feedback is never clipped
    const textIndices = [1, 2, 3, 5, 6]
    const maxLines = textIndices.reduce((max, colIdx) => {
      const lines = estimateLineCount(String(values[colIdx] ?? ''), colWidths[colIdx])
      return Math.max(max, lines)
    }, 1)
    row.height = Math.max(24, maxLines * 15 + 10)

    row.eachCell({ includeEmpty: true }, (cell, colNumber) => {
      cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: bgArgb } }
      cell.font = { name: 'Segoe UI', size: 10, color: { argb: COLOR_TEXT } }
      cell.border = thinBorder

      if (colNumber === 1 || colNumber === 5 || colNumber === 8) {
        cell.alignment = { vertical: 'top', horizontal: 'center', wrapText: true }
      } else {
        cell.alignment = { vertical: 'top', horizontal: 'left', wrapText: true }
      }
    })

    // Subtle emphasis on relevance & slug
    row.getCell(3).font = { name: 'Segoe UI', size: 9, color: { argb: COLOR_TEXT_MUTED } }
    if (item.article_relevance === 'Sangat relevan') {
      row.getCell(5).font = { name: 'Segoe UI', size: 10, bold: true, color: { argb: 'FF047857' } }
    } else if (item.article_relevance === 'Cukup relevan') {
      row.getCell(5).font = { name: 'Segoe UI', size: 10, bold: true, color: { argb: 'FF0F766E' } }
    } else if (item.article_relevance === 'Kurang relevan' || item.article_relevance === 'Tidak relevan') {
      row.getCell(5).font = { name: 'Segoe UI', size: 10, bold: true, color: { argb: 'FFB91C1C' } }
    }
    if (!item.suggestion) {
      row.getCell(7).font = { name: 'Segoe UI', size: 10, italic: true, color: { argb: 'FF94A3B8' } }
    }
  })

  // =========================================================================
  // SHEET 2: Ringkasan Statistik
  // =========================================================================
  const summaryWs = workbook.addWorksheet('Ringkasan Statistik', {
    properties: { tabColor: { argb: COLOR_DARK_HEADER } },
    views: [{ showGridLines: true }]
  })

  applyBanner(
    summaryWs,
    'RINGKASAN STATISTIK KUISIONER PEMBACA ARTIKEL',
    `Total Responden dalam Cakupan: ${stats.total_responses}  |  Filter: ${filterSummary}  |  Diunduh: ${exportedAt} WIB`,
    'E'
  )

  summaryWs.columns = [
    { width: 6 },
    { width: 48 },
    { width: 28 },
    { width: 16 },
    { width: 18 }
  ]

  const addBreakdownSection = (
    sectionTitle: string,
    items: Array<{ option: string; count: number; percentage: number }>
  ) => {
    const titleRow = summaryWs.addRow([sectionTitle])
    titleRow.height = 24
    titleRow.font = { name: 'Segoe UI', size: 10.5, bold: true, color: { argb: COLOR_DARK_HEADER } }
    titleRow.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: COLOR_SECTION_BG } }
    titleRow.alignment = { vertical: 'middle', horizontal: 'left' }
    summaryWs.mergeCells(`A${titleRow.number}:E${titleRow.number}`)

    const th = summaryWs.addRow(['No', 'Pilihan Jawaban', '', 'Jumlah', 'Persentase'])
    styleTableHeader(th)
    summaryWs.mergeCells(`B${th.number}:C${th.number}`)

    items.forEach((item, idx) => {
      const r = summaryWs.addRow([
        idx + 1,
        item.option,
        '',
        item.count,
        item.percentage / 100
      ])
      r.height = 22
      const bg = idx % 2 === 1 ? COLOR_ZEBRA : COLOR_WHITE
      r.eachCell((cell, col) => {
        cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: bg } }
        cell.font = { name: 'Segoe UI', size: 10, color: { argb: COLOR_TEXT } }
        cell.border = thinBorder
        if (col === 1 || col === 4 || col === 5) {
          cell.alignment = { vertical: 'middle', horizontal: 'center' }
        } else {
          cell.alignment = { vertical: 'middle', horizontal: 'left', wrapText: true }
        }
      })
      summaryWs.mergeCells(`B${r.number}:C${r.number}`)
      r.getCell(4).numFmt = '#,##0'
      r.getCell(5).numFmt = '0.0%'
    })

    summaryWs.addRow([]).height = 10
  }

  addBreakdownSection(
    `1. ${stats.questions?.q1 || 'Apa tujuan utama Anda membaca artikel KENCANA?'}`,
    stats.purpose_breakdown || []
  )
  addBreakdownSection(
    `2. ${stats.questions?.q2 || 'Seberapa relevan informasi dalam artikel ini dengan kebutuhan Anda?'}`,
    stats.relevance_breakdown || []
  )
  addBreakdownSection(
    `3. ${stats.question || 'Informasi apa yang ingin Anda temukan lebih banyak di website KENCANA?'}`,
    stats.breakdown || []
  )

  if (stats.top_articles?.length) {
    const topTitle = summaryWs.addRow(['ARTIKEL DENGAN RESPON TERBANYAK'])
    topTitle.height = 24
    topTitle.font = { name: 'Segoe UI', size: 10.5, bold: true, color: { argb: COLOR_DARK_HEADER } }
    topTitle.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: COLOR_SECTION_BG } }
    topTitle.alignment = { vertical: 'middle', horizontal: 'left' }
    summaryWs.mergeCells(`A${topTitle.number}:E${topTitle.number}`)

    const th = summaryWs.addRow(['No', 'Judul Artikel', 'Slug', 'Total Respon', 'Topik Terbanyak (Q3)'])
    styleTableHeader(th)

    stats.top_articles.forEach((art, idx) => {
      const r = summaryWs.addRow([
        idx + 1,
        art.article_title,
        art.article_slug,
        art.total_responses,
        art.top_option || '-'
      ])
      const maxLines = Math.max(
        estimateLineCount(art.article_title || '', 48),
        estimateLineCount(art.top_option || '', 18)
      )
      r.height = Math.max(22, maxLines * 15 + 8)
      const bg = idx % 2 === 1 ? COLOR_ZEBRA : COLOR_WHITE
      r.eachCell((cell, col) => {
        cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: bg } }
        cell.font = { name: 'Segoe UI', size: 10, color: { argb: COLOR_TEXT } }
        cell.border = thinBorder
        cell.alignment = {
          vertical: 'middle',
          horizontal: col === 1 || col === 4 ? 'center' : 'left',
          wrapText: true
        }
      })
      r.getCell(4).numFmt = '#,##0'
    })
  }

  // Trigger download
  const buffer = await workbook.xlsx.writeBuffer()
  const blob = new Blob([buffer], {
    type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
  })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = `Kuisioner_Artikel_Kencana_${new Date().toISOString().slice(0, 10)}.xlsx`
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  URL.revokeObjectURL(url)
}
