import { alphabet, type Alphabet, type Automaton, type AutomatonState, type StateTransitionKey } from "./types"

type AutomatonNode = {
  terminal: boolean
  transitions: Partial<Record<Alphabet, AutomatonNode>>
}

const alphabetSet = new Set<Alphabet>(alphabet)

const createNode = (): AutomatonNode => ({
  terminal: false,
  transitions: {},
})

const isAlphabetLetter = (value: string): value is Alphabet => alphabetSet.has(value as Alphabet)

const insertWordIntoAutomaton = (root: AutomatonNode, word: string) => {
  let currentNode = root

  for (const letter of Array.from(word) as Alphabet[]) {
    const nextNode = currentNode.transitions[letter] ?? createNode()
    currentNode.transitions[letter] = nextNode
    currentNode = nextNode
  }

  currentNode.terminal = true
}

const buildAutomatonGraph = (words: Iterable<string>) => {
  const root = createNode()

  for (const word of new Set(words)) {
    const isValidWord = Array.from(word).every(isAlphabetLetter)

    if (!isValidWord) {
      continue
    }

    insertWordIntoAutomaton(root, word)
  }

  return root
}

const indexAutomatonNodes = (root: AutomatonNode) => {
  const nodeToStateId = new WeakMap<AutomatonNode, StateTransitionKey>()
  const orderedNodes: AutomatonNode[] = []
  const queue: AutomatonNode[] = [root]

  while (queue.length > 0) {
    const currentNode = queue.shift()

    if (!currentNode || nodeToStateId.has(currentNode)) {
      continue
    }

    const stateId = `q${orderedNodes.length}` as StateTransitionKey
    nodeToStateId.set(currentNode, stateId)
    orderedNodes.push(currentNode)

    for (const letter of alphabet) {
      const childNode = currentNode.transitions[letter]

      if (childNode && !nodeToStateId.has(childNode)) {
        queue.push(childNode)
      }
    }
  }

  return { nodeToStateId, orderedNodes }
}

const mapNodesToStates = (root: AutomatonNode): Automaton => {
  const { nodeToStateId, orderedNodes } = indexAutomatonNodes(root)

  const states: AutomatonState[] = orderedNodes.map((node) => {
    const id = nodeToStateId.get(node) as StateTransitionKey
    const transitions: AutomatonState["transitions"] = {}

    for (const letter of alphabet) {
      const childNode = node.transitions[letter]

      if (!childNode) {
        continue
      }

      const nextStateId = nodeToStateId.get(childNode)

      if (nextStateId) {
        transitions[letter] = nextStateId
      }
    }

    return {
      id,
      accepting: node.terminal,
      transitions,
    }
  })

  return {
    initialState: "q0",
    states,
  }
}

export const buildFiniteAutomaton = (words: Iterable<string>): Automaton => {
  const automatonGraph = buildAutomatonGraph(words)

  return mapNodesToStates(automatonGraph)
}

export const validateWordWithAutomaton = (automaton: Automaton, word: string) => {
  const stateById = new Map(automaton.states.map((state) => [state.id, state]))
  let currentState = stateById.get(automaton.initialState)

  if (!currentState) {
    return false
  }

  for (const letter of Array.from(word)) {
    if (!isAlphabetLetter(letter)) {
      return false
    }

    const nextStateId = currentState.transitions[letter]

    if (!nextStateId) {
      return false
    }

    currentState = stateById.get(nextStateId)

    if (!currentState) {
      return false
    }
  }

  return currentState.accepting
}
