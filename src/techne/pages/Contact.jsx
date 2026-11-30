import Reveal from '../../musica/components/Reveal.jsx'
import ContactForm from '../../shared/contact/ContactForm.jsx'
import SocialIcons from '../components/SocialIcons.jsx'
import RichText from '../../shared/RichText.jsx'
import profile from '../../content/techne/profile.json'
import content from '../../content/techne/contact.json'

const { header, aside, topics } = content

export default function Contact() {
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
        <div className="m-container contact-layout">
          <Reveal className="contact-aside" from="left">
            <h2>{aside.title}</h2>
            <p>
              <RichText text={aside.body} />
            </p>
            <SocialIcons items={profile.social} />
          </Reveal>

          <Reveal from="up" delay={0.08}>
            <ContactForm site="techne" topics={topics} />
          </Reveal>
        </div>
      </section>
    </>
  )
}
