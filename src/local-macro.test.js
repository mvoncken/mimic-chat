import { describe, it, expect } from 'vitest'
import { processDice } from './local-macro.js'

describe('processDice', () => {
  it('formats a roll with expression, rolls and bold total (a d1 always crits)', () => {
    expect(processDice('[1d1+2]')).toBe('`1d1+2`&nbsp; [**1** + 2] ➜ **3**')
  })

  it('discord mode keeps the expression and shows the parser output as-is', () => {
    expect(processDice('[1d1+2]', { discord: true })).toBe('`1d1+2`&nbsp; (**1** = 1) + 2 = 3')
  })

  it('leaves text that is not dice unchanged', () => {
    expect(processDice('[not dice at all]')).toBe('[not dice at all]')
    expect(processDice('[not dice at all]', { discord: true })).toBe('[not dice at all]')
  })

  it('rolls uppercase dice', () => {
    expect(processDice('[1D1+2]')).toBe('`1D1+2`&nbsp; [**1** + 2] ➜ **3**')
    expect(processDice('[D1]')).toBe('`D1`&nbsp; [**1**] ➜ **1**')
    expect(processDice('[2D1KH1]')).toMatch(/➜ \*\*1\*\*$/)
    expect(processDice('[1DF]')).toMatch(/➜ \*\*-?[01]\*\*$/)
  })
})
