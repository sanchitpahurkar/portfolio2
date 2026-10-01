import React from 'react'
import { isSafeUrl } from '@/lib/cms/validation'

// Minimal, XSS-safe markdown for CMS text: paragraphs, **bold**, *italic*, [links](url).
// Renders React nodes only (no dangerouslySetInnerHTML).
const INLINE = /(\*\*[^*]+\*\*|\*[^*]+\*|\[[^\]]+\]\([^)\s]+\))/g

function renderInline(text, keyPrefix) {
  return text.split(INLINE).filter(Boolean).map((part, i) => {
    const key = `${keyPrefix}-${i}`
    if (part.startsWith('**') && part.endsWith('**') && part.length > 4) return <strong key={key}>{part.slice(2, -2)}</strong>
    if (part.startsWith('*') && part.endsWith('*') && part.length > 2) return <em key={key}>{part.slice(1, -1)}</em>
    const link = part.match(/^\[([^\]]+)\]\(([^)\s]+)\)$/)
    if (link) {
      return isSafeUrl(link[2])
        ? <a key={key} href={link[2]} target='_blank' rel='noopener noreferrer' className='underline'>{link[1]}</a>
        : link[1]
    }
    return part
  })
}

const Markdown = ({ text = '', paragraphClassName = '' }) => {
  const paragraphs = text.split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean)
  return paragraphs.map((p, i) => (
    <p key={i} className={`${paragraphClassName} ${i > 0 ? 'mt-4' : ''}`}>{renderInline(p, String(i))}</p>
  ))
}

export default Markdown
