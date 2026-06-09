import { useAutoAnimate } from "@formkit/auto-animate/react"
import { useState } from "react"
import { useFiniteAutomate } from "../finite-automate/use-finite-automate"
import AccordionSection from "./AccordionSection"
import DictionaryWordsSection from "./DictionaryWordsSection"
import WordValidationSection from "./WordValidationSection"

export default function DictionaryPanel() {
  const [openPanel, setOpenPanel] = useState<"adicionar" | "validar" | null>("adicionar")
  const [addAccordionRef] = useAutoAnimate<HTMLDivElement>()
  const [validationAccordionRef] = useAutoAnimate<HTMLDivElement>()
  const [wordListRef] = useAutoAnimate<HTMLUListElement>()

  const { resetAll } = useFiniteAutomate()

  const togglePanel = (panel: "adicionar" | "validar") => {
    setOpenPanel((current) => (current === panel ? null : panel))
  }

  return (
    <aside className="border-b border-neutral-800 bg-neutral-950 lg:border-b-0 lg:border-r">
      <div className="flex h-full flex-col">
        <header className="h-44 border-b border-neutral-800 px-6 py-6 lg:px-8">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-xs uppercase tracking-[0.35em] text-neutral-500">Autômato finito</p>
              <h1 className="mt-2 text-3xl font-semibold tracking-tight text-neutral-50">
                Gerenciador de palavras
              </h1>
              <p className="mt-3 max-w-md text-sm leading-6 text-neutral-400">
                Adicione palavras ao dicionário, valide entradas em tempo real e mantenha a interface limpa,
                simples e fácil de entender.
              </p>
            </div>

            <button
              type="button"
              onClick={resetAll}
              className="shrink-0 border border-rose-500/40 bg-rose-500/10 px-3 py-2 text-xs uppercase tracking-[0.22em] text-rose-200 transition hover:border-rose-400 hover:bg-rose-500/20"
              aria-label="Resetar automato e limpar historico"
            >
              Resetar tudo
            </button>
          </div>
        </header>

        <div className="flex-1 space-y-4 overflow-y-auto p-6 lg:p-8">
          <AccordionSection
            eyebrow="Seção 1"
            title="Adicionar palavras ao dicionário"
            open={openPanel === "adicionar"}
            onToggle={() => togglePanel("adicionar")}
            contentRef={addAccordionRef}
          >
            <DictionaryWordsSection wordListRef={wordListRef} />
          </AccordionSection>

          <AccordionSection
            eyebrow="Seção 2"
            title="Validar palavra"
            open={openPanel === "validar"}
            onToggle={() => togglePanel("validar")}
            contentRef={validationAccordionRef}
          >
            <WordValidationSection />
          </AccordionSection>
        </div>
      </div>
    </aside>
  )
}
