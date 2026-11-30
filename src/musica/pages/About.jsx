import Reveal from '../components/Reveal.jsx'
import QuoteBlock from '../components/QuoteBlock.jsx'
import RichText from '../../shared/RichText.jsx'
import content from '../../content/musica/about.json'
import './About.css'

const logo = '/images/diablo-symbol.png'

export default function About() {
  return (
    <>
      <header className="m-pagehead">
        <Reveal as="p" className="m-eyebrow">{content.header.eyebrow}</Reveal>
        <QuoteBlock as="h1" quote={content.header.quote} author={content.header.quoteAuthor} />
        <Reveal as="p" className="m-lead" delay={0.1}>
          <RichText text={content.header.lead} />
        </Reveal>
      </header>

      <section className="m-section" style={{ paddingTop: 0 }}>
        <div className="m-container">
          <div className="m-grid about-grid">
            <Reveal from="left" className="about-portrait">
              {/* Drop a photo at public/images/SKP_2301.jpg to replace this frame */}
              <div className="about-portrait__frame">
                <img src={logo} alt="" className="about-portrait__art" />
                <span className="about-portrait__tag">{content.portraitTag}</span>
              </div>
            </Reveal>

            <Reveal from="right" className="m-prose" delay={0.08}>
              {content.paragraphs.map((p, i) => (
                <p key={i}>
                  <RichText text={p} />
                </p>
              ))}

              <div className="about-tags">
                <div>
                  <h4 className="about-tags__label">{content.instrumentsLabel}</h4>
                  <div className="m-pills">
                    {content.instruments.map((i) => (
                      <span className="m-pill" key={i}>{i}</span>
                    ))}
                  </div>
                </div>
                <div>
                  <h4 className="about-tags__label">{content.skillsLabel}</h4>
                  <div className="m-pills">
                    {content.skills.map((s) => (
                      <span className="m-pill m-pill--cyan" key={s}>{s}</span>
                    ))}
                  </div>
                </div>
              </div>
            </Reveal>
          </div>

          <Reveal className="m-stats">
            {content.stats.map((s) => (
              <div className="m-stat" key={s.label}>
                <strong>{s.value}</strong>
                <span>{s.label}</span>
              </div>
            ))}
          </Reveal>
        </div>
      </section>
    </>
  )
}
