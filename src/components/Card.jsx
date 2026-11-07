import { useState } from "react"
 
// ---- single source of truth for the card + clip layout (Lanyard.jsx reads these) ----
export const CARD_W = 250
export const CARD_H = 360

export const CLIP_W = 33 // metal clip width
export const CLIP_H = 50 // metal clip height, from the strap attach point (its top) down to the tip of its tongue
export const SLOT_W = CLIP_W + 24 // punched slot is a bit wider than the clip
export const SLOT_H = 14
export const SLOT_CENTER = 16 // distance from the card's top edge to the centre of the slot
// The clip's tongue ends in the middle of the slot, so the card hangs CLIP_H - SLOT_CENTER px below the clip's top.
// Change any value above and the card (and the strap attach point) moves to match. Don't hard-code SLOT_Y.
export const SLOT_Y = SLOT_CENTER - CLIP_H // card-local y of the strap attach point (negative = above the card)

function FlipButton({ onClick, label }) {
  return (
    <button
      type="button"
      data-no-drag
      aria-label={label}
      onClick={onClick}
      className="absolute bottom-4 right-4 flex size-10 cursor-pointer items-center justify-center rounded-full bg-stone-900/90 text-white shadow-md transition hover:scale-105 hover:bg-stone-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500 active:scale-95"
    >
      <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M3 12a9 9 0 0 1 15.5-6.2L21 8" />
        <path d="M21 3v5h-5" />
        <path d="M21 12a9 9 0 0 1-15.5 6.2L3 16" />
        <path d="M3 21v-5h5" />
      </svg>
    </button>
  )
}
 
function Face({ back = false, visible, onFlip, children }) {
  return (
    <div
      aria-hidden={!visible}
      className="absolute inset-0 overflow-hidden rounded-2xl bg-[#FAF7F7] ring-1 ring-black/10 [backface-visibility:hidden]"
      style={back ? { transform: "rotateY(180deg)" } : undefined}
    >
      {/* punched slot the clip's tongue goes through */}
      <div
        className="absolute left-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-stone-300 shadow-[inset_0_2px_3px_rgba(0,0,0,0.35)]"
        style={{ top: SLOT_CENTER, width: SLOT_W, height: SLOT_H }}
      />
      <div className="h-full w-full p-8" style={{ paddingTop: SLOT_CENTER + SLOT_H / 2 + 20 }}>
        {children}
      </div>
      <FlipButton onClick={onFlip} label={back ? "Show front of card" : "Show back of card"} />
    </div>
  )
}
 
export default function Card({ front = null, back = null }) {
  const [flipped, setFlipped] = useState(false)
  const flip = () => setFlipped((f) => !f)
 
  return (
    <div style={{ width: CARD_W, height: CARD_H, perspective: 1000 }}>
      <div
        className="relative h-full w-full transition-transform duration-700 ease-in-out [transform-style:preserve-3d] motion-reduce:duration-0"
        style={{ transform: `rotateY(${flipped ? 180 : 0}deg)` }}
      >
        <Face visible={!flipped} onFlip={flip}>
          {front}
        </Face>
        <Face back visible={flipped} onFlip={flip}>
          {back}
        </Face>
      </div>
    </div>
  )
}
 