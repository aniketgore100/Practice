import { Link } from 'react-router-dom'
import NetworkBackground from './NetworkBackground'

const Arrow = () => (
  <svg width="16" height="16" viewBox="0 0 14 14" aria-hidden="true"><path d="M2 7h10M8 3l4 4-4 4" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" /></svg>
)

// Hero: a light networking animation across the full screen width, with the centred text (in the content width) over
// it on a soft white veil. The headline uses the logo's two tones (dark "tick", blue "iot").
// The image mosaic version is kept in HeroMosaic.jsx: swap <NetworkBackground /> for <HeroMosaic /> to use it.
export default function Hero() {
  return (
    <section className="hero">
        <div className="hero__panel">
          <NetworkBackground />
          <div className="hero__veil" aria-hidden="true" />
          <div className="container hero__inner">
            <h1>
              Connected Hardware. <span className="hero__accent">Integrated Solutions.</span> Built for Deployment.
            </h1>
            <p className="hero__lead">
              tickiot designs, manufactures, integrates, and supports mission-critical connectivity and
              communication solutions. From 5G networking and public safety systems to enterprise voice,
              cloud management, and field deployment, we deliver reliable technology built for real-world operations.
            </p>
            <p className="hero__tagline">Practical. Valuable. Secure.</p>
            <div className="hero__actions hero__actions--center">
              <Link to="/products" className="btn btn--primary btn--lg">Explore Products <Arrow /></Link>
              <a href="#quote" className="btn btn--ghost btn--lg">Talk to an Expert</a>
            </div>
          </div>
        </div>
    </section>
  )
}
