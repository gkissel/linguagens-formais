import { useCallback, useMemo, useState, type ReactNode } from "react"
import { buildFiniteAutomaton } from "./automaton"
import { FiniteAutomateContext, type FiniteAutomateContextValue } from "./store"

export function FiniteAutomateProvider({
  children,
  initialMinimal = false,
}: {
  children: ReactNode
  initialMinimal?: boolean
}) {
  const [dictionary, setDictionary] = useState<Set<string>>(() => new Set())
  const [minimal, setMinimal] = useState(initialMinimal)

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

  const toggleMinimal = useCallback(() => {
    setMinimal((current) => !current)
  }, [])

  const automaton = useMemo(() => buildFiniteAutomaton(dictionary, minimal), [dictionary, minimal])

  const value = useMemo<FiniteAutomateContextValue>(
    () => ({
      dictionary: { data: dictionary, addWordToDictionary, removeWordFromDictionary },
      automaton,
      minimal,
      toggleMinimal,
    }),
    [dictionary, addWordToDictionary, removeWordFromDictionary, automaton, minimal, toggleMinimal],
  )

  return <FiniteAutomateContext.Provider value={value}>{children}</FiniteAutomateContext.Provider>
}
