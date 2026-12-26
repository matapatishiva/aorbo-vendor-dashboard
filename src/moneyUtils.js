
export function parseMoneyToPaise(value) {
  if (value === null || value === undefined || value === '') {
    return 0
  }

  const cleaned = String(value).replace(/[₹,\s]/g, '')

  if (!/^-?\d+(\.\d{1,2})?$/.test(cleaned)) {
    return 0
  }

  return Math.round(Number(cleaned) * 100)
}

export function formatINR(paise) {
  return (paise / 100).toLocaleString('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })
}

export function getIndiaWeekStart(dateValue) {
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

  indiaDate.setUTCDate(indiaDate.getUTCDate() - daysFromMonday)

  return indiaDate.toISOString().slice(0, 10)
}

export function groupByIndiaWeek(transactions) {
  const groups = {}

  if (!Array.isArray(transactions)) {
    return groups
  }

  transactions.forEach((transaction) => {
    const weekStart = getIndiaWeekStart(transaction.date)

    if (!weekStart) return

    if (!groups[weekStart]) {
      groups[weekStart] = []
    }

    groups[weekStart].push(transaction)
  })

  return groups
}

export function calculatePayout(grossAmount, commissionRate, tdsRate) {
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

  const commission = Math.round(gross * commissionPercent / 100)
  const tds = Math.round(gross * tdsPercent / 100)
  const netPayable = gross - commission - tds

  return {
    gross: formatINR(gross),
    commission: formatINR(commission),
    tds: formatINR(tds),
    netPayable: formatINR(netPayable),
  }
}
