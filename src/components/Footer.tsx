import { roster } from '../data'
import { formatDate } from '../utils/time'

const SITE = 'https://www.jasminaziz.co.uk'

function Elsewhere({ href, children }: { href: string; children: string }) {
  return (
    <a href={href} target="_blank" rel="noopener">{children} <span aria-hidden="true">↗&#xFE0E;</span><span className="sr-only"> (opens in new tab)</span></a>
  )
}

// Footer (deck S11): jasminaziz.co.uk's live footer word for word, styled to
// match it, every link to the main site, plus the Agent Office note line (S19's wording).
export function Footer() {
  return (
    <footer className="site-foot">
      <div className="wrap">
        <div className="footer-grid">
          <div>
            <a href={`${SITE}/`} className="footer-wordmark">Jasmin Aziz</a>
            <span className="footer-tagline">Strategic comms, AI built in.</span>
            <a href="mailto:hello@jasminaziz.co.uk" className="footer-contact">hello@jasminaziz.co.uk</a>
          </div>
          <div>
            <span className="footer-col-label">Navigation</span>
            <ul className="footer-nav-list">
              <li><a href={`${SITE}/`}>Home</a></li>
              <li><a href={`${SITE}/services`}>Services</a></li>
              <li><a href={`${SITE}/ai`}>AI</a></li>
              <li><a href={`${SITE}/about`}>About</a></li>
              <li><a href={`${SITE}/contact`}>Contact</a></li>
            </ul>
          </div>
          <div>
            <span className="footer-col-label">Elsewhere</span>
            <ul className="footer-nav-list">
              <li><Elsewhere href="https://theeditai.co.uk/">The Edit AI</Elsewhere></li>
              <li><Elsewhere href="https://jasminaziz.substack.com">Substack</Elsewhere></li>
              <li><Elsewhere href="https://www.linkedin.com/in/jasmin-r-aziz/">LinkedIn</Elsewhere></li>
            </ul>
          </div>
        </div>
        <p className="footer-note">
          Team list checked on {formatDate(roster.generatedAt)}. In this copy, which desks are ringed is sample data.
        </p>
        <div className="footer-bottom">
          <span className="footer-meta">© 2026 Jasmin Aziz</span>
          <div className="footer-legal">
            <a href={`${SITE}/legal#privacy`} className="footer-legal-link">Privacy</a>
            <a href={`${SITE}/legal#cookies`} className="footer-legal-link">Cookies</a>
            <a href={`${SITE}/legal#terms`} className="footer-legal-link">Terms</a>
          </div>
        </div>
      </div>
    </footer>
  )
}
