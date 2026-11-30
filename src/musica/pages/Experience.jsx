import Reveal from '../components/Reveal.jsx'
import QuoteBlock from '../components/QuoteBlock.jsx'
import RichText from '../../shared/RichText.jsx'
import content from '../../content/musica/experience.json'

const { header } = content

export default function Experience() {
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
          {content.subsections.map((s) => (
            <div className="m-subsection" id={s.id} key={s.id}>
              <Reveal className="m-subhead">
                <span className="m-subhead__num">{s.num}</span>
                <div>
                  <h2>{s.title}</h2>
                  <p className="m-sec-kicker" style={{ marginTop: '0.4rem', color: 'var(--ink-dim)' }}>
                    <RichText text={s.lead} />
                  </p>
                </div>
              </Reveal>

              <div className="m-timeline">
                {s.items.map((item, i) => (
                  <Reveal
                    key={item.role}
                    className="m-tl-item"
                    from="left"
                    delay={i * 0.08}
                  >
                    <span className="m-tl-date">{item.date}</span>
                    <h3>{item.role}</h3>
                    <p className="m-tl-org">{item.org}</p>
                    <p><RichText text={item.body} /></p>
                  </Reveal>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>
    </>
  )
}
