const DATED_API_VERSION = /^(\d{4})-(\d{2})-(\d{2})$/

function isLeapYear(year: number): boolean {
  return (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0
}

function getDaysInMonth(year: number, month: number): number {
  if (month === 2) return isLeapYear(year) ? 29 : 28
  return month === 4 || month === 6 || month === 9 || month === 11 ? 30 : 31
}

/**
 * Whether the year, month and day are a real calendar date. `Date.parse` is no judge of this:
 * it rolls `2025-02-30` forward to March 2nd, so the components are checked one by one.
 */
function isCalendarDate(year: number, month: number, day: number): boolean {
  return month >= 1 && month <= 12 && day >= 1 && day <= getDaysInMonth(year, month)
}

export function validateApiVersion(apiVersion: string): boolean {
  const parseableApiVersion = apiVersion.replace(/^v/, '').trim().toUpperCase()

  if (parseableApiVersion === 'X' || parseableApiVersion === '1') return true

  const dated = DATED_API_VERSION.exec(parseableApiVersion)
  if (!dated) return false

  const [, year, month, day] = dated
  return isCalendarDate(Number(year), Number(month), Number(day))
}
