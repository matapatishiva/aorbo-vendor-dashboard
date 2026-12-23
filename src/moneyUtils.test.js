import { describe, it, expect } from 'vitest'
import {
  parseMoneyToPaise,
  formatINR,
  calculatePayout,
} from './moneyUtils'

describe('Money calculations', () => {
  it('converts rupees into paise', () => {
    expect(parseMoneyToPaise('₹1,000.50')).toBe(100050)
  })

  it('calculates commission, TDS and net payable', () => {
    const result = calculatePayout(1000, 10, 1)

    expect(result.gross).toBe(formatINR(100000))
    expect(result.commission).toBe(formatINR(10000))
    expect(result.tds).toBe(formatINR(1000))
    expect(result.netPayable).toBe(formatINR(89000))
  })
})