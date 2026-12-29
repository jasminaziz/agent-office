import mark from '../assets/jasmin-aziz_mark-with-name-no-line_cream.svg'
import { roster } from '../data'
import { formatDate } from '../utils/time'

const SITE = 'https://www.jasminaziz.co.uk'

function Elsewhere({ href, children }: { href: string; children: string }) {
  return (
    <a href={href} target="_blank" rel="noopener">{children} <span aria-hidden="true">↗&#xFE0E;</span><span className="sr-only"> (opens in new tab)</span></a>
  )
}

// The shared footer (BRAND-ARCHITECTURE.md section 5, signed 26 December 2026),
// the same on jasminaziz.co.uk, The Playground, The Kit and The Office: a small
// line naming the site above her mark with her name (36px high, a link home),
// "Strategic marketing consultant", the email, "Work with me" and "More from
// me", the year and the legal links. The Office leaves itself out of "More from
// me" (copy pass, 29 December 2026), and its two headings are lime here (S26e).
// The line that belongs to this site alone, "Team list checked on", sits in the
// footer above the year. In this copy the desks light up from sample data, so
// the real page's second sentence ("A desk lights up only when that agent is
// really running.") is not true here and is left out.
export function Footer() {
  return (
    <footer className="site-foot">
      <div className="wrap">
        <div className="footer-grid">
          <div>
            <span className="made">The Office is made by</span>
            <a href={`${SITE}/`} className="footer-mark"><img src={mark} width={280} height={36} alt="Jasmin Aziz" /></a>
            <span className="footer-tagline">Strategic marketing consultant</span>
            <a href="mailto:hello@jasminaziz.co.uk" className="footer-contact">hello@jasminaziz.co.uk</a>
          </div>
          <div>
            <h2 className="fh">Work with me</h2>
            <ul className="footer-nav-list">
              <li><a href={`${SITE}/services`}>Services</a></li>
              <li><a href={`${SITE}/ai`}>AI</a></li>
              <li><a href={`${SITE}/about`}>About</a></li>
              <li><a href={`${SITE}/contact`}>Contact</a></li>
            </ul>
          </div>
          <div>
            <h2 className="fh">More from me</h2>
            <ul className="footer-nav-list">
              <li><Elsewhere href="https://theeditai.co.uk/">The Edit</Elsewhere></li>
              <li><Elsewhere href="https://jasminaziz.substack.com">Substack</Elsewhere></li>
              <li><Elsewhere href="https://www.linkedin.com/in/jasmin-r-aziz/">LinkedIn</Elsewhere></li>
            </ul>
          </div>
        </div>
        <p className="footer-note">Team list checked on {formatDate(roster.generatedAt)}.</p>
        <div className="footer-bottom">
          <span className="footer-meta">© {new Date().getFullYear()} Jasmin Aziz</span>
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
