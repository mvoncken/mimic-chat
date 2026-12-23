import OBR from '@owlbear-rodeo/sdk'
import { API_CHANNEL } from '../channels.js'

// Dice+ broadcasts every roll result to ALL (rolls from its website or Obsidian arrive
// through its relay as LOCAL), so every client already has every roll: each client reposts
// it to its own log (LOCAL).
const RESULT_CHANNEL = 'dice-plus/roll-result'

// Roll targets: everyone, self (roller only), dm and gm_only (GM + roller).
// gmOnly makes mimic-chat show it to the GM only; the roller's own client leaves it off.
// Known issue: per the Dice+ docs gm_only is the GM only, also for the roller, so a player
// now sees their own gm_only roll. Left as is for now (simpler).
const HIDDEN_TARGETS = ['dm', 'gm_only']

/**
 * Renders the Dice+ result.rollSummary as one chat line, to keep it simple:
 *
 *   `3d11+9`         [11, 9, 5] 25 + 9   ➜ **34**
 *   └diceNotation┘   └──rollSummary──┘   └total─┘
 *
 * - Notation: `result.diceNotation`.
 * - Summary: `result.rollSummary`, with group subtotals, the modifier and Dice+'s own
 *   notes ("(instant)", "8*" for a success in a pool).
 * - Total: the summary ends with "= <totalValue>"; that becomes "➜ **<totalValue>**".
 *   If it does not (several rolls at once, "1d12, 2d6", end with the last roll's total;
 *   a note such as "(instant)"), " ➜ **<totalValue>**" is added after the summary.
 *   A single group without modifier drops its subtotal, which is the total again:
 *   "[19, 19, 11] 49 = 49" → "[19, 19, 11] ➜ **49**".
 *
 * Using rollSummary keeps this simple, but we lose:
 * - Dropped dice disappear. `5d20kh3` shows `[19, 19, 11]` instead of
 *   `[19, 19, 11, ~~5~~, ~~4~~]`, and `4d6dl1` only shows the 3 kept dice.
 * - No crit bold. 
 */
export function formatResult(result) {
  if (!result) return null
  const text = (v) => typeof v === 'string' && v ? v : '?'
  const summary = text(result.rollSummary)
  // "[11, 9, 5] 25 + 9 = 34" → before, total
  const [, before, total] = summary.match(/^(.*) = (\S+)$/) ?? []
  // A single group repeats the total as its subtotal: "[6] 6 = 6" → "[6] ➜ **6**"
  const dice = before?.match(/^(\[[^\]]*\]) (\S+)$/)
  const shown = dice && dice[2] === total ? dice[1] : before
  const line = total === String(result.totalValue)
    ? `${shown} ➜ **${total}**`
    : `${summary} ➜ **${text(String(result.totalValue ?? ''))}**`
  return `\`${text(result.diceNotation)}\`&nbsp; ${line}`
}

// The chat message for this client, or null if it should not post.
export async function processResult(data) {
  if (!data) return null
  const mine = data.playerId === await OBR.player.getId()
  if (data.rollTarget === 'self' && !mine) return null
  const md = formatResult(data.result)
  if (!md) return null
  return {
    title: data.rollAs || data.playerName,
    playerId: data.playerId ?? null, // reposted LOCAL: without it the dot gets the viewer's color
    md,
    gmOnly: HIDDEN_TARGETS.includes(data.rollTarget) && !mine,
  }
}

export async function subscribe() {
  await new Promise(resolve => OBR.onReady(resolve))

  const origin = 'bridge::com.missing-link-dev.dice-plus'

  return OBR.broadcast.onMessage(RESULT_CHANNEL, async ({ data }) => {
    const msg = await processResult(data)
    if (!msg) return
    OBR.broadcast.sendMessage(API_CHANNEL, { origin, ...msg }, { destination: 'LOCAL' })
  })
}
