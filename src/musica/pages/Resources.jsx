import { useState, useEffect } from 'react'
import { createPortal } from 'react-dom'
import Reveal from '../components/Reveal.jsx'
import QuoteBlock from '../components/QuoteBlock.jsx'
import RichText from '../../shared/RichText.jsx'
import content from '../../content/musica/resources.json'
import './Resources.css'

const { header, drill, performances } = content

function MediaCard({ item, accent, onPlay }) {
  const hasVideo = Boolean(item.youtube)
  const Media = hasVideo ? 'button' : 'div'
  return (
    <article className={`res-card res-card--${accent}`}>
      <Media
        type={hasVideo ? 'button' : undefined}
        className="res-card__media"
        onClick={hasVideo ? () => onPlay(item) : undefined}
        aria-label={hasVideo ? `Play video: ${item.title}` : undefined}
      >
        {hasVideo && (
          <img
            className="res-card__thumb"
            src={`https://i.ytimg.com/vi/${item.youtube}/maxresdefault.jpg`}
            onError={(e) => {
              e.currentTarget.src = `https://i.ytimg.com/vi/${item.youtube}/hqdefault.jpg`
            }}
            alt=""
            loading="lazy"
          />
        )}
        <span className="res-card__play" aria-hidden="true">▶</span>
        <span className="res-card__tag">{item.tag}</span>
      </Media>
      <div className="res-card__body">
        <h3>{item.title}</h3>
        <p className="res-card__meta">{item.meta}</p>
        <p><RichText text={item.body} /></p>
      </div>
    </article>
  )
}

function VideoModal({ item, onClose }) {
  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && onClose()
    document.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
    }
  }, [onClose])

  return createPortal(
    <div className="res-modal" role="dialog" aria-modal="true" aria-label={item.title} onClick={onClose}>
      <div className="res-modal__inner" onClick={(e) => e.stopPropagation()}>
        <button className="res-modal__close" onClick={onClose} aria-label="Close video">
          ×
        </button>
        <div className="res-modal__frame">
          <iframe
            src={`https://www.youtube-nocookie.com/embed/${item.youtube}?autoplay=1&rel=0`}
            title={item.title}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
            allowFullScreen
          />
        </div>
        <p className="res-modal__caption">
          {item.title} · {item.meta}
        </p>
      </div>
    </div>,
    document.body,
  )
}

export default function Resources() {
  const [active, setActive] = useState(null)

  return (
    <>
      <header className="m-pagehead">
        <Reveal as="p" className="m-eyebrow">{header.eyebrow}</Reveal>
        <QuoteBlock as="h1" quote={header.quote} author={header.quoteAuthor} />
        <Reveal as="p" className="m-lead" delay={0.1}>
          <RichText text={header.lead} />
        </Reveal>
      </header>

      <section className="m-section" style={{ paddingTop: 0 }}>
        <div className="m-container">
          <div className="m-subsection" id="drill-design">
            <Reveal className="m-subhead">
              <span className="m-subhead__num">01</span>
              <div>
                <h2>{drill.title}</h2>
                <p className="m-sec-kicker" style={{ marginTop: '0.4rem', color: 'var(--ink-dim)' }}>
                  <RichText text={drill.lead} />
                </p>
              </div>
            </Reveal>
            <div className="m-grid m-grid--3">
              {drill.items.map((item, i) => (
                <Reveal key={item.title} from="up" delay={i * 0.08}>
                  <MediaCard item={item} accent="gold" onPlay={setActive} />
                </Reveal>
              ))}
            </div>
          </div>

          {performances.items.length > 0 && (
            <div className="m-subsection" id="performances">
              <Reveal className="m-subhead">
                <span className="m-subhead__num">02</span>
                <div>
                  <h2>{performances.title}</h2>
                  <p className="m-sec-kicker" style={{ marginTop: '0.4rem', color: 'var(--ink-dim)' }}>
                    <RichText text={performances.lead} />
                  </p>
                </div>
              </Reveal>
              <div className="m-grid m-grid--3">
                {performances.items.map((item, i) => (
                  <Reveal key={item.title} from="up" delay={i * 0.08}>
                    <MediaCard item={item} accent="cyan" onPlay={setActive} />
                  </Reveal>
                ))}
              </div>
            </div>
          )}

          <Reveal className="res-note">
            <p>
              <RichText text={content.note} />
            </p>
          </Reveal>
        </div>
      </section>

      {active && <VideoModal item={active} onClose={() => setActive(null)} />}
    </>
  )
}
