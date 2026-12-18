export default function Front(){
  return (
    <div className="flex flex-col items-center justify-center">
        <img src="/avatar.png"/>
        <div className="flex flex-col items-center gap-3 py-2.5">
            <span className="shadows-into-light-regular text-3xl text-[#00007E] inline-block px-3 pb-0 border-b-1 border-black">Areeba Fatima</span>
            <span className="font-mono text-xs text-[#00007E]">Year 2 CS Student @ CityUHK</span>
        </div>
    </div>
  )
}
