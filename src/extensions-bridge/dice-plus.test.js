import { describe, it, expect, vi } from 'vitest'

// processResult asks OBR for this client's player id: `as(id, data)` runs it as that player
let me
vi.mock('@owlbear-rodeo/sdk', () => ({ default: { player: { getId: async () => me } } }))
vi.mock('../channels.js', () => ({ API_CHANNEL: 'test-channel' }))

import { formatResult, processResult } from './dice-plus.js'
import rolls from './dice-plus.fixtures.json'

// Trimmed from a live dice-plus/roll-result (Dice+ 4.38.1)
const live = {
  rollId: 'roll_1797588435356_0axpp2f',
  playerId: '4b358e84-aecd-4a0e-a551-22be03ee341c',
  playerName: 'GM Sparks✨',
  rollTarget: 'everyone',
  source: 'dice-plus',
  result: { diceNotation: '1d20', totalValue: 6, rollSummary: '[6] 6 = 6' },
}

describe('formatResult', () => {
  it('summary as is, its final "= total" as ➜ **total**', () => {
    expect(formatResult(live.result)).toBe('`1d20`&nbsp; [6] ➜ **6**')
  })

  it('missing or broken parts are ?', () => {
    expect(formatResult({ diceNotation: '1d20' })).toBe('`1d20`&nbsp; ? ➜ **?**')
    expect(formatResult({ rollSummary: '[6] 6 = 6' })).toBe('`?`&nbsp; [6] 6 = 6 ➜ **?**')
    expect(formatResult({ diceNotation: 7, rollSummary: '' })).toBe('`?`&nbsp; ? ➜ **?**')
    expect(formatResult('1d20')).toBe('`?`&nbsp; ? ➜ **?**')
  })

  it('no result: no line', () => {
    expect(formatResult(undefined)).toBe(null)
  })
})

// Clients receiving the live roll: the roller's own, and anyone else's (GM or player:
// gmOnly hiding is mimic-chat's job, not the bridge's)
const roller = live.playerId
const other = 'other-id'
const as = (id, data) => { me = id; return processResult(data) }

describe('processResult', () => {
  const target = (rollTarget) => ({ ...live, rollTarget })

  it('everyone: public, titled with the player name', async () => {
    expect(await as(other, live)).toEqual({ title: 'GM Sparks✨', playerId: roller, md: '`1d20`&nbsp; [6] ➜ **6**', gmOnly: false })
    expect((await as(roller, live)).gmOnly).toBe(false)
  })

  it('passes the roller on for the color dot, null when missing', async () => {
    expect((await as(other, live)).playerId).toBe(roller)
    expect((await as(other, { ...live, playerId: undefined })).playerId).toBe(null)
  })

  it('rollAs wins over the player name', async () => {
    expect((await as(other, { ...live, rollAs: 'Goblin' })).title).toBe('Goblin')
  })

  it('dm and gm_only: gmOnly for others, not for the roller', async () => {
    for (const t of ['dm', 'gm_only']) {
      expect((await as(other, target(t))).gmOnly).toBe(true)
      expect((await as(roller, target(t))).gmOnly).toBe(false)
    }
  })

  it('self: only the roller posts it', async () => {
    expect((await as(roller, target('self'))).gmOnly).toBe(false)
    expect(await as(other, target('self'))).toBe(null)
  })

  it('unknown or missing target: public', async () => {
    expect((await as(other, target('table'))).gmOnly).toBe(false)
    expect((await as(other, target(undefined))).gmOnly).toBe(false)
  })

  it('no result or no data', async () => {
    expect(await as(other, { ...live, result: undefined })).toBe(null)
    expect(await as(other, undefined)).toBe(null)
    expect(await as(other, null)).toBe(null)
  })
})

// Real roll-results captured from Dice+ 4.38.1 on 2026-12-18 (replay data stripped),
// manual rolls and a stress run through the Dice+ API
describe('live Dice+ rolls', () => {
  const byNotation = Object.fromEntries(rolls.map(r => [r.result.diceNotation, r]))
  const md = async (n) => (await as(byNotation[n].playerId, byNotation[n])).md  // as the roller: some are 'self'

  it.each([
    ['5d20kh3', '[19, 19, 11] ➜ **49**'],  // single group: no repeated subtotal                                // dropped dice are not shown
    ['3d11+9', '[11, 9, 5] 25 + 9 = 34 (simulated) ➜ **34**'],
    ['2d20kh1-1d4', '[1] 1 - [4] 4 ➜ **-3**'],
    ['2*2d6', '2 * [1, 1] 2 ➜ **4**'],
    ['(2d6, 1d12)kh1', '([6, 1] 7, [4] 4)kh1 = 7 ➜ **7**'],
    ['1d12, 2d6, 2d20kh1', '[6] 6 = 6 | [2, 1] 3 = 3 | [16] 16 = 16 ➜ **25**'],  // no match: total added
    ['3#1d20+5', '[12] 12 + 5 = 17 | [10] 10 + 5 = 15 | [14] 14 + 5 = 19 ➜ **51**'],
    ['3d6 # Fire + 2d6 # Ice', '[4, 4, 2] 10 Fire + [3, 3] 6 Ice ➜ **16**'],
    ['4dF', '[0, -1, -1, -1] ➜ **-3**'],
    ['5d10>=8', '[8*, 8*, 3, 3, 4] ➜ **2**'],                             // pool: total is the successes
  ])('%s', async (notation, summary) => {
    expect(await md(notation)).toBe(`\`${notation}\`&nbsp; ${summary}`)
  })

  it('rollAs with markdown and HTML goes into the title as is (mimic-chat shows it as text)', async () => {
    const r = rolls.find(r => r.rollAs)
    expect((await as(r.playerId, r)).title).toBe('**Boss** <img src=x>')
  })

  it('every captured roll is posted for the roller, with ➜ total', async () => {
    const added = []
    for (const r of rolls) {
      const msg = await as(r.playerId, r)
      expect(msg).toMatchObject({ title: r.rollAs || r.playerName, gmOnly: false })
      expect(msg.md).toContain(` ➜ **${r.result.totalValue}**`)
      if (msg.md.endsWith(`${r.result.rollSummary} ➜ **${r.result.totalValue}**`)) added.push(r.result.diceNotation)
    }
    expect(added).toEqual(['3d10 + 5d100 + 8d8 + 11d6', '3d11+9', '1d12, 2d6, 2d20kh1', '3#1d20+5', '40d6'])  // several rolls, or a note
  })
})
