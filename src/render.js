import { marked } from 'marked'
import DOMPurify from 'dompurify'

marked.use({ breaks: true })

// Messages come from other players and extensions: everything shown with {@html} goes through here.
export const sanitize = (html) => DOMPurify.sanitize(html ?? '', { ADD_ATTR: ['target'] })

// Markdown lets raw HTML through, so its output needs sanitizing too.
export function renderMd(text) {
  const html = sanitize(marked.parse(text))
  const single = html.match(/^<p>([\s\S]*?)<\/p>\n?$/)
  return single ? single[1] : html
}
