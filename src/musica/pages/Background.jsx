import Reveal from '../components/Reveal.jsx'
import QuoteBlock from '../components/QuoteBlock.jsx'
import RichText from '../../shared/RichText.jsx'
import content from '../../content/musica/background.json'
import './Background.css'

const { header } = content

export default function Background() {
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
          <div className="bg-chapters">
            {content.chapters.map((c, i) => (
              <Reveal
                key={c.title}
                className="bg-chapter"
                from={i % 2 === 0 ? 'left' : 'right'}
                delay={0.05}
              >
                <span className="bg-chapter__year">{c.year}</span>
                <h3 className="bg-chapter__title">{c.title}</h3>
                <p><RichText text={c.body} /></p>
              </Reveal>
            ))}
          </div>

          <Reveal className="bg-quote">
            <p>
              <RichText text={content.closingQuote} />
            </p>
          </Reveal>
        </div>
      </section>
    </>
  )
}
