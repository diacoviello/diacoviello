import { Fragment } from 'react'
import { Link } from 'react-router-dom'

const TOKEN = /(\*\*[^*]+\*\*|\*[^*]+\*|\[[^\]]+\]\([^)\s]+\))/g
const LINK = /^\[([^\]]+)\]\(([^)\s]+)\)$/

/**
 * Minimal inline markdown for content strings in src/content/:
 *   **bold**, *italic*, and [link text](url).
 * Links starting with "/" stay inside the site (router Link); anything
 * else opens in a new tab.
 */
export default function RichText({ text }) {
  const parts = String(text ?? '').split(TOKEN).filter(Boolean)
  return parts.map((p, i) => {
    if (p.startsWith('**') && p.endsWith('**')) {
      return <strong key={i}>{p.slice(2, -2)}</strong>
    }
    if (p.startsWith('*') && p.endsWith('*')) {
      return <em key={i}>{p.slice(1, -1)}</em>
    }
    const link = p.match(LINK)
    if (link) {
      const [, label, href] = link
      return href.startsWith('/') ? (
        <Link key={i} to={href}>{label}</Link>
      ) : (
        <a key={i} href={href} target="_blank" rel="noreferrer noopener">{label}</a>
      )
    }
    return <Fragment key={i}>{p}</Fragment>
  })
}
