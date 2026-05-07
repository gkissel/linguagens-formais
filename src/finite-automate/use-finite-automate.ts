import { useContext } from "react"
import { FiniteAutomateContext } from "./store"

export function useFiniteAutomate() {
  const context = useContext(FiniteAutomateContext)

  if (!context) {
    throw new Error("useFiniteAutomate deve ser usado dentro de FiniteAutomateProvider")
  }

  return context
}
