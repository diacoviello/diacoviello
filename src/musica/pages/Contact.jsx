import Reveal from '../components/Reveal.jsx'
import QuoteBlock from '../components/QuoteBlock.jsx'
import ContactForm from '../../shared/contact/ContactForm.jsx'
import RichText from '../../shared/RichText.jsx'
import content from '../../content/musica/contact.json'

const { header, aside, topics } = content

export default function Contact() {
  return (
    <>
      <header className="m-pagehead">
        <Reveal as="p" className="m-eyebrow">{header.eyebrow}</Reveal>
        <Reveal as="h1" delay={0.05}>{header.title}</Reveal>
        <QuoteBlock quote={header.quote} author={header.quoteAuthor} />
        <Reveal as="p" className="m-lead" delay={0.1}>
          <RichText text={header.lead} />
        </Reveal>
      </header>

      <section className="m-section" style={{ paddingTop: 0 }}>
        <div className="m-container contact-layout">
          <Reveal className="contact-aside" from="left">
            <h2>{aside.title}</h2>
            <p>
              <RichText text={aside.body} />
            </p>
            <div className="m-pills">
              {/* The last topic ("Something else") only appears in the form's dropdown. */}
              {topics.slice(0, -1).map((t) => (
                <span key={t} className="m-pill">{t}</span>
              ))}
            </div>
          </Reveal>

          <Reveal from="up" delay={0.08}>
            <ContactForm site="musica" topics={topics} />
          </Reveal>
        </div>
      </section>
    </>
  )
}
