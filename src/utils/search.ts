import type { Product } from '@/types'

export interface ProductSearchResult {
  product: Product
  score: number
  matchedFields: string[]
}

export interface HighlightPart {
  text: string
  match: boolean
}

const SEARCH_HISTORY_KEY = 'jiangzaoji-search-history'
const MAX_HISTORY_ITEMS = 8

export function normalizeSearchText(value: unknown): string {
  return String(value ?? '')
    .normalize('NFKC')
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim()
}

export function getSearchTokens(query: string): string[] {
  const normalized = normalizeSearchText(query)
  if (!normalized) return []
  return [...new Set(normalized.split(' ').filter(Boolean))]
}

function includesNormalized(value: unknown, token: string): boolean {
  return normalizeSearchText(value).includes(token)
}

function scoreField(value: unknown, token: string, weight: number, exactWeight = weight): number {
  const normalized = normalizeSearchText(value)
  if (!normalized) return 0
  if (normalized === token) return exactWeight
  if (normalized.startsWith(token)) return Math.round(weight * 1.25)
  return normalized.includes(token) ? weight : 0
}

function productScore(product: Product, tokens: string[]): ProductSearchResult | null {
  if (tokens.length === 0) {
    return { product, score: 0, matchedFields: [] }
  }

  let score = 0
  const matchedFields = new Set<string>()

  for (const token of tokens) {
    const nameScore = scoreField(product.name, token, 60, 90)
    if (nameScore) {
      score += nameScore
      matchedFields.add('商品名')
    }

    const categoryScore = scoreField(product.category, token, 36, 56)
    if (categoryScore) {
      score += categoryScore
      matchedFields.add('品类')
    }

    const tagHits = product.tags.filter(tag => includesNormalized(tag, token)).length
    if (tagHits) {
      score += tagHits * 30
      matchedFields.add('标签')
    }

    const heritageScore = scoreField(product.heritageName, token, 28, 46)
    if (heritageScore) {
      score += heritageScore
      matchedFields.add('传承人')
    }

    const locationScore =
      scoreField(product.province, token, 18, 28) +
      scoreField(product.city, token, 18, 28)
    if (locationScore) {
      score += locationScore
      matchedFields.add('产地')
    }

    const levelScore = scoreField(product.level, token, 14, 24)
    if (levelScore) {
      score += levelScore
      matchedFields.add('等级')
    }

    const descriptionScore = scoreField(product.description, token, 8, 8)
    if (descriptionScore) {
      score += descriptionScore
      matchedFields.add('描述')
    }

    const craftHit = product.craftProcess.some(step =>
      includesNormalized(step.title, token) || includesNormalized(step.description, token),
    )
    if (craftHit) {
      score += 6
      matchedFields.add('工艺')
    }
  }

  if (score === 0) return null

  return {
    product,
    score,
    matchedFields: [...matchedFields],
  }
}

export function searchProducts(productList: Product[], query: string): ProductSearchResult[] {
  const tokens = getSearchTokens(query)
  if (tokens.length === 0) {
    return productList.map(product => ({ product, score: 0, matchedFields: [] }))
  }

  return productList
    .map(product => productScore(product, tokens))
    .filter((result): result is ProductSearchResult => !!result)
    .sort((a, b) => {
      if (b.score !== a.score) return b.score - a.score
      if (b.product.rating !== a.product.rating) return b.product.rating - a.product.rating
      return b.product.sales - a.product.sales
    })
}

export function getSearchSuggestions(productList: Product[], query: string, limit = 6): string[] {
  const normalizedQuery = normalizeSearchText(query)
  const candidates = new Map<string, number>()

  for (const product of productList) {
    const values = [
      product.name,
      product.category,
      product.heritageName,
      product.province,
      product.city,
      product.level,
      ...product.tags,
    ].filter(Boolean)

    for (const value of values) {
      const normalized = normalizeSearchText(value)
      if (!normalizedQuery || normalized.includes(normalizedQuery)) {
        const baseScore = product.name === value ? 5 : product.tags.includes(value) ? 4 : 2
        candidates.set(value, (candidates.get(value) ?? 0) + baseScore + product.rating)
      }
    }
  }

  return [...candidates.entries()]
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0], 'zh-CN'))
    .slice(0, limit)
    .map(([value]) => value)
}

export function getHighlightParts(text: string, query: string): HighlightPart[] {
  const tokens = getSearchTokens(query).sort((a, b) => b.length - a.length)
  if (tokens.length === 0) return [{ text, match: false }]

  const normalizedText = normalizeSearchText(text)
  const token = tokens.find(item => normalizedText.includes(item))
  if (!token) return [{ text, match: false }]

  const start = normalizedText.indexOf(token)
  if (start < 0) return [{ text, match: false }]

  const end = start + token.length
  return [
    { text: text.slice(0, start), match: false },
    { text: text.slice(start, end), match: true },
    { text: text.slice(end), match: false },
  ].filter(part => part.text)
}

export function loadSearchHistory(): string[] {
  if (typeof window === 'undefined') return []

  try {
    const raw = localStorage.getItem(SEARCH_HISTORY_KEY)
    const parsed = JSON.parse(raw || '[]')
    return Array.isArray(parsed) ? parsed.filter(item => typeof item === 'string') : []
  } catch {
    return []
  }
}

export function saveSearchKeyword(keyword: string): string[] {
  const normalized = normalizeSearchText(keyword)
  if (!normalized || typeof window === 'undefined') return loadSearchHistory()

  const next = [
    keyword.trim(),
    ...loadSearchHistory().filter(item => normalizeSearchText(item) !== normalized),
  ].slice(0, MAX_HISTORY_ITEMS)

  localStorage.setItem(SEARCH_HISTORY_KEY, JSON.stringify(next))
  return next
}

export function clearSearchHistory() {
  if (typeof window !== 'undefined') {
    localStorage.removeItem(SEARCH_HISTORY_KEY)
  }
}
