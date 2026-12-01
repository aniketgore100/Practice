import { useEffect, useRef, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { scrollToHash } from '../lib/scroll'
import { productCategories, products, productPages } from '../data/content'
import { CTA } from '../components/Sections'

const Icon = ({ d, size = 48 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d={d} /></svg>
)
const Plus = () => (
  <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path d="M8 3v10M3 8h10" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" /></svg>
)
const Arrow = () => (
  <svg width="16" height="16" viewBox="0 0 14 14" aria-hidden="true"><path d="M2 7h10M8 3l4 4-4 4" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" /></svg>
)

const reduceMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

// Product card: inset image, name and a one-line summary. A product with its own page links straight
// to it; any other card toggles the details panel under its row.
function ProductTile({ p, open, onToggle }) {
  const content = (
    <>
      <span className={`ptile__media ${p.imgFit === 'contain' ? 'is-contain' : ''}`}>
        {p.img ? <img src={p.img} alt="" loading="lazy" /> : <Icon d={p.icon} size={64} />}
      </span>
      <span className="ptile__name">{p.name}</span>
      <span className="ptile__summary">{p.summary}</span>
    </>
  )

  if (productPages[p.id]) {
    return (
      <article className="ptile" id={p.id}>
        <Link to={`/products/${p.id}`} className="ptile__hit">
          {content}
          <span className="ptile__more">
            View details
            <span className="ptile__toggle" aria-hidden="true"><Arrow /></span>
          </span>
        </Link>
      </article>
    )
  }

  return (
    <article className={`ptile ${open ? 'is-open' : ''}`} id={p.id}>
      <button
        id={`${p.id}-btn`}
        className="ptile__hit"
        aria-expanded={open}
        aria-controls={`${p.id}-details`}
        onClick={onToggle}
      >
        {content}
        <span className="ptile__more">
          {open ? 'Hide details' : 'View details'}
          <span className="ptile__toggle" aria-hidden="true"><Plus /></span>
        </span>
      </button>
    </article>
  )
}

// Full-width panel that opens directly under the tile's row (the grid's dense flow backfills the row).
function ProductDetails({ p, onClose }) {
  return (
    <div className="pdetail" id={`${p.id}-details`} role="region" aria-labelledby={`${p.id}-title`}>
      <button className="pdetail__close" aria-label={`Close ${p.name} details`} onClick={onClose}>
        <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path d="M4 4l8 8M12 4l-8 8" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" /></svg>
      </button>

      <div className={`pdetail__media ${p.imgFit === 'contain' ? 'is-contain' : ''}`}>
        {p.img ? <img src={p.img} alt={p.name} loading="lazy" /> : <Icon d={p.icon} size={96} />}
      </div>

      <div className="pdetail__body">
        <p className="eyebrow">{p.tagline}</p>
        <h3 id={`${p.id}-title`}>{p.name} <span className="tag">{p.tag}</span></h3>
        <dl className="pdetail__specs">
          {p.specs.map(([value, label]) => (
            <div key={label}><dt>{label}</dt><dd>{value}</dd></div>
          ))}
        </dl>
        <p className="pdetail__text">{p.text}</p>
        <ul className="pdetail__features">
          {p.features.map((f) => <li key={f}>{f}</li>)}
        </ul>
        {p.meta && (
          <dl className="pdetail__meta">
            {p.meta.map((m) => (
              <div key={m.label}><dt>{m.label}</dt><dd>{m.value}</dd></div>
            ))}
          </dl>
        )}
        <div className="pdetail__actions">
          <a href="#quote" className="btn btn--primary">Talk to an Expert</a>        </div>
      </div>

      {p.specTable && (
        <div className="pdetail__wide spec-table-wrap">
          <table className="spec-table">
            <thead>
              <tr><th>Model</th>{p.specTable.columns.map((c) => <th key={c}>{c}</th>)}</tr>
            </thead>
            <tbody>
              {p.specTable.rows.map((r) => (
                <tr key={r.label}>
                  <th>{r.label}</th>
                  {r.values.map((v, i) => <td key={i}>{v}</td>)}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {p.plans && (
        <div className="pdetail__wide plans">
          {p.plans.map((pl) => (
            <div key={pl.name} className={`plan ${pl.featured ? 'is-featured' : ''}`}>
              <b>{pl.name}</b>
              <div className="plan__price">{pl.price}<span>{pl.period}</span></div>
              <ul>{pl.features.map((f) => <li key={f}>{f}</li>)}</ul>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

const SearchIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><circle cx="11" cy="11" r="7" /><path d="M20 20l-3.5-3.5" /></svg>
)
const FilterIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round"><path d="M4 5h16l-6 7.5V19l-4 1.5v-8z" /></svg>
)
const Chevron = ({ up }) => (
  <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path d={up ? 'M3 10l5-5 5 5' : 'M3 6l5 5 5-5'} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></svg>
)

// Does a product match the search text (name, tagline, summary or features)?
const matches = (p, q) => !q || [p.name, p.tagline, p.summary, ...(p.features || [])].join(' ').toLowerCase().includes(q)

// Filter sidebar: search box + collapsible "Product type" group. Each row has a checkbox (filter) and the category
// name (jumps to it; highlighted while scrolling through it). On narrow screens it folds behind a "Filters" button.
function FilterPanel({ query, setQuery, selected, toggleCat, clear, counts, current, onJump }) {
  const [open, setOpen] = useState(false)       // mobile: panel shown
  const [groupOpen, setGroupOpen] = useState(true)
  const active = selected.size + (query ? 1 : 0)

  return (
    <aside className="pfilter">
      <button className="pfilter__toggle" aria-expanded={open} aria-controls="pfilter-body" onClick={() => setOpen(!open)}>
        <FilterIcon /> Filters{active > 0 && <span className="pfilter__badge">{active}</span>}
        <Chevron up={open} />
      </button>

      <div id="pfilter-body" className={`pfilter__body ${open ? 'is-open' : ''}`}>
        <label className="pfilter__search">
          <span className="sr-only">Search products</span>
          <input type="search" placeholder="Search" value={query} onChange={(e) => setQuery(e.target.value)} />
          <SearchIcon />
        </label>

        <div className="pfilter__group">
          <button className="pfilter__group-head" aria-expanded={groupOpen} onClick={() => setGroupOpen(!groupOpen)}>
            Product type <Chevron up={groupOpen} />
          </button>
          {groupOpen && (
            <ul>
              {productCategories.map((c) => (
                <li key={c.slug} className={current === c.slug ? 'is-current' : ''}>
                  <input
                    type="checkbox"
                    id={`f-${c.slug}`}
                    checked={selected.has(c.slug)}
                    onChange={() => toggleCat(c.slug)}
                    aria-label={`Show only ${c.label}`}
                  />
                  <a href={`#${c.slug}`} onClick={(e) => { e.preventDefault(); onJump(c.slug) }} aria-current={current === c.slug ? 'location' : undefined}>
                    {c.label}
                  </a>
                  <span className="pfilter__count">{counts[c.slug]}</span>
                </li>
              ))}
            </ul>
          )}
        </div>

        {active > 0 && <button className="pfilter__clear" onClick={clear}>Clear filters</button>}
      </div>
    </aside>
  )
}

// Introduction under the page title: what the range covers, and a way to ask for something not listed.
function ProductsIntro() {
  return (
    <div className="pintro">
      <p>
        tickiot offers a complete range of connected hardware and software, from 5G routers and cellular voice to
        public-safety call boxes, antennas and solar power, built to make connectivity reliable, secure and quick to
        deploy. Our products help you build dependable networks for public safety, government, transportation,
        education and enterprise, and PhoneMDM lets you manage every deployed device from one cloud dashboard.
      </p>
      <p>
        If you can&rsquo;t find the product you need, or you&rsquo;re looking for something special,{' '}
        <a href="#quote">talk to an expert</a>. We also design and manufacture custom hardware.
      </p>
    </div>
  )
}

export default function ProductsPage() {
  const location = useLocation()
  const [current, setCurrent] = useState(productCategories[0].slug)
  const [openId, setOpenId] = useState(null)
  const [query, setQuery] = useState('')
  const [selected, setSelected] = useState(() => new Set())
  const [pendingHash, setPendingHash] = useState(null)
  const revealPanel = useRef(false)

  const q = query.trim().toLowerCase()
  const shown = (c) => selected.size === 0 || selected.has(c.slug)
  const sections = productCategories
    .filter(shown)
    .map((c) => ({ ...c, items: products.filter((p) => p.category === c.slug && matches(p, q)) }))
    .filter((c) => c.items.length > 0)
  const counts = Object.fromEntries(productCategories.map((c) => [c.slug, products.filter((p) => p.category === c.slug && matches(p, q)).length]))
  const sectionKey = sections.map((c) => c.slug).join(',')

  const toggleCat = (slug) => setSelected((cur) => {
    const next = new Set(cur)
    if (next.has(slug)) next.delete(slug)
    else next.add(slug)
    return next
  })
  const clear = () => { setQuery(''); setSelected(new Set()) }
  const jump = (slug) => {
    if (sections.some((c) => c.slug === slug)) scrollToHash(`#${slug}`)
    else { clear(); setPendingHash(`#${slug}`) }
  }

  // Scrollspy: the category whose section crosses a band near the top of the viewport is "current".
  // Re-attached whenever filtering changes which sections are on the page.
  useEffect(() => {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => { if (e.isIntersecting) setCurrent(e.target.id) })
    }, { rootMargin: '-128px 0px -55% 0px' })
    sectionKey.split(',').forEach((slug) => {
      const el = slug && document.getElementById(slug)
      if (el) io.observe(el)
    })
    return () => io.disconnect()
  }, [sectionKey])

  // Scroll to a target once filters have been cleared and it is back on the page.
  useEffect(() => {
    if (!pendingHash) return
    scrollToHash(pendingHash)
    // oxlint-disable-next-line react/set-state-in-effect -- one-shot request consumed after the re-render it waited for
    setPendingHash(null)
  }, [pendingHash, sectionKey])

  // Deep links (/products#rc500, footer and nav links): clear filters that would hide the target, open the
  // product's details, then scroll. Keyed on location.key so re-clicking the same link works.
  useEffect(() => {
    const id = decodeURIComponent(location.hash.slice(1))
    if (!id) return
    // oxlint-disable-next-line react/set-state-in-effect -- syncing page state from the router's URL hash
    if (products.some((p) => p.id === id) && !productPages[id]) setOpenId(id)
    setQuery('')
    setSelected(new Set())
    setPendingHash(`#${id}`)
  }, [location.key, location.hash])

  const toggle = (id) => {
    revealPanel.current = openId !== id
    setOpenId(openId === id ? null : id)
  }
  const close = () => {
    const id = openId
    setOpenId(null)
    document.getElementById(`${id}-btn`)?.focus()
  }

  // After a tile is clicked, bring its panel into view (scroll-margin keeps it clear of the fixed header).
  useEffect(() => {
    if (!revealPanel.current || !openId) return
    revealPanel.current = false
    document.getElementById(`${openId}-details`)?.scrollIntoView({ block: 'nearest', behavior: reduceMotion() ? 'auto' : 'smooth' })
  }, [openId])

  useEffect(() => {
    if (!openId) return
    const onKey = (e) => { if (e.key === 'Escape') close() }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  })

  return (
    <>
      <div className="container plist">
        <FilterPanel
          query={query} setQuery={setQuery} selected={selected} toggleCat={toggleCat} clear={clear}
          counts={counts} current={current} onJump={jump}
        />
        <div className="plist__main">
          <h1 className="plist__title">Products</h1>
          <ProductsIntro />

          {sections.map((c) => (
            <section key={c.slug} className="pcat" id={c.slug}>
              <div className="pcat__head">
                <h2>{c.label}</h2>
                <p>{c.blurb}</p>
              </div>
              <div className="ptile__grid">
                {c.items.flatMap((p) => {
                  const open = openId === p.id
                  const tile = <ProductTile key={p.id} p={p} open={open} onToggle={() => toggle(p.id)} />
                  return open ? [tile, <ProductDetails key={`${p.id}-details`} p={p} onClose={close} />] : [tile]
                })}
              </div>
            </section>
          ))}

          {sections.length === 0 && (
            <div className="pempty">
              <p>No products match your filters.</p>
              <button className="btn btn--ghost" onClick={clear}>Clear filters</button>
            </div>
          )}
        </div>
      </div>

      <section className="pcat pcat--custom" id="custom">
        <div className="container pcat__head pcat__head--center">
          <p className="eyebrow">Custom Products</p>
          <h2>Don&rsquo;t see the exact fit? We design it.</h2>
          <p>Our hardware design and manufacturing team builds custom and private-label devices around your deployment requirements.</p>
          <div className="hero__actions hero__actions--center">
            <a href="#quote" className="btn btn--primary btn--lg">Talk to an Expert</a>
          </div>
        </div>
      </section>

      <CTA />
    </>
  )
}
