import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { solutionsIntro, solutionStages, industries, whyIntro, whyItems, footer, contact, customerLogos, partnerLogos } from '../data/content'

const YEAR = new Date().getFullYear()

const Arrow = ({ size = 14 }) => (
  <svg width={size} height={size} viewBox="0 0 14 14" aria-hidden="true"><path d="M2 7h10M8 3l4 4-4 4" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" /></svg>
)

const Icon = ({ d, size = 26 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><path d={d} /></svg>
)

// Infinite right-to-left logo strip. The rail holds two identical halves and slides by one half per loop.
// `repeat` copies the set inside each half so a short list still fills the width; copies are hidden from screen readers.
// Heading and track both sit in the page container, so the strip starts and ends at the content edges.
function LogoStrip({ title, subtitle, logos, repeat = 1, duration, className = '' }) {
  const half = Array.from({ length: repeat }, () => logos).flat()
  return (
    <section className={`trusted ${className}`} aria-label={title}>
      <div className="container">
      <div className="trusted__intro">
        <h2 className="trusted__head">{title}</h2>
        {subtitle && <p className="trusted__sub">{subtitle}</p>}
      </div>
      <div className="trusted__track">
        <ul className="trusted__rail" style={duration ? { animationDuration: duration } : undefined}>
          {[...half, ...half].map((c, n) => {
            const copy = n >= logos.length
            return (
              <li key={`${c.name}-${n}`} aria-hidden={copy || undefined}>
                <img src={c.img} alt={copy ? '' : c.name} loading="lazy" style={c.h ? { '--h': `${c.h}px` } : undefined} />
              </li>
            )
          })}
        </ul>
      </div>
      </div>
    </section>
  )
}

export function TrustedBy() {
  return (
    <LogoStrip
      title="Trusted Where Reliability Matters The Most"
      subtitle="Serving leading cities, police and fire departments, public transportation agencies, schools and government organizations"
      logos={customerLogos}
    />
  )
}

// Seven logos: repeated twice per half so the strip stays full; a shorter loop keeps the same speed as the customer strip.
export function Partners() {
  return <LogoStrip title="Our Technology Partners" logos={partnerLogos} repeat={2} duration="34s" className="trusted--partners" />
}

// Lifecycle stages as hexagons on a circle, clockwise from the top. Positions (--x/--y) are percentages of
// the circle's box (radius 37.5%), so the ring scales with the section; small screens switch to a 2-column grid.
const RADIUS = 37.5
const stagePosition = (i, n) => {
  const a = (-90 + (360 / n) * i) * (Math.PI / 180)
  return { '--x': `${(50 + RADIUS * Math.cos(a)).toFixed(3)}%`, '--y': `${(50 + RADIUS * Math.sin(a)).toFixed(3)}%` }
}

// The stages auto-rotate clockwise while the ring is on screen: each one highlights in turn and shows its
// one-liner in the ring's centre. Hovering or focusing a hexagon pauses on it; leaving resumes from there.
// No rotation for reduced-motion users or on phones (2-column grid, no centre; each hexagon shows its own line).
const STAGE_MS = 2600
export function Services() {
  const [active, setActive] = useState(null)
  const [paused, setPaused] = useState(false)
  const [inView, setInView] = useState(false)
  const ringRef = useRef(null)
  const stage = active === null ? null : solutionStages[active]

  useEffect(() => {
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting), { threshold: 0.35 })
    io.observe(ringRef.current)
    return () => io.disconnect()
  }, [])

  useEffect(() => {
    if (paused || !inView) return
    if (window.matchMedia('(prefers-reduced-motion: reduce), (max-width: 600px)').matches) return
    const t = setTimeout(() => setActive((a) => (a === null ? 0 : (a + 1) % solutionStages.length)), active === null ? 700 : STAGE_MS)
    return () => clearTimeout(t)
  }, [active, paused, inView])

  const hold = (i) => { setPaused(true); setActive(i) }
  return (
    <section className="section svc" id="services">
      <div className="container svc__layout">
        <div className="svc__text">
          <p className="eyebrow">Complete Technology Solutions &amp; Services</p>
          <h2>One Partner<span className="svc__subhead">End-to-End Technology Solutions</span></h2>
          <p>From concept to deployment and beyond, tickiot delivers integrated technology solutions that simplify connectivity, improve operational efficiency, and support mission-critical infrastructure. We combine hardware engineering, wireless communications, systems integration, field deployment, and managed services to provide reliable, scalable solutions.</p>
        </div>
        <div
          ref={ringRef}
          className="svc__cycle"
          onMouseLeave={() => setPaused(false)}
          onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget)) setPaused(false) }}
        >
          <div className="svc__center" aria-live="polite">
            {stage ? (
              <p key={stage.name}><b>{stage.name}</b>{stage.text}</p>
            ) : (
              <p key="intro" className="svc__intro">{solutionsIntro}</p>
            )}
          </div>
          <ol className="svc__ring" aria-label="Solution lifecycle">
            {solutionStages.map((s, i) => (
              <li
                key={s.name}
                className={`svc__hex ${i === active ? 'is-active' : ''}`}
                style={stagePosition(i, solutionStages.length)}
                tabIndex={0}
                onMouseEnter={() => hold(i)}
                onFocus={() => hold(i)}
              >
                <span><b>{s.name}</b><small>{s.text}</small></span>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  )
}

// Solutions by Industry: edge-to-edge sliding panels with clear images. At rest all panels are equal and show
// only their image. Hovering (or focusing) a panel opens it: it widens and its centred title and description
// scale in; leaving the section returns to rest. Tap and the arrow keys (plus Home/End) work for touch and
// keyboard. Stacks vertically on tablet and mobile.
export function Industries() {
  const [active, setActive] = useState(null)
  const tabs = useRef([])
  const count = industries.length

  const onKeyDown = (e, n) => {
    const keys = { ArrowRight: n + 1, ArrowDown: n + 1, ArrowLeft: n - 1, ArrowUp: n - 1, Home: 0, End: count - 1 }
    if (!(e.key in keys)) return
    e.preventDefault()
    const next = (keys[e.key] + count) % count
    setActive(next)
    tabs.current[next]?.focus()
  }

  return (
    <section className="section" id="industries">
      <div className="container">
        <div className="section__head">
          <h2>Solutions by Industry</h2>
          <p>Connectivity built for the places your operations run.</p>
        </div>
        <div
          className="ipanels"
          onMouseLeave={() => setActive(null)}
          onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget)) setActive(null) }}
        >
          {industries.map((c, n) => {
            const open = n === active
            return (
              <article key={c.key} className={`ipanel ${open ? 'is-open' : ''}`} onMouseEnter={() => setActive(n)}>
                <img className="ipanel__img" src={c.img} alt="" loading="lazy" style={c.pos ? { objectPosition: c.pos } : undefined} />
                <button
                  ref={(el) => { tabs.current[n] = el }}
                  id={`ind-tab-${n}`}
                  className="ipanel__tab"
                  aria-expanded={open}
                  aria-controls={`ind-panel-${n}`}
                  tabIndex={n === (active ?? 0) ? 0 : -1}
                  onClick={() => setActive(n)}
                  onFocus={() => setActive(n)}
                  onKeyDown={(e) => onKeyDown(e, n)}
                >
                  <span className="ipanel__label"><Icon d={c.icon} size={20} />{c.key}</span>
                </button>
                <div className="ipanel__content" id={`ind-panel-${n}`} role="region" aria-labelledby={`ind-tab-${n}`} inert={!open}>
                  <h3>{c.key}</h3>
                  <p>{c.text}</p>
                  <Link to={c.to} className="ipanel__link">{c.link} <Arrow /></Link>
                </div>
              </article>
            )
          })}
        </div>
      </div>
    </section>
  )
}

