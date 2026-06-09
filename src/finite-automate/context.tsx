import { useCallback, useMemo, useState, type ReactNode } from "react"
import { buildFiniteAutomaton } from "./automaton"
import {
  FiniteAutomateContext,
  type FiniteAutomateContextValue,
  type ValidationHistoryItem,
  type WalkState,
} from "./store"

const EMPTY_WALK: WalkState = {
  currentStateId: null,
  steps: [],
  word: "",
  validationResult: null,
}

const MAX_HISTORY_ITEMS = 6

export function FiniteAutomateProvider({ children }: { children: ReactNode }) {
  const [dictionary, setDictionary] = useState<Set<string>>(() => new Set())
  const [walkState, setWalkState] = useState<WalkState>(EMPTY_WALK)
  const [validationHistory, setValidationHistory] = useState<ValidationHistoryItem[]>([])

  const addWordToDictionary = useCallback((word: string) => {
    setDictionary((currentDictionary) => {
      const nextDictionary = new Set(currentDictionary)
      nextDictionary.add(word)
      return nextDictionary
    })
  }, [])

  const removeWordFromDictionary = useCallback((word: string) => {
    setDictionary((currentDictionary) => {
      const nextDictionary = new Set(currentDictionary)
      nextDictionary.delete(word)
      return nextDictionary
    })
  }, [])

  const registerValidationResult = useCallback((item: ValidationHistoryItem) => {
    setValidationHistory((currentHistory) => [item, ...currentHistory].slice(0, MAX_HISTORY_ITEMS))
  }, [])

  const resetAll = useCallback(() => {
    setDictionary(new Set())
    setWalkState(EMPTY_WALK)
    setValidationHistory([])
  }, [])

  const automaton = useMemo(() => buildFiniteAutomaton(dictionary), [dictionary])

  const value = useMemo<FiniteAutomateContextValue>(
    () => ({
      dictionary: { data: dictionary, addWordToDictionary, removeWordFromDictionary },
      automaton,
      walkState,
      setWalkState,
      validationHistory,
      registerValidationResult,
      resetAll,
    }),
    [
      dictionary,
      addWordToDictionary,
      removeWordFromDictionary,
      automaton,
      walkState,
      validationHistory,
      registerValidationResult,
      resetAll,
    ],
  )

  return <FiniteAutomateContext.Provider value={value}>{children}</FiniteAutomateContext.Provider>
}
