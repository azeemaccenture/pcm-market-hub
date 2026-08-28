import type { MarketData } from './types'
import { createEmptyMarketData } from './defaults'

const STORAGE_KEY = 'pcm-market-hub-v1'
const SCHEMA_VERSION = 1

export interface SavedState {
  schemaVersion: number
  savedAt: string // ISO timestamp
  currentStep: number
  marketData: MarketData
}

// A stable core of keys that have existed since the first schema version. We
// validate against these rather than the full current shape so that additive
// schema changes (new fields) do not invalidate older saved states.
const CORE_MARKET_KEYS: (keyof MarketData)[] = [
  'marketName',
  'zone',
  'users',
  'attributes',
  'catalogs',
  'channels',
  'workflows',
]

function isValidMarketData(value: unknown): value is Partial<MarketData> {
  if (typeof value !== 'object' || value === null) return false
  const obj = value as Record<string, unknown>
  return CORE_MARKET_KEYS.every((key) => key in obj)
}

// Merge a loaded object onto a fresh default so any fields added in later
// versions (e.g. trainingRequests) are backfilled with sensible defaults while
// the user's own data is preserved.
function normalizeMarketData(raw: Partial<MarketData>): MarketData {
  return { ...createEmptyMarketData(), ...raw } as MarketData
}

/**
 * Persist the current progress to localStorage. Returns false if storage is
 * unavailable or the write fails (private mode, quota, disabled storage).
 */
export function saveProgress(marketData: MarketData, currentStep: number): boolean {
  try {
    const state: SavedState = {
      schemaVersion: SCHEMA_VERSION,
      savedAt: new Date().toISOString(),
      currentStep,
      marketData,
    }
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
    return true
  } catch {
    return false
  }
}

/**
 * Read saved progress. Returns null when absent, unparseable, or when the
 * schema version does not match this build.
 */
export function loadProgress(): SavedState | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw) as Partial<SavedState>
    if (
      !parsed ||
      parsed.schemaVersion !== SCHEMA_VERSION ||
      typeof parsed.currentStep !== 'number' ||
      !isValidMarketData(parsed.marketData)
    ) {
      return null
    }
    return {
      schemaVersion: parsed.schemaVersion,
      savedAt: typeof parsed.savedAt === 'string' ? parsed.savedAt : new Date().toISOString(),
      currentStep: parsed.currentStep,
      marketData: normalizeMarketData(parsed.marketData),
    }
  } catch {
    return null
  }
}

export function clearProgress(): void {
  try {
    localStorage.removeItem(STORAGE_KEY)
  } catch {
    // Nothing we can do if storage is unavailable — swallow silently.
  }
}

function slugify(marketName: string): string {
  return (marketName || 'Market').replace(/[^a-zA-Z0-9]+/g, '-')
}

/**
 * Download the current progress as a formatted JSON file that can be
 * re-imported later or handed to a colleague.
 */
export function exportProgressFile(marketData: MarketData, currentStep: number): void {
  const state: SavedState = {
    schemaVersion: SCHEMA_VERSION,
    savedAt: new Date().toISOString(),
    currentStep,
    marketData,
  }
  const today = new Date().toISOString().split('T')[0]
  const fileName = slugify(marketData.marketName) + '-pcm-progress-' + today + '.json'
  const blob = new Blob([JSON.stringify(state, null, 2)], {
    type: 'application/json',
  })
  const url = URL.createObjectURL(blob)
  const anchor = document.createElement('a')
  anchor.href = url
  anchor.download = fileName
  document.body.appendChild(anchor)
  anchor.click()
  document.body.removeChild(anchor)
  URL.revokeObjectURL(url)
}

/**
 * Read and validate an imported progress file. Rejects with a clear message
 * when the file is not a valid progress file or was made by another version.
 */
export function importProgressFile(file: File): Promise<SavedState> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onerror = () => reject(new Error('This file could not be read.'))
    reader.onload = () => {
      try {
        const text = String(reader.result)
        const parsed = JSON.parse(text) as Partial<SavedState>
        if (
          !parsed ||
          typeof parsed !== 'object' ||
          typeof parsed.currentStep !== 'number' ||
          !isValidMarketData(parsed.marketData)
        ) {
          reject(new Error('This file is not a valid progress file'))
          return
        }
        if (parsed.schemaVersion !== SCHEMA_VERSION) {
          reject(
            new Error('This progress file was created by an older version of the tool')
          )
          return
        }
        resolve({
          schemaVersion: parsed.schemaVersion,
          savedAt:
            typeof parsed.savedAt === 'string' ? parsed.savedAt : new Date().toISOString(),
          currentStep: parsed.currentStep,
          marketData: normalizeMarketData(parsed.marketData),
        })
      } catch {
        reject(new Error('This file is not a valid progress file'))
      }
    }
    reader.readAsText(file)
  })
}

/**
 * Human-friendly relative time: "just now", "2 minutes ago", "1 hour ago",
 * "yesterday", then a date for anything older.
 */
export function formatRelativeTime(iso: string): string {
  const then = new Date(iso).getTime()
  if (Number.isNaN(then)) return ''
  const diffMs = Date.now() - then
  const seconds = Math.floor(diffMs / 1000)

  if (seconds < 45) return 'just now'

  const minutes = Math.floor(seconds / 60)
  if (minutes < 1) return 'just now'
  if (minutes === 1) return '1 minute ago'
  if (minutes < 60) return `${minutes} minutes ago`

  const hours = Math.floor(minutes / 60)
  if (hours === 1) return '1 hour ago'
  if (hours < 24) return `${hours} hours ago`

  const days = Math.floor(hours / 24)
  if (days === 1) return 'yesterday'
  if (days < 7) return `${days} days ago`

  return new Date(iso).toLocaleDateString()
}
