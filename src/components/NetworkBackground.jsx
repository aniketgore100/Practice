import { useEffect, useRef } from 'react'

// Light "network" animation: dots drifting slowly, all joined into one connected mesh.
// Sized to its parent. Pauses when off screen or the tab is hidden; draws one still frame for reduced motion.
const LINK_DIST = 140      // px: dots closer than this are joined
const SPEED = 0.22         // px per frame
const DENSITY = 1 / 11000  // dots per px² of area

export default function NetworkBackground() {
  const canvasRef = useRef(null)

  useEffect(() => {
    const canvas = canvasRef.current
    const ctx = canvas.getContext('2d')
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const s = { w: 0, h: 0, dots: [], frame: 0, visible: true }

    // One connected network: a minimum spanning tree (Prim's) joins every dot each frame, so the mesh never
    // splits into separate floating groups; nearby dots are also cross-linked. Longer lines are fainter.
    const line = (a, b, d) => {
      ctx.strokeStyle = `rgba(10,132,255,${0.1 + 0.24 * Math.max(0, 1 - d / (LINK_DIST * 2))})`
      ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke()
    }
    const draw = () => {
      const { w, h, dots } = s
      const n = dots.length
      ctx.clearRect(0, 0, w, h)
      ctx.lineWidth = 1
      const inTree = new Uint8Array(n), best = new Float64Array(n).fill(Infinity), parent = new Int32Array(n).fill(-1)
      best[0] = 0
      for (let k = 0; k < n; k++) {
        let u = -1
        for (let i = 0; i < n; i++) if (!inTree[i] && (u < 0 || best[i] < best[u])) u = i
        inTree[u] = 1
        if (parent[u] >= 0) line(dots[parent[u]], dots[u], best[u])
        for (let v = 0; v < n; v++) {
          if (inTree[v]) continue
          const d = Math.hypot(dots[u].x - dots[v].x, dots[u].y - dots[v].y)
          if (d < best[v]) { best[v] = d; parent[v] = u }
        }
      }
      for (let i = 0; i < n; i++) {
        for (let j = i + 1; j < n; j++) {
          if (parent[j] === i || parent[i] === j) continue
          const d = Math.hypot(dots[i].x - dots[j].x, dots[i].y - dots[j].y)
          if (d < LINK_DIST) line(dots[i], dots[j], d)
        }
      }
      ctx.fillStyle = 'rgba(10,132,255,.55)'
      for (const p of dots) { ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill() }
    }

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      s.w = canvas.clientWidth; s.h = canvas.clientHeight
      canvas.width = s.w * dpr; canvas.height = s.h * dpr
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      const count = Math.max(24, Math.min(110, Math.round(s.w * s.h * DENSITY)))
      s.dots = Array.from({ length: count }, () => {
        const a = Math.random() * Math.PI * 2
        return { x: Math.random() * s.w, y: Math.random() * s.h, vx: Math.cos(a) * SPEED, vy: Math.sin(a) * SPEED, r: 1.4 + Math.random() * 1.6 }
      })
      draw()
    }

    const step = () => {
      for (const p of s.dots) {
        p.x += p.vx; p.y += p.vy
        if (p.x < 0 || p.x > s.w) p.vx *= -1
        if (p.y < 0 || p.y > s.h) p.vy *= -1
      }
      draw()
      s.frame = requestAnimationFrame(step)
    }
    const start = () => { if (!reduce && s.visible && !document.hidden && !s.frame) s.frame = requestAnimationFrame(step) }
    const stop = () => { cancelAnimationFrame(s.frame); s.frame = 0 }

    const ro = new ResizeObserver(resize)
    ro.observe(canvas)
    const io = new IntersectionObserver(([e]) => {
      s.visible = e.isIntersecting
      if (s.visible) start()
      else stop()
    })
    io.observe(canvas)
    const onVis = () => { if (document.hidden) stop(); else start() }
    document.addEventListener('visibilitychange', onVis)
    resize()
    start()
    return () => { stop(); ro.disconnect(); io.disconnect(); document.removeEventListener('visibilitychange', onVis) }
  }, [])

  return <canvas ref={canvasRef} className="hero__network" aria-hidden="true" />
}
