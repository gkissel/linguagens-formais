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

export type ValidationHistoryItem = {
  word: string
  result: "valid" | "invalid"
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
  validationHistory: ValidationHistoryItem[]
  registerValidationResult: (item: ValidationHistoryItem) => void
  resetAll: () => void
}

export const FiniteAutomateContext = createContext<FiniteAutomateContextValue | null>(null)
