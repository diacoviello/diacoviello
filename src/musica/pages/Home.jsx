import { Link } from 'react-router-dom'
import Reveal from '../components/Reveal.jsx'
import QuoteBlock from '../components/QuoteBlock.jsx'
import RichText from '../../shared/RichText.jsx'
import content from '../../content/musica/home.json'
import './Home.css'

const logo = '/images/diablo-symbol.png'

const { hero, marquee, highlights, cross } = content

// Marquee words, joined with non-breaking spaces so each stays on one line.
const nb = (str) => str.replace(/ /g, '\u00a0')
const MARQUEE = marquee.map(nb).join('\u00a0·\u00a0') + '\u00a0·\u00a0'

export default function Home() {
  return (
    <>
      <section className="home-hero">
        <div className="m-container home-hero__inner">
          <div className="home-hero__text">
            <Reveal as="p" className="m-eyebrow">{hero.eyebrow}</Reveal>
            <QuoteBlock as="h1" quote={hero.quote} author={hero.quoteAuthor} />
            <Reveal as="p" className="home-hero__lead" from="up" delay={0.16}>
              <RichText text={hero.lead} />
            </Reveal>
            <Reveal className="home-hero__cta" from="up" delay={0.24}>
              <Link to="/lamusica/experience" className="m-btn m-btn--primary">
                {hero.primaryButton}
              </Link>
              <Link to="/lamusica/about" className="m-btn m-btn--ghost">
                {hero.secondaryButton}
              </Link>
            </Reveal>
          </div>

          <Reveal className="home-hero__art" from="zoom" delay={0.1}>
            <span className="home-hero__halo" />
            <img src={logo} alt="Diablo En Música emblem" className="home-hero__logo" />
          </Reveal>
        </div>

        <div className="home-hero__marquee" aria-hidden="true">
          <div className="home-hero__marquee-track">
            {Array.from({ length: 2 }).map((_, i) => (
              <span key={i}>{MARQUEE}</span>
            ))}
          </div>
        </div>
      </section>

      <section className="m-section">
        <div className="m-container">
          <Reveal as="p" className="m-sec-kicker">{highlights.kicker}</Reveal>
          <Reveal as="h2" className="m-sec-title" delay={0.05}>
            {highlights.title}
          </Reveal>
          <div className="m-divider" />
          <div className="m-grid m-grid--3">
            {highlights.cards.map((h, i) => (
              <Reveal key={h.title} className="m-card" from="up" delay={i * 0.08}>
                <div className="m-card__icon">{h.icon}</div>
                <h3>{h.title}</h3>
                <p><RichText text={h.body} /></p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="m-section m-section--tight">
        <div className="m-container">
          <Reveal className="home-cta">
            <div>
              <h2 className="m-sec-title">{cross.title}</h2>
              <p className="m-lead" style={{ margin: '0.6rem 0 0' }}>
                <RichText text={cross.body} />
              </p>
            </div>
            <Link to="/techne" className="m-btn m-btn--ghost home-cta__btn">
              {cross.button}
            </Link>
          </Reveal>
        </div>
      </section>
    </>
  )
}
