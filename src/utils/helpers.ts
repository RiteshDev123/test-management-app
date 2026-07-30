import type { Difficulty, TestStatus, TestType } from '@/types'

export function formatDate(value?: string | null): string {
  if (!value) return '—'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return '—'
  return date.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  })
}

export function formatDateTime(value?: string | null): string {
  if (!value) return '—'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return '—'
  return date.toLocaleString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

export function capitalize(value?: string | null): string {
  if (!value) return ''
  return value.charAt(0).toUpperCase() + value.slice(1)
}

export function formatTestType(type?: string | null): string {
  const map: Record<string, string> = {
    chapterwise: 'Chapter Wise',
    pyq: 'PYQ',
    mock: 'Mock Test',
  }
  if (!type) return '—'
  return map[type.toLowerCase()] || capitalize(type)
}

export function formatDifficulty(level?: string | null): string {
  const normalized = (level || '').toString().toLowerCase()
  if (normalized === 'hard' || normalized === 'difficult') return 'Difficult'
  if (normalized === 'easy') return 'Easy'
  if (normalized === 'medium') return 'Medium'
  return capitalize(level) || '—'
}

export function normalizeDifficulty(level?: string | null): Difficulty {
  const value = (level || 'easy').toString().toLowerCase()
  if (value === 'medium') return 'medium'
  if (value === 'hard' || value === 'difficult') return 'hard'
  return 'easy'
}

export function getStatusClass(status?: TestStatus | string | null): string {
  const normalized = (status || 'draft').toString().toLowerCase()
  if (normalized === 'live') return 'badge badge--success'
  if (normalized === 'scheduled') return 'badge badge--info'
  return 'badge badge--muted'
}

export function getDifficultyClass(level?: Difficulty | string | null): string {
  const normalized = (level || '').toString().toLowerCase()
  if (normalized === 'easy') return 'badge badge--success'
  if (normalized === 'medium') return 'badge badge--warning'
  if (normalized === 'hard' || normalized === 'difficult') return 'badge badge--danger'
  return 'badge badge--muted'
}

export function asStringArray(value: unknown): string[] {
  if (!value) return []
  if (Array.isArray(value)) return value.map(String)
  return [String(value)]
}

export function calcTotalMarks(
  totalQuestions: number,
  correctMarks: number,
): number {
  if (!totalQuestions || !correctMarks) return 0
  return totalQuestions * correctMarks
}

export function addDuration(base: Date, option: string): Date {
  const result = new Date(base)
  switch (option) {
    case '1w':
      result.setDate(result.getDate() + 7)
      break
    case '2w':
      result.setDate(result.getDate() + 14)
      break
    case '3w':
      result.setDate(result.getDate() + 21)
      break
    case '1m':
      result.setMonth(result.getMonth() + 1)
      break
    default:
      break
  }
  return result
}

export function toIsoFromDateTime(date: string, time: string): string | null {
  if (!date) return null
  const value = time ? `${date}T${time}:00` : `${date}T00:00:00`
  const parsed = new Date(value)
  if (Number.isNaN(parsed.getTime())) return null
  return parsed.toISOString()
}

export function isApiSuccess(payload: {
  success?: boolean
  status?: string
}): boolean {
  if (payload.success === true) return true
  if (typeof payload.status === 'string') {
    return payload.status.toLowerCase() === 'success'
  }
  return false
}

export function getErrorMessage(error: unknown, fallback = 'Something went wrong'): string {
  if (typeof error === 'string') return error
  if (error && typeof error === 'object') {
    const err = error as {
      code?: string
      response?: {
        data?: {
          message?: string
          errors?: Array<{ msg?: string; message?: string; path?: string }>
        }
        status?: number
      }
      message?: string
    }

    const apiErrors = err.response?.data?.errors
    if (Array.isArray(apiErrors) && apiErrors.length) {
      const details = apiErrors
        .map((item) => item.msg || item.message)
        .filter(Boolean)
      if (details.length) {
        return Array.from(new Set(details)).join('. ')
      }
    }

    if (err.response?.data?.message) return err.response.data.message

    if (
      err.code === 'ERR_NETWORK' ||
      err.message === 'Network Error' ||
      err.message?.toLowerCase().includes('network')
    ) {
      return 'Unable to reach the server. Check your internet connection or try again.'
    }

    return err.message || fallback
  }
  return fallback
}

export function resolveCatalogId(
  value: string | undefined | null,
  items: Array<{ id: string; name: string }>,
): string {
  if (!value) return ''
  const byId = items.find((item) => item.id === value)
  if (byId) return byId.id
  const byName = items.find(
    (item) => item.name.toLowerCase() === value.toLowerCase(),
  )
  return byName?.id || ''
}

export function resolveCatalogName(
  value: string | undefined | null,
  items: Array<{ id: string; name: string }>,
): string {
  if (!value) return ''
  const byId = items.find((item) => item.id === value)
  if (byId) return byId.name
  return value
}

export function buildPath(template: string, id: string): string {
  return template.replace(':id', id)
}

export function normalizeTestType(type?: string): TestType {
  const value = (type || 'chapterwise').toLowerCase()
  if (value === 'pyq') return 'pyq'
  if (value === 'mock' || value === 'mock test') return 'mock'
  return 'chapterwise'
}
