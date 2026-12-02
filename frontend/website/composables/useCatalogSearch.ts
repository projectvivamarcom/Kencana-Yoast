import { ref, computed } from 'vue'
import { CATALOG_PAGES, type CatalogPageEntry } from '~/data/catalogPagesData'
import { useI18n } from '~/composables/useI18n'

export interface CatalogSearchResult {
  page: number
  title: string
  category: string
  snippet: string
  score: number
}

export interface HighlightSegment {
  text: string
  match: boolean
}

const normalizeCompact = (text: string): string =>
  text.toLowerCase().replace(/[^a-z0-9]/g, '')

const buildSnippet = (content: string, tokens: string[], maxLen = 115): string => {
  if (!content) return ''
  const lower = content.toLowerCase()
  let bestIdx = -1

  for (const tok of tokens) {
    const idx = lower.indexOf(tok)
    if (idx !== -1 && (bestIdx === -1 || idx < bestIdx)) {
      bestIdx = idx
    }
  }

  if (bestIdx === -1 || content.length <= maxLen) {
    return content.length > maxLen ? content.slice(0, maxLen).trimEnd() + '...' : content
  }

  const start = Math.max(0, bestIdx - 32)
  const end = Math.min(content.length, start + maxLen)
  const prefix = start > 0 ? '...' : ''
  const suffix = end < content.length ? '...' : ''
  return prefix + content.slice(start, end).trim() + suffix
}

