import { createContext } from "react"
import type { Automaton, StateTransitionKey } from "./types"

export type WalkStep = {
  letter: string
  fromState: StateTransitionKey
  toState: StateTransitionKey | null
  isValid: boolean
}

export type WalkState = {
  currentStateId: StateTransitionKey | null
  steps: WalkStep[]
  word: string
  validationResult: "valid" | "invalid" | null
}

export type FiniteAutomateContextValue = {
  dictionary: {
    data: Set<string>
    addWordToDictionary: (word: string) => void
    removeWordFromDictionary: (word: string) => void
  }
  automaton: Automaton
  walkState: WalkState
  setWalkState: (state: WalkState) => void
}

export const FiniteAutomateContext = createContext<FiniteAutomateContextValue | null>(null)
