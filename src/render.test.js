// @vitest-environment jsdom
import { describe, it, expect } from 'vitest'
import { renderMd, sanitize } from './render.js'

describe('renderMd', () => {
  it.each([
    ['event handler', '<img src=x onerror="alert(1)">', /onerror/],
    ['svg onload', '<svg onload="alert(1)"></svg>', /onload/],
    ['script', '<script>alert(1)</script>hi', /<script/],
    ['iframe', '<iframe src="https://x.y"></iframe>', /<iframe/],
    ['javascript: Markdown link', '[x](javascript:alert(1))', /javascript:/],
    ['javascript: HTML link', '<a href="javascript:alert(1)">x</a>', /javascript:/],
  ])('strips %s', (_, md, bad) => {
    expect(renderMd(md)).not.toMatch(bad)
    expect(sanitize(md)).not.toMatch(/onerror|onload|<script|<iframe/)
  })

  it('keeps Markdown formatting, line breaks and images', () => {
    expect(renderMd('**b** *i* `c`\nx')).toBe('<strong>b</strong> <em>i</em> <code>c</code><br>x')
    expect(renderMd('![a](https://x.y/i.png)')).toBe('<img src="https://x.y/i.png" alt="a">')
  })

  it('keeps links that open in a new tab', () => {
    const a = renderMd('<a href="/help" target="_blank" rel="noopener noreferrer">Help</a>')
    expect(a).toContain('target="_blank"')
    expect(a).toContain('rel="noopener noreferrer"')
  })

  it('keeps the inline svg icon of the intro', () => {
    expect(renderMd('icon <svg viewBox="0 0 9 9" style="display:inline"><rect width="5" height="5"/></svg>'))
      .toMatch(/<svg.*viewBox.*style.*<rect/)
  })
})
