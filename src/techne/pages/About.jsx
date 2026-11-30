import Reveal from '../../musica/components/Reveal.jsx'
import RichText from '../../shared/RichText.jsx'
import content from '../../content/techne/about.json'
import './About.css'

const { header } = content

export default function About() {
  return (
    <>
      <header className="m-pagehead">
        <Reveal as="p" className="m-eyebrow">{header.eyebrow}</Reveal>
        <Reveal as="h1" delay={0.05}>{header.title}</Reveal>
        <div className="m-divider" />
        <Reveal as="p" className="m-lead" delay={0.1}>
          <RichText text={header.lead} />
        </Reveal>
      </header>

      <section className="m-section" style={{ paddingTop: 0 }}>
        <div className="m-container">
          <div className="m-grid tabout-grid">
            <Reveal from="left" className="tabout-portrait">
              <div className="tabout-portrait__frame">
                <img src={content.image} alt={content.imageAlt} />
              </div>
            </Reveal>

            <Reveal from="right" className="m-prose" delay={0.08}>
              {content.paragraphs.map((p, i) => (
                <p key={i}>
                  <RichText text={p} />
                </p>
              ))}

              <h4 className="tabout-skills-label">{content.skillsLabel}</h4>
              <div className="m-pills">
                {content.skills.map((s, i) => (
                  <span className={`m-pill ${i % 2 ? 'm-pill--cyan' : ''}`} key={s}>
                    {s}
                  </span>
                ))}
              </div>
            </Reveal>
          </div>
        </div>
      </section>
    </>
  )
}
