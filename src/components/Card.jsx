import { useState, useEffect } from "react"
import { IconArrowRight } from "./Icons"
 
// ---- single source of truth for the card + clip layout (Lanyard.jsx reads these) ----
export const CARD_W = 280
export const CARD_H = 400

export const CLIP_W = 33 // metal clip width
export const CLIP_H = 50 // metal clip height, from the strap attach point (its top) down to the tip of its tongue
export const SLOT_W = CLIP_W + 24 // punched slot is a bit wider than the clip
export const SLOT_H = 14
export const SLOT_CENTER = 16 // distance from the card's top edge to the centre of the slot
// The clip's tongue ends in the middle of the slot, so the card hangs CLIP_H - SLOT_CENTER px below the clip's top.
// Change any value above and the card (and the strap attach point) moves to match. Don't hard-code SLOT_Y.
export const SLOT_Y = SLOT_CENTER - CLIP_H // card-local y of the strap attach point (negative = above the card)

function FlipButton({ onClick, label , flipped}) {
  return (
    <button
      type="button"
      data-no-drag
      aria-label={label}
      onClick={onClick}
      className={`absolute bottom-3 ${!flipped? `left-1/2 -translate-x-1/2`:`bottom-4 right-5`} flex items-center gap-1.5
                cursor-pointer text-[#00007E] transition
                hover:scale-105 focus-visible:outline-2
                focus-visible:outline-offset-2
                focus-visible:outline-indigo-500 active:scale-95`}
    >
      {!flipped? 
        <div className="flex flex-col items-center gap-1">
          <div className="flex h-5.5 items-stretch gap-[2px]">
            {[2,1,3,1,2,1,4,1,2,3,1,2,1,3,2,1,4,1,2,1,4,1,2,3,1,2,1,3,1,2,1,4,1].map((w,i) => (
              <span key={i} className="bg-[#00007E]" style={{width: `${w}px`}} />
            ))}
          </div>
          <span className="text-[8px] tracking-[2.5px] text-[#00007E]">
            tap to see more
          </span>
        </div>
      :
      <div className="right-4 flex gap-2 items-center">
        <span className="text-[9.7px] font-mono tracking-[1px] whitespace-nowrap">tap to flip</span>
        <IconArrowRight className="size-3 shrink-0" />
      </div>
      }
      
    </button>
  )
}
 
function Face({ back = false, visible, onFlip, children }) {
  const [active, setActive] = useState(visible)

  useEffect(() => {
    if (visible) { setActive(true); return }          // turn on instantly
    const t = setTimeout(() => setActive(false), 750) // turn off after the flip (700ms) ends
    return () => clearTimeout(t)
  }, [visible])

  return (
    <div
      aria-hidden={!visible}
      className="absolute inset-0 overflow-hidden rounded-2xl bg-[#FCFCFC] ring-1 ring-black/10 [backface-visibility:hidden]"
      style={back ? { transform: "rotateY(180deg)" } : undefined}
    >
      {/* punched slot the clip's tongue goes through */}
      <div
        className="absolute left-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-stone-300 shadow-[inset_0_2px_3px_rgba(0,0,0,0.35)]"
        style={{ top: SLOT_CENTER, width: SLOT_W, height: SLOT_H }}
      />
      <div data-active={String(active)} className="h-full w-full p-7" style={{ paddingTop: SLOT_CENTER + SLOT_H / 2 + 10 }}>
        {children}
      </div>
      <FlipButton onClick={onFlip} label={back ? "Show front of card" : "Show back of card"} flipped={back}/>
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
 