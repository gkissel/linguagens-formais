import { createContext } from "react"
import type { Automaton } from "./types"

export type FiniteAutomateContextValue = {
  dictionary: {
    data: Set<string>
    addWordToDictionary: (word: string) => void
    removeWordFromDictionary: (word: string) => void
  }
  automaton: Automaton
  minimal: boolean
  toggleMinimal: () => void
}

export const FiniteAutomateContext = createContext<FiniteAutomateContextValue | null>(null)
