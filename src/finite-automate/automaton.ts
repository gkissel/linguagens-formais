import { alphabet, type Alphabet, type Automaton, type AutomatonState, type StateTransitionKey } from "./types"

type AutomatonNode = {
  terminal: boolean
  transitions: Partial<Record<Alphabet, AutomatonNode>>
}

type CanonicalNode = {
  node: AutomatonNode
  signature: string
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

const getCanonicalNode = (
  node: AutomatonNode,
  memo: WeakMap<AutomatonNode, CanonicalNode>,
  canonicalBySignature: Map<string, AutomatonNode>,
): CanonicalNode => {
  const cached = memo.get(node)

  if (cached) {
    return cached
  }

  const transitions: Array<[Alphabet, CanonicalNode]> = []

  for (const letter of alphabet) {
    const childNode = node.transitions[letter]

    if (childNode) {
      transitions.push([letter, getCanonicalNode(childNode, memo, canonicalBySignature)])
    }
  }

  const signature = [node.terminal ? "1" : "0", ...transitions.map(([letter, result]) => `${letter}:${result.signature}`)].join("|")
  const existingNode = canonicalBySignature.get(signature)

  if (existingNode) {
    const result = { node: existingNode, signature }
    memo.set(node, result)
    return result
  }

  const canonicalNode = createNode()
  canonicalNode.terminal = node.terminal

  for (const [letter, result] of transitions) {
    canonicalNode.transitions[letter] = result.node
  }

  canonicalBySignature.set(signature, canonicalNode)

  const result = { node: canonicalNode, signature }
  memo.set(node, result)
  return result
}

const minimizeAutomatonGraph = (root: AutomatonNode) => {
  const memo = new WeakMap<AutomatonNode, CanonicalNode>()
  const canonicalBySignature = new Map<string, AutomatonNode>()

  return getCanonicalNode(root, memo, canonicalBySignature).node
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

const mapNodesToStates = (root: AutomatonNode, minimal: boolean): Automaton => {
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
    minimal,
    initialState: "q0",
    states,
  }
}

export const buildFiniteAutomaton = (words: Iterable<string>, minimal = false): Automaton => {
  const automatonGraph = buildAutomatonGraph(words)
  const normalizedGraph = minimal ? minimizeAutomatonGraph(automatonGraph) : automatonGraph

  return mapNodesToStates(normalizedGraph, minimal)
}
