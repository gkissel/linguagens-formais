import AutomatonShell from "./components/AutomatonShell"
import DictionaryPanel from "./components/DictionaryPanel"

export default function App() {
  return (
    <main className="min-h-screen bg-neutral-950 text-neutral-100">
      <div className="grid min-h-screen lg:grid-cols-[minmax(26rem,36rem)_1fr]">
        <DictionaryPanel />
        <AutomatonShell />
      </div>
    </main>
  )
}
