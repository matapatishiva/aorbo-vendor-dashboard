import { describe, it, expect } from 'vitest'
import {
  maskPAN,
  maskAadhaar,
  maskBankAccount,
} from './securityUtils'

describe('Security masking tests', () => {
  it('masks PAN number', () => {
    expect(maskPAN('ABCDE1234F')).toBe('AB******4F')
  })

  it('masks Aadhaar number', () => {
    expect(maskAadhaar('123456789012')).toBe('XXXX XXXX 9012')
  })

  it('masks bank account number', () => {
    expect(maskBankAccount('123456789012')).toBe('********9012')
  })
})