
export function maskPAN(pan) {
  if (!pan) return 'Not provided'

  const value = String(pan).trim()

  if (value.length <= 4) return '****'

  // Preserve an already masked PAN.
  if (value.includes('*')) return value

  return `${value.slice(0, 2)}******${value.slice(-2)}`
}

export function maskAadhaar(aadhaar) {
  if (!aadhaar) return 'Not provided'

  const value = String(aadhaar).trim()

  // Preserve an already masked Aadhaar.
  if (/^[Xx*]{4}\s?[Xx*]{4}\s?\d{4}$/.test(value)) {
    return `XXXX XXXX ${value.slice(-4)}`
  }

  const digits = value.replace(/\D/g, '')

  if (digits.length !== 12) return 'Invalid Aadhaar'

  return `XXXX XXXX ${digits.slice(-4)}`
}

export function maskBankAccount(account) {
  if (!account) return 'Not provided'

  const value = String(account).replace(/\s/g, '')

  if (value.length <= 4) return '****'

  // Preserve an already masked account.
  if (value.includes('*')) return value

  return `${'*'.repeat(value.length - 4)}${value.slice(-4)}`
}
