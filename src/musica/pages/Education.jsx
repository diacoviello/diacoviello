import Reveal from '../components/Reveal.jsx'
import QuoteBlock from '../components/QuoteBlock.jsx'
import RichText from '../../shared/RichText.jsx'
import content from '../../content/musica/education.json'

const { header, degrees, certifications } = content

export default function Education() {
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
          <Reveal as="p" className="m-sec-kicker">{degrees.kicker}</Reveal>
          <Reveal as="h2" className="m-sec-title" delay={0.05}>{degrees.title}</Reveal>
          <div className="m-divider" />

          <div className="m-timeline">
            {degrees.items.map((item, i) => (
              <Reveal key={item.title} className="m-tl-item" from="left" delay={i * 0.08}>
                <span className="m-tl-date">{item.date}</span>
                <h3>{item.title}</h3>
                <p className="m-tl-org">{item.org}</p>
                <p><RichText text={item.body} /></p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="m-section" style={{ paddingTop: 0 }}>
        <div className="m-container">
          <Reveal as="p" className="m-sec-kicker">{certifications.kicker}</Reveal>
          <Reveal as="h2" className="m-sec-title" delay={0.05}>
            {certifications.title}
          </Reveal>
          <div className="m-divider" />
          <div className="m-grid m-grid--3">
            {certifications.items.map((c, i) => (
              <Reveal key={c.title} className="m-card" from="up" delay={i * 0.08}>
                <div className="m-card__icon">{c.icon}</div>
                <h3>{c.title}</h3>
                <p><RichText text={c.body} /></p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>
    </>
  )
}
