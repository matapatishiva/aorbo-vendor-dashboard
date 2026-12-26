
// Convert rupees into integer paise
export function parseMoneyToPaise(value) {
  if (value === null || value === undefined || value === '') {
    return 0
  }

  const cleaned = String(value)
    .replace(/[₹\s]/g, '')

  // Accept values such as 1000, 1,000.50 and -500
  const validFormat = /^-?(?:\d+|\d{1,3}(?:,\d{3})+)(?:\.\d{1,2})?$/

  if (!validFormat.test(cleaned)) {
    return 0
  }

  const amount = Number(cleaned.replace(/,/g, ''))

  if (!Number.isFinite(amount)) {
    return 0
  }

  const paise = Math.round(amount * 100)

  return Number.isSafeInteger(paise) ? paise : 0
}

// Format integer paise as Indian Rupees
export function formatINR(paise) {
  const amount = Number(paise)

  if (!Number.isFinite(amount)) {
    return '₹0.00'
  }

  return (amount / 100).toLocaleString('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })
}

// Get Monday of the week using India timezone
export function getIndiaWeekStart(dateValue) {
  if (!dateValue) return null

  const date = new Date(dateValue)

  if (Number.isNaN(date.getTime())) {
    return null
  }

  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Kolkata',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(date)

  const year = Number(parts.find(p => p.type === 'year').value)
  const month = Number(parts.find(p => p.type === 'month').value)
  const day = Number(parts.find(p => p.type === 'day').value)

  const indiaDate = new Date(Date.UTC(year, month - 1, day))

  const weekday = indiaDate.getUTCDay()
  const daysFromMonday = (weekday + 6) % 7

  indiaDate.setUTCDate(
    indiaDate.getUTCDate() - daysFromMonday
  )

  return indiaDate.toISOString().slice(0, 10)
}

// Group transactions into Monday–Sunday weeks
export function groupByIndiaWeek(transactions) {
  const groups = {}

  if (!Array.isArray(transactions)) {
    return groups
  }

  transactions.forEach((transaction) => {
    const weekStart = getIndiaWeekStart(transaction?.date)

    if (!weekStart) return

    if (!groups[weekStart]) {
      groups[weekStart] = []
    }

    groups[weekStart].push(transaction)
  })

  return groups
}

// Calculate commission, TDS and net payout
export function calculatePayout(
  grossAmount,
  commissionRate,
  tdsRate
) {
  const gross = parseMoneyToPaise(grossAmount)

  const commissionPercent = Number(commissionRate)
  const tdsPercent = Number(tdsRate)

  if (
    !Number.isFinite(commissionPercent) ||
    !Number.isFinite(tdsPercent) ||
    commissionPercent < 0 ||
    tdsPercent < 0 ||
    commissionPercent + tdsPercent > 100
  ) {
    throw new Error('Invalid commission or TDS rate')
  }

  const commission = Math.round(
    gross * commissionPercent / 100
  )

  const tds = Math.round(
    gross * tdsPercent / 100
  )

  const netPayable = gross - commission - tds

  return {
    gross: formatINR(gross),
    commission: formatINR(commission),
    tds: formatINR(tds),
    netPayable: formatINR(netPayable),

    // Keep exact values available for further calculations
    grossPaise: gross,
    commissionPaise: commission,
    tdsPaise: tds,
    netPayablePaise: netPayable,
  }
}
