import { heroTiles } from '../data/content'

// Alternative hero background (not currently used): a mosaic of product + deployment images (heroTiles).
// To use it, render <HeroMosaic /> in place of <NetworkBackground /> in Hero.jsx; its styles are .hero__grid.
export default function HeroMosaic() {
  return (
    <div className="hero__grid" aria-hidden="true">
      {heroTiles.map((t, n) => (
        <img key={t.img} src={t.img} alt="" style={t.pos ? { objectPosition: t.pos } : undefined} fetchPriority={n < 4 ? 'high' : undefined} />
      ))}
    </div>
  )
}
