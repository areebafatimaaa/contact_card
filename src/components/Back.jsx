import { IconArrowDiagonal, IconArrowRight, IconEmail } from "./Icons";

export default function Back(){
  const greeting = "Hi! I am Areeba"

  return (
    <div className="flex flex-col items-left justify-center gap-1.25 xl:gap-3 py-1">
            <span aria-label={greeting}
                  className="shadows-into-light-regular whitespace-nowrap text-[1.95rem] text-[#000000]">
              {[...greeting].map((ch, i) => (
                <span key={i} aria-hidden="true" className="letter" style={{ "--i": i }}>
                  {ch === " " ? "\u00A0" : ch}
                </span>
              ))}
            </span>
            <span className="font-mono text-[0.85rem] text-[#00007E]">I enjoy getting creative with how I use my degree to build stuff. I mainly focus on frontend without restricting myself to it: AI and backend are going to be the realms I explore next. Feel free to reach out!</span>
            <hr class="my-1.5 border-t border-[#000000]" />
            <div className="flex flex-col items-start  gap-0.5 pb-12">
              <a data-no-drag href="mailto:areebaf818@gmail.com"
                className="relative z-10 flex w-fit items-center gap-2 py-1 active:scale-95">
                <IconEmail/>
                <span className="font-mono text-[0.81rem] leading-none text-[#00007E]">areebaf818@gmail.com</span>
              </a>
              <a data-no-drag href="https://www.linkedin.com/in/areeba-fatimaaa" target="_blank" rel="noreferrer"
                className="relative z-10 flex w-fit items-center gap-2 py-1 active:scale-95">
                <IconArrowDiagonal/>
                <span className="font-mono text-[0.81rem] leading-none text-[#00007E]">Linkedin</span>
              </a>
              <a data-no-drag href="https://github.com/areebafatimaaa" target="_blank" rel="noreferrer"
                className="relative z-10 flex w-fit items-center gap-2 py-1 active:scale-95">
                <IconArrowDiagonal/>
                <span className="font-mono text-[0.81rem] leading-none text-[#00007E]">Github</span>
              </a>
            </div>
    </div>

  )
}
