import logo from '../assets/the-office_mark-with-name_cream.svg'
import logoNoLine from '../assets/the-office_mark-with-name-no-line_cream.svg'

// The header (S26a, S26b, S28a; build-plan.md v20): a forest band. The logo is
// the H1, the signed file as it is, read as "The Office, by Jasmin Aziz"; the
// AI set-up link sits on the left under it as a button (this copy has no link to its own GitHub page); on the right the
// large line and the line under it, both from the copy pass. The document
// order is logo, the two lines, the links, so a screen reader meets the words
// before the links; at 761px and wider the grid puts the links under the logo.
// On a screen narrower than 324px the logo would fall under the 284px at which
// its small line stays readable (the logo notes), so the version without it is
// used there; the heading still says "by Jasmin Aziz".
export function Header() {
  return (
    <header className="site-head">
      <div className="wrap header-grid">
        <h1 className="logo">
          <picture>
            <source media="(max-width: 323px)" srcSet={logoNoLine} />
            <img src={logo} width={696} height={129} alt="The Office, by Jasmin Aziz" />
          </picture>
        </h1>
        <div className="header-copy">
          <p className="lead">I've built a team of AI agents to help with my own work. Each one has a desk and one job.</p>
          <p className="purpose">Some of them check my work before it goes out. They're marked Gate, and I hold the work back until they pass it.</p>
        </div>
        <p className="ways">
          <a className="way-main" href="https://www.jasminaziz.co.uk/ai">See how AI set-up works</a>
        </p>
      </div>
    </header>
  )
}
