import { useCallback, useMemo, useState, type ReactNode } from "react"
import { buildFiniteAutomaton } from "./automaton"
import { FiniteAutomateContext, type FiniteAutomateContextValue, type WalkState } from "./store"

const EMPTY_WALK: WalkState = {
  currentStateId: null,
  steps: [],
  word: "",
  validationResult: null,
}

export function FiniteAutomateProvider({ children }: { children: ReactNode }) {
  const [dictionary, setDictionary] = useState<Set<string>>(() => new Set())
  const [walkState, setWalkState] = useState<WalkState>(EMPTY_WALK)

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

  const automaton = useMemo(() => buildFiniteAutomaton(dictionary), [dictionary])

  const value = useMemo<FiniteAutomateContextValue>(
    () => ({
      dictionary: { data: dictionary, addWordToDictionary, removeWordFromDictionary },
      automaton,
      walkState,
      setWalkState,
    }),
    [dictionary, addWordToDictionary, removeWordFromDictionary, automaton, walkState],
  )

  return <FiniteAutomateContext.Provider value={value}>{children}</FiniteAutomateContext.Provider>
}
