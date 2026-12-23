
export function maskPAN(pan) {
  if (!pan) return 'Not provided'

  const value = String(pan)

  if (value.length < 4) return '****'

  return `${value.slice(0, 2)}******${value.slice(-2)}`
}

export function maskAadhaar(aadhaar) {
  if (!aadhaar) return 'Not provided'

  const digits = String(aadhaar).replace(/\D/g, '')

  if (digits.length !== 12) return 'Invalid Aadhaar'

  return `XXXX XXXX ${digits.slice(-4)}`
}

export function maskBankAccount(account) {
  if (!account) return 'Not provided'

  const value = String(account).replace(/\s/g, '')

  if (value.length < 4) return '****'

  return `${'*'.repeat(value.length - 4)}${value.slice(-4)}`
}
