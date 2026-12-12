import { useRef, useState } from 'react'
import Predictor from './Predictor.jsx'
import { profiles } from './segments.js'

function SiteHeader() {
  const [menuOpen, setMenuOpen] = useState(false)
  const menuButton = useRef(null)

  function closeOnEscape(event) {
    if (event.key === 'Escape' && menuOpen && menuButton.current.getClientRects().length) {
      setMenuOpen(false)
      menuButton.current.focus()
    }
  }

  return (
    <header id="top" className="site-header" onKeyDown={closeOnEscape}>
      <div className="shell header-inner">
        <a className="wordmark" href="#top" onClick={() => setMenuOpen(false)}>
          <img src="/retail-lens.png" width="36" height="36" alt="" />Retail Lens
        </a>
        <button
          ref={menuButton}
          className="menu-toggle"
          type="button"
          aria-label={menuOpen ? 'Close menu' : 'Open menu'}
          aria-expanded={menuOpen}
          aria-controls="main-navigation"
          onClick={() => setMenuOpen(open => !open)}
        >
          <span className="menu-icon" aria-hidden="true"><span /><span /><span /></span>
        </button>
        <nav id="main-navigation" aria-label="Main navigation" data-open={menuOpen}>
          <a href="#predict" onClick={() => setMenuOpen(false)}>Assess a customer</a>
          <a href="#playbook" onClick={() => setMenuOpen(false)}>Campaign ideas</a>
        </nav>
      </div>
    </header>
  )
}

function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="shell">
        <div className="footer-grid">
          <div className="footer-brand">
            <a className="wordmark" href="#top">
              <img src="/retail-lens.png" width="36" height="36" alt="" />
              Retail Lens
            </a>
            <p>Customer profiles and follow-up ideas for retailers.</p>
          </div>
          <nav aria-label="Footer navigation">
            <ul className="footer-links">
              <li><a href="#why">Why Retail Lens?</a></li>
              <li><a href="#predict">Assess a customer</a></li>
              <li><a href="#playbook">Campaign ideas</a></li>
            </ul>
          </nav>
        </div>
        <div className="footer-bottom">
          <a className="footer-top" href="#top">Back to top <span aria-hidden="true">↑</span></a>
        </div>
      </div>
    </footer>
  )
}

function CampaignIdeas() {
  return (
    <section id="playbook" className="section-block" aria-labelledby="playbook-title">
      <div className="section-heading">
        <h2 id="playbook-title">Campaign ideas</h2>
        <p>Find a follow-up that fits how a customer shops.</p>
      </div>
      <div className="playbook-grid">
        {Object.values(profiles).map(profile => (
          <article key={profile.name} className="panel playbook-card" data-color={profile.color}>
            <p className="detail-label"><span className="color-dot" /> {profile.name}</p>
            <h3>{profile.nextStep}</h3>
            <p className="playbook-copy">{profile.action}</p>
          </article>
        ))}
      </div>
    </section>
  )
}

function WhyRetailLens() {
  return (
    <section id="why" className="section-block" aria-labelledby="why-title">
      <div className="section-heading">
        <h2 id="why-title">Why use Retail Lens?</h2>
      </div>
      <ul className="benefits-grid">
        <li className="benefit-card benefit-timing">
          <span className="benefit-icon" aria-hidden="true">◷</span>
          <h3>Know when to reach out</h3>
          <p>Spot customers who haven't ordered in a while and decide when to send a follow-up.</p>
        </li>
        <li className="benefit-card benefit-offer">
          <span className="benefit-icon" aria-hidden="true">↗</span>
          <h3>Choose an offer that fits</h3>
          <p>Try a win-back offer for a lapsed customer or reward a regular with early access to new products.</p>
        </li>
        <li className="benefit-card benefit-details">
          <span className="benefit-icon" aria-hidden="true">≡</span>
          <h3>Start with three numbers</h3>
          <p>Use the days since their last order, total orders, and total spend from your existing records.</p>
        </li>
      </ul>
    </section>
  )
}

export default function App() {
  return (
    <>
      <a className="skip-link" href="#main">Skip to content</a>
      <SiteHeader />
      <main id="main" tabIndex={-1}>
        <div className="shell">
          <section className="hero" aria-labelledby="page-title">
            <div className="hero-copy">
              <h1 id="page-title">Give customers a reason to come back.</h1>
              <p>Use a customer's purchase history to choose a follow-up, from a second-order offer to a win-back message.</p>
              <div className="hero-actions">
                <a className="button button-bright" href="#predict">Assess a customer <span aria-hidden="true">↓</span></a>
              </div>
            </div>
            <div className="hero-art">
              <div className="hero-orbits" aria-hidden="true">
                <span className="orbit orbit-outer" /><span className="orbit orbit-middle" /><span className="orbit orbit-inner" />
                <span className="orbit-point point-one" /><span className="orbit-point point-two" /><span className="orbit-point point-three" />
              </div>
              <div className="hero-example">
                <span>Example recommendation</span>
                <strong>Reward repeat visits</strong>
                <p>Give regular customers early access to a new collection.</p>
              </div>
            </div>
          </section>
          <WhyRetailLens />
          <Predictor />
          <CampaignIdeas />
        </div>
      </main>
      <SiteFooter />
    </>
  )
}
