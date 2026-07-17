import { differenceInDays, parseISO, isValid, format } from 'date-fns'
import { STATUS, EXPIRING_SOON_DAYS } from '../constants'

/**
 * Compute status based on expiry date
 */
export function computeStatus(expiryDate) {
  if (!expiryDate) return STATUS.ACTIVE
  const d = typeof expiryDate === 'string' ? parseISO(expiryDate) : expiryDate
  if (!isValid(d)) return STATUS.ACTIVE
  const diff = differenceInDays(d, new Date())
  if (diff < 0) return STATUS.EXPIRED
  if (diff <= EXPIRING_SOON_DAYS) return STATUS.EXPIRING_SOON
  return STATUS.ACTIVE
}

/**
 * Format date for display
 */
export function formatDate(val) {
  if (!val) return '—'
  const d = typeof val === 'string' ? parseISO(val) : val
  return isValid(d) ? format(d, 'dd MMM yyyy') : '—'
}

/**
 * Generate unique ID
 */
export function generateId() {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`
}

/**
 * Debounce function
 */
export function debounce(fn, ms = 300) {
  let t
  return (...args) => {
    clearTimeout(t)
    t = setTimeout(() => fn(...args), ms)
  }
}

/**
 * Filter records by search query
 */
export function filterRecords(records, q) {
  if (!q?.trim()) return records
  const lq = q.toLowerCase()
  return records.filter(
    r =>
      r.username?.toLowerCase().includes(lq) ||
      r.applicationName?.toLowerCase().includes(lq) ||
      r.businessUnit?.toLowerCase().includes(lq) ||
      r.vendor?.toLowerCase().includes(lq)
  )
}

/**
 * Sort records by column
 */
export function sortRecords(records, col, dir) {
  if (!col) return records
  return [...records].sort((a, b) => {
    const av = a[col] ?? ''
    const bv = b[col] ?? ''
    const cmp = String(av).localeCompare(String(bv), undefined, { numeric: true })
    return dir === 'asc' ? cmp : -cmp
  })
}