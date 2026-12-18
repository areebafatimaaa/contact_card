import { useEffect, useRef } from "react"
import { CARD_W, CARD_H, SLOT_Y, CLIP_W, CLIP_H } from "./Card"
 
// ---- metal clip ----
// Size/position constants (CLIP_W, CLIP_H, SLOT_*) live in Card.jsx. The clip is rigid with the card (it is rendered
// inside the card element), its top-centre is the strap attach point (A in the simulation) and its tongue ends
// in the middle of the card's slot.
const CLIP_PAD = 6 // extra svg room each side for the little side pins
 
// ---- physics ----
const SEGMENTS = 14
const GRAVITY = 2200 // px/s^2
const DAMPING = 0.98
const ITERATIONS = 24
const STEP = 1 / 60
 
const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v))
 
// Smooth curve through the rope points
function catmull(c, steps) {
  const out = []
  const n = c.length
  for (let i = 0; i < n - 1; i++) {
    const p0 = c[Math.max(i - 1, 0)]
    const p1 = c[i]
    const p2 = c[i + 1]
    const p3 = c[Math.min(i + 2, n - 1)]
    for (let s = 0; s < steps; s++) {
      const t = s / steps
      const t2 = t * t
      const t3 = t2 * t
      const f = (a, b, c2, d) =>
        0.5 * (2 * b + (-a + c2) * t + (2 * a - 5 * b + 4 * c2 - d) * t2 + (-a + 3 * b - 3 * c2 + d) * t3)
      out.push({ x: f(p0.x, p1.x, p2.x, p3.x), y: f(p0.y, p1.y, p2.y, p3.y) })
    }
  }
  out.push({ x: c[n - 1].x, y: c[n - 1].y })
  return out
}
 
// Draw a woven-looking ribbon along the rope
function drawStrap(ctx, ctrl, width, color, dir) {
  const d = catmull(ctrl, 8)

  // run the strap on down into the clip, along the clip's own axis, so its end is always hidden under the clip
  const last = d[d.length - 1]
  for (const e of [4, 8, 12, 16, 20, 24]) d.push({ x: last.x + dir.x * e, y: last.y + dir.y * e })
 
  const n = d.length
  const nx = new Array(n)
  const ny = new Array(n)
  for (let k = 0; k < n; k++) {
    const a = d[Math.max(k - 1, 0)]
    const b = d[Math.min(k + 1, n - 1)]
    const dx = b.x - a.x
    const dy = b.y - a.y
    const l = Math.hypot(dx, dy) || 1
    nx[k] = -dy / l
    ny[k] = dx / l
  }
  const off = (o) => d.map((p, k) => ({ x: p.x + nx[k] * o, y: p.y + ny[k] * o }))
  const polyline = (pts) => {
    ctx.beginPath()
    pts.forEach((p, k) => (k ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y)))
    ctx.stroke()
  }
 
  const hw = width / 2
  const L = off(hw)
  const R = off(-hw)
 
  const shape = new Path2D()
  shape.moveTo(L[0].x, L[0].y)
  for (let k = 1; k < n; k++) shape.lineTo(L[k].x, L[k].y)
  for (let k = n - 1; k >= 0; k--) shape.lineTo(R[k].x, R[k].y)
  shape.closePath()
 
  // base colour + soft shadow
  ctx.save()
  ctx.shadowColor = "rgba(0,0,0,0.22)"
  ctx.shadowBlur = 10
  ctx.shadowOffsetY = 3
  ctx.fillStyle = color
  ctx.fill(shape)
  ctx.restore()
 
  // texture, clipped to the ribbon
  ctx.save()
  ctx.clip(shape)
 
  // twill weave: slanted threads that follow the strap
  ctx.lineWidth = 1
  for (let k = 0; k < n; k++) {
    const k2 = Math.min(k + 1, n - 1)
    ctx.strokeStyle = k % 2 ? "rgba(79, 84, 142, 0.81)" : "rgba(0,0,0,0.08)"
    ctx.beginPath()
    ctx.moveTo(L[k].x, L[k].y)
    ctx.lineTo(R[k2].x, R[k2].y)
    ctx.stroke()
  }
 
  // faint ribs along the length
  ctx.setLineDash([2, 2])
  ctx.strokeStyle = "rgba(66, 9, 9, 0.06)"
  for (const f of [-0.36, -0.18, 0, 0.18, 0.36]) polyline(off(f * width))
 
  // darker edges
  ctx.setLineDash([])
  ctx.lineWidth = 3
  ctx.strokeStyle = "rgba(0,0,0,0.16)"
  polyline(L)
  polyline(R)
 
  // stitched hem
  ctx.lineWidth = 1
  ctx.setLineDash([5, 4])
  ctx.strokeStyle = "rgba(0,0,0,0.28)"
  polyline(off(hw - 5))
  polyline(off(-(hw - 5)))
  ctx.restore()
 
  // folded end
  ctx.setLineDash([])
  ctx.lineWidth = 2
  ctx.strokeStyle = "rgba(0,0,0,0.3)"
  ctx.beginPath()
  ctx.moveTo(L[n - 1].x, L[n - 1].y)
  ctx.lineTo(R[n - 1].x, R[n - 1].y)
  ctx.stroke()
}
 