export const highlightSegments = (text: string, query: string): HighlightSegment[] => {
  const trimmed = query.trim()
  if (!text || !trimmed) return [{ text, match: false }]

  const tokens = Array.from(
    new Set(
      trimmed
        .split(/\s+/)
        .map(t => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'))
        .filter(t => t.length >= 2 || /^[a-z0-9]$/i.test(t))
    )
  )

  if (tokens.length === 0) return [{ text, match: false }]

  const regex = new RegExp(`(${tokens.join('|')})`, 'gi')
  const parts = text.split(regex)
  const tokenSet = new Set(trimmed.toLowerCase().split(/\s+/).filter(Boolean))

  return parts
    .filter(part => part.length > 0)
    .map(part => ({
      text: part,
      match: tokenSet.has(part.toLowerCase()) || tokens.some(t => new RegExp(`^${t}$`, 'i').test(part))
    }))
}

export const scoreCatalogPage = (
  entry: CatalogPageEntry,
  rawQuery: string,
  localeCode: 'id' | 'en'
): CatalogSearchResult | null => {
  const qLower = rawQuery.trim().toLowerCase()
  if (!qLower) return null

  const rawTokens = qLower.split(/\s+/).filter(Boolean)
  const qCompact = normalizeCompact(qLower)
  if (!qCompact && rawTokens.length === 0) return null

  const title = localeCode === 'en' ? entry.titleEn : entry.titleId
  const otherTitle = localeCode === 'en' ? entry.titleId : entry.titleEn
  const category = localeCode === 'en' ? entry.categoryEn : entry.categoryId

  const titleLower = title.toLowerCase()
  const otherTitleLower = otherTitle.toLowerCase()
  const categoryLower = category.toLowerCase()
  const contentLower = entry.content.toLowerCase()
  const keywordsLower = entry.keywords.map(k => k.toLowerCase())

  const titleCompact = normalizeCompact(title)
  const otherTitleCompact = normalizeCompact(otherTitle)
  const categoryCompact = normalizeCompact(category)
  const keywordsCompact = keywordsLower.map(normalizeCompact)
  const contentCompact = normalizeCompact(entry.content)

  const poolLower = `${titleLower} ${otherTitleLower} ${categoryLower} ${keywordsLower.join(' ')} ${contentLower}`
  const poolCompact = `${titleCompact} ${otherTitleCompact} ${categoryCompact} ${keywordsCompact.join(' ')} ${contentCompact}`

  // Require every search token to match somewhere in the page (either direct substring or alphanumeric compact)
  const allTokensMatch = rawTokens.every(tok => {
    const tokCompact = normalizeCompact(tok)
    return poolLower.includes(tok) || (tokCompact.length > 0 && poolCompact.includes(tokCompact))
  })

  if (!allTokensMatch) return null

  let score = 0

  // 1. Title matches (highest priority)
  if (titleLower === qLower || (qCompact.length >= 2 && titleCompact === qCompact)) {
    score += 150
  } else if (titleLower.startsWith(qLower) || (qCompact.length >= 2 && titleCompact.startsWith(qCompact))) {
    score += 110
  } else if (titleLower.includes(qLower) || (qCompact.length >= 2 && titleCompact.includes(qCompact))) {
    score += 90
  } else if (otherTitleLower.includes(qLower) || (qCompact.length >= 2 && otherTitleCompact.includes(qCompact))) {
    score += 75
  }

  // All tokens appear in title
  const allInTitle = rawTokens.every(tok => {
    const tokCompact = normalizeCompact(tok)
    return (
      titleLower.includes(tok) ||
      otherTitleLower.includes(tok) ||
      (tokCompact.length > 0 && (titleCompact.includes(tokCompact) || otherTitleCompact.includes(tokCompact)))
    )
  })
  if (allInTitle) score += 55

  // 2. Keyword matches
  for (let i = 0; i < keywordsLower.length; i++) {
    const kw = keywordsLower[i]
    const kwComp = keywordsCompact[i]
    if (kw === qLower || (qCompact.length >= 2 && kwComp === qCompact)) {
      score += 80
      break
    } else if (kw.includes(qLower) || (qCompact.length >= 2 && kwComp.includes(qCompact))) {
      score += 45
      break
    }
  }

  // Token hits in keywords
  const kwTokenHits = rawTokens.filter(tok => {
    const tokCompact = normalizeCompact(tok)
    return keywordsLower.some(
      (kw, idx) => kw.includes(tok) || (tokCompact.length > 0 && keywordsCompact[idx].includes(tokCompact))
    )
  }).length
  score += kwTokenHits * 15

  // 3. Category matches
  if (categoryLower.includes(qLower) || (qCompact.length >= 2 && categoryCompact.includes(qCompact))) {
    score += 30
  }

  // 4. Content matches
  if (contentLower.includes(qLower) || (qCompact.length >= 2 && contentCompact.includes(qCompact))) {
    score += 35
  }

  // Prefer specification/product pages over "Kategori ..." divider pages unless user explicitly searches "kategori"/"category"
  const isCategoryDivider =
    titleLower.startsWith('kategori ') || titleLower.endsWith(' category')
  if (isCategoryDivider && !qLower.includes('kategori') && !qLower.includes('category')) {
    score -= 20
  }

  return {
    page: entry.page,
    title,
    category,
    snippet: buildSnippet(entry.content, rawTokens),
    score
  }
}

export const useCatalogSearch = () => {
  const { locale } = useI18n()
  const searchQuery = ref('')

  const searchResults = computed<CatalogSearchResult[]>(() => {
    const q = searchQuery.value.trim()
    if (!q) return []

    const results: CatalogSearchResult[] = []
    for (const entry of CATALOG_PAGES) {
      const scored = scoreCatalogPage(entry, q, locale.value)
      if (scored) results.push(scored)
    }

    return results.sort((a, b) => b.score - a.score || a.page - b.page)
  })

  const popularTags = computed(() =>
    locale.value === 'en'
      ? ['KR5', 'Metal Tile', 'C-Channel', 'Floordeck', 'uPVC', 'Hollow', 'Door', 'Gutter']
      : ['KR5', 'Genteng', 'Kanal C', 'Ecodeck', 'uPVC', 'Hollow', 'Pintu', 'Talang']
  )

  const clearSearch = () => {
    searchQuery.value = ''
  }

  return {
    searchQuery,
    searchResults,
    popularTags,
    clearSearch
  }
}
