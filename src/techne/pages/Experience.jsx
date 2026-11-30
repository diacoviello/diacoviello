import Reveal from '../../musica/components/Reveal.jsx'
import RichText from '../../shared/RichText.jsx'
import content from '../../content/techne/experience.json'

const { header, items } = content

export default function Experience() {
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
          <div className="m-timeline">
            {items.map((x, i) => (
              <Reveal key={x.role + x.org} className="m-tl-item" from="left" delay={i * 0.08}>
                <span className="m-tl-date">{x.date}</span>
                <h3>{x.role}</h3>
                <p className="m-tl-org">
                  {x.org}
                  <span className="m-pill m-pill--cyan" style={{ marginLeft: '0.6rem' }}>
                    {x.type}
                  </span>
                </p>
                <p><RichText text={x.body} /></p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>
    </>
  )
}