// Brushed-steel clip, drawn in card-local coordinates (svg top = strap attach point, svg y=-SLOT_Y is the card's top edge, svg bottom = slot centre).
function Clip() {
  const w = CLIP_W
  const h = CLIP_H
  const lipH = Math.min(12, h * 0.3)
  const lipY = h + 2 - lipH // tongue pokes 2px past the slot centre
  return (
    <svg
      width={w + CLIP_PAD * 2}
      height={h}
      className="pointer-events-none absolute z-20 overflow-visible"
      style={{ left: CARD_W / 2 - w / 2 - CLIP_PAD, top: SLOT_Y }}
    >
      <defs>
        <linearGradient id="cl-face" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#b9bcc0" />
          <stop offset="0.06" stopColor="#e3e5e7" />
          <stop offset="0.35" stopColor="#d4d6d9" />
          <stop offset="0.7" stopColor="#c6c8cc" />
          <stop offset="0.94" stopColor="#dcdee0" />
          <stop offset="1" stopColor="#a4a7ab" />
        </linearGradient>
        <linearGradient id="cl-sheen" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fff" stopOpacity="0.35" />
          <stop offset="0.5" stopColor="#fff" stopOpacity="0" />
          <stop offset="1" stopColor="#000" stopOpacity="0.1" />
        </linearGradient>
        <linearGradient id="cl-lip" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#8d9095" />
          <stop offset="0.25" stopColor="#3b3e43" />
          <stop offset="1" stopColor="#5a5d62" />
        </linearGradient>
        <linearGradient id="cl-pin" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#6b6e73" />
          <stop offset="0.5" stopColor="#e6e8ea" />
          <stop offset="1" stopColor="#6b6e73" />
        </linearGradient>
        {/* brushed texture: noise stretched along the clip's length -> vertical streaks */}
        <filter id="cl-brush-dark" x="0" y="0" width="100%" height="100%">
          <feTurbulence type="fractalNoise" baseFrequency="0.85 0.012" numOctaves="2" seed="4" />
          <feColorMatrix type="matrix" values="0 0 0 0 0.15  0 0 0 0 0.16  0 0 0 0 0.18  1.6 0 0 0 -0.62" />
        </filter>
        <filter id="cl-brush-light" x="0" y="0" width="100%" height="100%">
          <feTurbulence type="fractalNoise" baseFrequency="0.7 0.008" numOctaves="2" seed="11" />
          <feColorMatrix type="matrix" values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  1.6 0 0 0 -0.6" />
        </filter>
        <linearGradient id="cl-cast" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#000" stopOpacity="0.4" />
          <stop offset="1" stopColor="#000" stopOpacity="0" />
        </linearGradient>
        <clipPath id="cl-body">
          <rect x={CLIP_PAD} y="0" width={w} height={h} rx="3" />
        </clipPath>
      </defs>

      {/* side pins */}
      <rect x="1" y={h * 0.5 - 8} width="8" height="16" rx="2" fill="url(#cl-pin)" stroke="#5f6267" strokeWidth="0.6" />
      <rect x={w + CLIP_PAD * 2 - 9} y={h * 0.5 - 8} width="8" height="16" rx="2" fill="url(#cl-pin)" stroke="#5f6267" strokeWidth="0.6" />

      {/* plate */}
      <g clipPath="url(#cl-body)">
        <rect x={CLIP_PAD} y="0" width={w} height={h} fill="url(#cl-face)" />
        <rect x={CLIP_PAD} y="0" width={w} height={h} filter="url(#cl-brush-dark)" opacity="0.35" />
        <rect x={CLIP_PAD} y="0" width={w} height={h} filter="url(#cl-brush-light)" opacity="0.45" />
        <rect x={CLIP_PAD} y="0" width={w} height={h} fill="url(#cl-sheen)" />
      </g>
      {/* bevelled edge */}
      <rect x={CLIP_PAD + 0.5} y="0.5" width={w - 1} height={h - 1} rx="3" fill="none" stroke="#6b6e73" strokeWidth="1" />
      <path d={`M${CLIP_PAD + 2} 1.5 H${CLIP_PAD + w - 2}`} stroke="#fff" strokeOpacity="0.7" strokeWidth="1" />

      {/* dark bottom lip that grips the card */}
      <rect x={CLIP_PAD} y={lipY} width={w} height={lipH} rx="2" fill="url(#cl-lip)" />
      <path d={`M${CLIP_PAD + 1} ${lipY + 0.5} H${CLIP_PAD + w - 1}`} stroke="#fff" strokeOpacity="0.35" strokeWidth="1" />
      {/* shadow the tongue casts into the slot */}
      <rect x={CLIP_PAD + 2} y={lipY + lipH} width={w - 4} height="6" fill="url(#cl-cast)" />
    </svg>
  )
}

