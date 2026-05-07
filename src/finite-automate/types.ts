export const alphabet = ["a", "b", "c", "d", "e", "f", "g", "h", "i", "j", "k", "l", "m", "n", "o", "p", "q", "r", "s", "t", "u", "v", "w", "x", "y", "z"] as const

export type Alphabet = (typeof alphabet)[number]

export type Word<T extends string> = T extends `${infer Char}${infer Rest}`
  ? Char extends Alphabet
    ? Word<Rest>
    : never
  : T

export type StateTransitionKey = `q${number}`

export type StateTransition = Partial<Record<Alphabet, StateTransitionKey>>

export type AutomatonState = {
  id: StateTransitionKey
  accepting: boolean
  transitions: StateTransition
}

export type Automaton = {
  minimal: boolean
  initialState: StateTransitionKey
  states: AutomatonState[]
}
