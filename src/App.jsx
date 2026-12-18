import Back from "./components/Back"
import Card from "./components/Card"
import Front from "./components/Front"
import Lanyard from "./components/Lanyard"

function App() {
  return (
    <main className="min-h-screen gridBg">
      <Lanyard>
        <Card front={<Front/>} back={<Back/>}>
          
        </Card>
      </Lanyard>
    </main>
  )
}

export default App