export default function Lanyard({ children, strapLength = 170, strapWidth = 31, strapColor = "#073d76" }) {
  const stageRef = useRef(null)
  const canvasRef = useRef(null)
  const cardRef = useRef(null)
 
  useEffect(() => {
    const stage = stageRef.current
    const canvas = canvasRef.current
    const cardEl = cardRef.current
    const ctx = canvas.getContext("2d")
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches
 
    let W = stage.clientWidth
    let H = stage.clientHeight
    const resize = () => {
      const dpr = window.devicePixelRatio || 1
      W = stage.clientWidth
      H = stage.clientHeight
      canvas.width = W * dpr
      canvas.height = H * dpr
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }
    const ro = new ResizeObserver(resize)
    ro.observe(stage)
    resize()
 
    // ---- build the chain: strap points -> A (clip top, strap attach point) -> B (card bottom) ----
    const anchorY = -30
    const segLen = strapLength / SEGMENTS
    const make = (x, y, inv) => ({ x, y, px: x, py: y, inv })
    const pts = []
    for (let i = 0; i <= SEGMENTS; i++) pts.push(make(W / 2, anchorY + i * segLen, i === 0 ? 0 : 1))
    const ring = pts[SEGMENTS]
    const cardLen = CARD_H - SLOT_Y
    const A = make(W / 2, ring.y, 0.25) // clip top; heavier than the strap
    const B = make(W / 2, A.y + cardLen, 0.25)
    pts.push(A, B)
 
    // start off-centre so it swings in and settles
    if (!reduce) {
      for (const p of pts) {
        p.x += 0.4 * (p.y - anchorY)
        p.px = p.x
      }
    }
 
    const links = []
    for (let i = 0; i < SEGMENTS; i++) links.push([pts[i], pts[i + 1], segLen])
    links.push([ring, A, 0]) // strap end is pinned to the clip
    links.push([A, B, cardLen])
    // Bending resistance: "skip" links across the clip. Holding the strap points just above the clip at the full
    // straight-line distance to B keeps them collinear with the card, fading out gradually up the strap, so the strap
    // enters the clip straight and eases into a curve with no kink. (Solved as constraints, so no energy is injected.)
    links.push([pts[SEGMENTS - 1], B, segLen + cardLen, 0.9])
    links.push([pts[SEGMENTS - 2], A, 2 * segLen, 0.5])
    links.push([pts[SEGMENTS - 3], pts[SEGMENTS - 1], 2 * segLen, 0.25])

    const solve = ([p, q, len, stiff = 1]) => {
      const dx = q.x - p.x
      const dy = q.y - p.y
      const dist = Math.hypot(dx, dy) || 1e-6
      const w = p.inv + q.inv
      if (!w) return
      const diff = ((dist - len) / dist) * stiff
      p.x += (dx * diff * p.inv) / w
      p.y += (dy * diff * p.inv) / w
      q.x -= (dx * diff * q.inv) / w
      q.y -= (dy * diff * q.inv) / w
    }
 
    // ---- dragging ----
    let drag = null // { id, t, o, x, y }
    const toStage = (e) => {
      const r = stage.getBoundingClientRect()
      return { x: e.clientX - r.left, y: e.clientY - r.top }
    }
    const onDown = (e) => {
      if (e.target.closest("[data-no-drag]")) return
      const p = toStage(e)
      const abx = B.x - A.x
      const aby = B.y - A.y
      const len2 = abx * abx + aby * aby
      const t = clamp(((p.x - A.x) * abx + (p.y - A.y) * aby) / len2, 0, 1)
      const l = Math.sqrt(len2)
      const o = ((p.x - A.x) * -aby + (p.y - A.y) * abx) / l // sideways offset from the card's axis
      drag = { id: e.pointerId, t, o, x: p.x, y: p.y }
      cardEl.setPointerCapture(e.pointerId)
      cardEl.style.cursor = "grabbing"
    }
    const onMove = (e) => {
      if (!drag || e.pointerId !== drag.id) return
      const p = toStage(e)
      drag.x = p.x
      drag.y = p.y
    }
    const onUp = (e) => {
      if (!drag || e.pointerId !== drag.id) return
      drag = null
      cardEl.style.cursor = "grab"
    }
    cardEl.addEventListener("pointerdown", onDown)
    cardEl.addEventListener("pointermove", onMove)
    cardEl.addEventListener("pointerup", onUp)
    cardEl.addEventListener("pointercancel", onUp)
 
    // ---- simulation ----
    const g = GRAVITY * STEP * STEP
    const step = () => {
      pts[0].x = W / 2
      pts[0].y = anchorY
 
      for (const p of pts) {
        if (!p.inv) continue
        const vx = (p.x - p.px) * DAMPING
        const vy = (p.y - p.py) * DAMPING
        p.px = p.x
        p.py = p.y
        p.x += vx
        p.y += vy + g
      }
 
      if (drag) {
        const abx = B.x - A.x
        const aby = B.y - A.y
        const l = Math.hypot(abx, aby) || 1
        // point on the card the user is holding, in world space
        const gx = A.x + abx * drag.t + (-aby / l) * drag.o
        const gy = A.y + aby * drag.t + (abx / l) * drag.o
        let dx = drag.x - gx
        let dy = drag.y - gy
        const m = Math.hypot(dx, dy)
        if (m > 40) {
          dx = (dx / m) * 40
          dy = (dy / m) * 40
        }
        const k = 0.35 // soft pull, so it feels weighty rather than glued to the cursor
        A.x += dx * k * (1 - drag.t)
        A.y += dy * k * (1 - drag.t)
        B.x += dx * k * drag.t
        B.y += dy * k * drag.t
      }
 
      for (let it = 0; it < ITERATIONS; it++) for (const c of links) solve(c)
 

      for (const p of pts) {
        if (!p.inv) continue
        // p.x = clamp(p.x, 6, W - 6)
        p.y = Math.min(p.y, H - 6)
      }
    }
 
    const render = () => {
      ctx.clearRect(0, 0, W, H)
      // The simulated strap end can lag A a little (the card is heavier), so draw the strap's final point exactly at
      // the clip's attach point. Render-only: the physics is untouched.
      const abl = Math.hypot(B.x - A.x, B.y - A.y) || 1
      const dir = { x: (B.x - A.x) / abl, y: (B.y - A.y) / abl }
      drawStrap(ctx, [...pts.slice(0, SEGMENTS), { x: A.x, y: A.y }], strapWidth, strapColor, dir)

      const cardAngle = Math.atan2(-(B.x - A.x), B.y - A.y)
      const cardTf = `translate(${A.x}px, ${A.y}px) rotate(${cardAngle}rad) translate(${-CARD_W / 2}px, ${-SLOT_Y}px)`
      cardEl.style.transform = cardTf // the card AND its clip share this one transform
    }
 
    let raf
    let last = performance.now()
    let acc = 0
    const frame = (now) => {
      acc += Math.min((now - last) / 1000, 0.05)
      last = now
      while (acc >= STEP) {
        step()
        acc -= STEP
      }
      render()
      raf = requestAnimationFrame(frame)
    }
    raf = requestAnimationFrame(frame)
 
    return () => {
      cancelAnimationFrame(raf)
      ro.disconnect()
      cardEl.removeEventListener("pointerdown", onDown)
      cardEl.removeEventListener("pointermove", onMove)
      cardEl.removeEventListener("pointerup", onUp)
      cardEl.removeEventListener("pointercancel", onUp)
    }
  }, [strapLength, strapWidth, strapColor])
 
  return (
    <div ref={stageRef} className="relative h-screen w-full overflow-hidden">
      {/* strap sits behind the card/clip */}
      <canvas ref={canvasRef} className="pointer-events-none absolute inset-0 z-0 h-full w-full" />
      {/* shadow lives on a non-rotating wrapper so it always falls straight down on screen */}
      <div className="pointer-events-none absolute inset-0 z-10" style={{ filter: "drop-shadow(0 14px 18px rgba(0,0,0,0.18))" }}>
        <div
          ref={cardRef}
          className="pointer-events-auto absolute left-0 top-0 cursor-grab touch-none select-none"
          style={{ transformOrigin: "0 0", width: CARD_W, height: CARD_H }}
        >
          {children}
          <Clip />
        </div>
      </div>
    </div>
  )
}