// Why tickiot: plain 3 x 2 icon grid (no cards) so it reads differently from the card sections around it.
export function Why() {
  return (
    <section className="section why" id="why">
      <div className="container">
        <div className="section__head">
          <h2>Why tickiot</h2>
          <p>{whyIntro}</p>
        </div>
        <ul className="why__grid">
          {whyItems.map((w) => (
            <li key={w.title}>
              <span className="why__icon"><Icon d={w.icon} size={40} /></span>
              <h3>{w.title}</h3>
              <p>{w.text}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}

const CTA_TEXT = 'Whether you need a single device, a customized hardware platform, or a fully managed deployment, tickiot can help.'

// Closing call to action. `split`: headline on the left, button on the right (home page).
export function CTA({ split = false }) {
  if (split) {
    return (
      <section className="cta cta--split" id="quote">
        <div className="container cta__split">
          <h2>{CTA_TEXT}</h2>
          <a href="#" className="btn btn--primary btn--lg">Talk to an Expert <Arrow size={18} /></a>
        </div>
      </section>
    )
  }
  return (
    <section className="cta" id="quote">
      <div className="container cta__inner">
        <h2>{CTA_TEXT}</h2>
        <div className="hero__actions hero__actions--center">
          <a href="#" className="btn btn--primary btn--lg">Talk to an Expert</a>
        </div>
      </div>
    </section>
  )
}

const tel = (n) => `tel:${n.replace(/[^+\d]/g, '')}`
const external = { target: '_blank', rel: 'noopener noreferrer' }
// "a · b · c", skipping empty entries
const joined = (items) => items.filter(Boolean).flatMap((el, i) => (i ? [<span key={`sep${i}`} aria-hidden="true"> · </span>, el] : [el]))

function FooterLink({ l }) {
  if (l.href) return <a href={l.href} {...external}>{l.label}</a>
  if (!l.to) return <a href="#">{l.label}</a>
  if (l.to.startsWith('#')) return <a href={l.to}>{l.label}</a>
  return <Link to={l.to}>{l.label}</Link>
}

export function Footer() {
  const sales = joined([
    contact.salesPhone && <a key="phone" href={tel(contact.salesPhone)}>{contact.salesPhone}</a>,
    contact.salesEmail && <a key="email" href={`mailto:${contact.salesEmail}`}>{contact.salesEmail}</a>,
  ])
  const support = joined([
    contact.supportUrl && <a key="url" href={contact.supportUrl} {...external}>{contact.supportUrl.replace(/^https?:\/\//, '')}</a>,
    contact.supportPhone && <a key="phone" href={tel(contact.supportPhone)}>{contact.supportPhone}</a>,
  ])

  return (
    <footer className="footer">
      <div className="container">
        <nav className="footer__grid" aria-label="Footer">
          {footer.map((c) => (
            <div key={c.title}>
              <h4>{c.title}</h4>
              <ul>{c.links.map((l) => <li key={l.label}><FooterLink l={l} /></li>)}</ul>
            </div>
          ))}
        </nav>

        {(sales.length > 0 || support.length > 0 || contact.address) && (
          <address className="footer__contact">
            <p>
              {sales.length > 0 && <span><b>Sales:</b> {sales}</span>}
              {support.length > 0 && <span><b>Support:</b> {support}</span>}
            </p>
            {contact.address && <p>{contact.address}</p>}
          </address>
        )}

        <div className="footer__bar">
          <span>© {YEAR} tickiot Inc. All rights reserved. <a href="#">Privacy Policy</a> · <a href="#">Terms &amp; Conditions</a></span>
          {contact.linkedin && <a href={contact.linkedin} className="footer__social" {...external}>LinkedIn</a>}
        </div>
      </div>
    </footer>
  )
}
