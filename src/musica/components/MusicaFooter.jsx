import { Link } from 'react-router-dom'
import site from '../../content/musica/site.json'

export default function MusicaFooter() {
  const year = new Date().getFullYear()
  return (
    <footer className="mfooter">
      <div className="mfooter__inner">
        <div className="mfooter__brand">
          <span className="mfooter__mark">𝄞</span>
          <div>
            <strong>{site.footerName}</strong>
            <p>{site.footerTagline}</p>
          </div>
        </div>

        <nav className="mfooter__nav" aria-label="Footer">
          <Link to="/lamusica/about">About</Link>
          <Link to="/lamusica/education">Education</Link>
          <Link to="/lamusica/experience">Experience</Link>
          <Link to="/lamusica/resources">Resources</Link>
          <Link to="/lamusica/contact">Contact</Link>
          <Link to="/techne">Techné</Link>
        </nav>

        <div className="mfooter__contact">
          <Link to="/" className="mfooter__home">
            ← Back to landing
          </Link>
        </div>
      </div>
      <p className="mfooter__legal">
        © {year} David Iacoviello. All rights reserved.
      </p>
    </footer>
  )
}
