import { DiceRoller, DiscordRollRenderer } from 'dice-roller-parser'

const roller = new DiceRoller()
const renderer = new DiscordRollRenderer()

// The parser is case-sensitive: "1D6" parses as the number 1 and "KH1" is ignored.
// Everything in its grammar also works lowercase ("df" is still Fate), so lowercase it all.
const lowercaseDice = (expr) => expr.toLowerCase()

// discord: show the parser's own (Discord-style) output, only prefixed with the expression
export function processDice(msg, { discord = false } = {}) {
  return msg.replace(/\[([^\]]+)\]/g, (match, inner) => {
    try {
      const result = roller.roll(lowercaseDice(inner.trim()))
      if (discord) return `\`${inner.trim()}\`&nbsp; ${renderer.render(result)}`
      // Collapse single-die groups: "(11 = 11) + 7" -> "11 + 7" (keeps crit/fail markers)
      const rendered = renderer.render(result).replace(/\(([*~]*-?\d+[*~]*) = -?\d+\)/g, '$1')
      const eqIdx = rendered.lastIndexOf(' = ')
      const rolls = eqIdx !== -1 ? rendered.slice(0, eqIdx) : rendered
      const total = eqIdx !== -1 ? rendered.slice(eqIdx + 3) : result.value
      return `\`${inner.trim()}\`&nbsp; [${rolls}] ➜ **${total}**`
    } catch {
      return match
    }
  })
}

const IMAGE_URL_RE = /https?:\/\/\S+\.(?:png|jpe?g|gif|webp|svg)(?:\?\S*)?(?=\s|$)/gi

export function injectImages(text) {
  return text.replace(IMAGE_URL_RE, url => `<a href="${url}" target="_blank" rel="noopener noreferrer"><img src="${url}" alt=""></a>`)
}
