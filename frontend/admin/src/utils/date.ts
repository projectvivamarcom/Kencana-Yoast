/**
 * Admin Date formatting utility
 */
export function formatAdminDate(date: string | Date = new Date()): string {
  const dObj = typeof date === 'string' ? new Date(date) : date
  // Fallback if invalid date
  if (isNaN(dObj.getTime())) {
    return String(date)
  }

  const y = dObj.getFullYear()
  const m = String(dObj.getMonth() + 1).padStart(2, '0')
  const d = String(dObj.getDate()).padStart(2, '0')
  const hours24 = dObj.getHours()
  const hours = String(hours24).padStart(2, '0')
  const minutes = String(dObj.getMinutes()).padStart(2, '0')
  const ampm = hours24 >= 12 ? 'pm' : 'am'

  return `${y}/${m}/${d} at ${hours}:${minutes} ${ampm}`
}

