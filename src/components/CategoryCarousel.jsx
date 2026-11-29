import { Link } from 'react-router-dom'
import { categories } from '../data/content'

const Arrow = () => (
  <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true"><path d="M2 7h10M8 3l4 4-4 4" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" /></svg>
)

// Column span (1-3, on a 3-column grid) for each of n cards. Cards go in rows of 2 (one wide + one narrow,
// wide side alternating) and rows of 3, alternating, so every row is full and no row holds a lone card.
function bentoSpans(n) {
  const rows = []
  let left = n
  let size = 2
  while (left > 0) {
    if (left <= 3 && left !== size) { rows.push(left); break }
    if (left - size === 1) { rows.push(...(size === 3 ? [2, 2] : [3])); break }
    rows.push(size)
    left -= size
    size = size === 2 ? 3 : 2
  }
  let pairs = 0
  return rows.flatMap((r) => {
    if (r === 1) return [3]
    if (r === 3) return [1, 1, 1]
    return pairs++ % 2 ? [1, 2] : [2, 1]
  })
}

// "Explore Our Products": asymmetric grid of product category cards (see bentoSpans for the layout).
export default function CategoryCarousel() {
  const spans = bentoSpans(categories.length)
  return (
    <section className="cats" id="products" aria-label="Products">
      <div className="container">
        <div className="section__head cats__head">
          <h2>Explore Our Products</h2>
          <p>Find the right technology for your next deployment.</p>
        </div>
        <div className="prod__grid">
          {categories.map((c, n) => (
            <Link key={c.name} to={c.to} className={`prod__card ${spans[n] > 1 ? `prod__card--w${spans[n]}` : ''}`}>
              <div className="prod__media"><img src={c.img} alt={c.name} loading="lazy" /></div>
              <div className="prod__body">
                <h3>{c.name}</h3>
                <div className="prod__more">
                  <p>{c.text}</p>
                  <span className="prod__link">View Products <Arrow /></span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  )
}
