import { useCallback, useRef } from "react"
import { useFiniteAutomate } from "../finite-automate/use-finite-automate"
import type { Alphabet } from "../finite-automate/types"
import type { WalkStep } from "../finite-automate/store"
import { normalizeWord } from "../finite-automate/utils"

export default function WordValidationSection() {
  const { automaton, walkState, setWalkState, validationHistory, registerValidationResult } = useFiniteAutomate()
  const inputRef = useRef<HTMLInputElement>(null)

  const handleChange = useCallback(
    (value: string) => {
      const normalized = normalizeWord(value)

      if (!normalized) {
        setWalkState({
          currentStateId: null,
          steps: [],
          word: "",
          validationResult: null,
        })
        return
      }

      const stateById = new Map(automaton.states.map((s) => [s.id, s]))
      const steps: WalkStep[] = []
      let currentId = automaton.initialState

      for (const letter of normalized) {
        const currentState = stateById.get(currentId)

        if (!currentState) {
          steps.push({
            letter,
            fromState: currentId,
            toState: null,
            isValid: false,
          })
          break
        }

        const nextStateId = currentState.transitions[letter as Alphabet]

        if (!nextStateId) {
          steps.push({
            letter,
            fromState: currentId,
            toState: null,
            isValid: false,
          })
          break
        }

        steps.push({
          letter,
          fromState: currentId,
          toState: nextStateId,
          isValid: true,
        })

        currentId = nextStateId
      }

      setWalkState({
        currentStateId: currentId,
        steps,
        word: normalized,
        validationResult: null,
      })
    },
    [automaton, setWalkState],
  )

  const handleValidate = useCallback(() => {
    if (!walkState.word) return

    const allTransitionsValid = walkState.steps.length > 0 && walkState.steps.every((s) => s.isValid)
    const finalStateIsAccepting =
      allTransitionsValid &&
      automaton.states.some((s) => s.id === walkState.currentStateId && s.accepting)
    const result = allTransitionsValid && finalStateIsAccepting ? "valid" : "invalid"

    setWalkState({
      ...walkState,
      validationResult: result,
    })

    registerValidationResult({
      word: walkState.word,
      result,
    })
  }, [walkState, automaton, setWalkState, registerValidationResult])

  return (
    <div className="space-y-4 px-4 py-4">
      <div className="space-y-3">
        <label htmlFor="validation-word" className="text-xs uppercase tracking-[0.25em] text-neutral-500">
          Palavra para validação
        </label>

        <input
          ref={inputRef}
          id="validation-word"
          type="text"
          autoComplete="off"
          spellCheck={false}
          autoCapitalize="none"
          autoCorrect="off"
          className="w-full border border-neutral-700 bg-neutral-950 px-4 py-3 text-base text-neutral-50 outline-none transition placeholder:text-neutral-600 focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400/40"
          placeholder="digite para validar"
          value={walkState.word}
          onChange={(event) => handleChange(event.target.value)}
          onKeyDown={(event) => {
            if (event.key !== " " && event.key !== "Enter") return
            event.preventDefault()
            handleValidate()
          }}
        />

        <div className="flex flex-wrap gap-2 text-xs text-neutral-500">
          <span className="border border-neutral-800 px-2 py-1">espaço = validar</span>
          <span className="border border-neutral-800 px-2 py-1">enter = validar</span>
          <span className="border border-neutral-800 px-2 py-1">somente a-z</span>
        </div>
      </div>

      {/* Walk path */}
      {walkState.steps.length > 0 && (
        <div className="space-y-3 pt-2">
          <p className="text-xs uppercase tracking-[0.25em] text-neutral-500">Percorrendo autômato</p>

          <div className="flex flex-wrap items-center gap-1.5 font-mono text-sm">
            <StateBadge id={walkState.steps[0].fromState} isActive={walkState.steps.length === 1} />

            {walkState.steps.map((step, index) => {
              const isLast = index === walkState.steps.length - 1

              return (
                <span key={index} className="flex items-center gap-1.5">
                  <Arrow valid={step.isValid} label={step.letter} />
                  {step.toState ? (
                    <StateBadge id={step.toState} isActive={isLast} />
                  ) : (
                    <span className="rounded border border-rose-500/50 bg-rose-500/15 px-2 py-0.5 text-xs text-rose-300">
                      ∅
                    </span>
                  )}
                </span>
              )
            })}
          </div>
        </div>
      )}

      {/* Resultado da validação (só após Enter/Espaço) */}
      {walkState.validationResult && (
        <div
          className={`border px-4 py-3 text-sm ${
            walkState.validationResult === "valid"
              ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-200"
              : "border-rose-500/40 bg-rose-500/10 text-rose-200"
          }`}
        >
          {walkState.validationResult === "valid"
            ? `"${walkState.word}" foi aceita pelo autômato.`
            : `"${walkState.word}" foi rejeitada pelo autômato.`}
        </div>
      )}

      {walkState.word && !walkState.validationResult && (
        <p className="text-xs text-neutral-500">
          Pressione <kbd className="rounded border border-neutral-700 px-1.5 py-0.5 font-mono text-neutral-400">Enter</kbd>{" "}
          ou <kbd className="rounded border border-neutral-700 px-1.5 py-0.5 font-mono text-neutral-400">Espaço</kbd> para
          confirmar a validação.
        </p>
      )}

      <div className="space-y-3 border-t border-neutral-800 pt-4">
        <div className="flex items-center justify-between gap-4">
          <p className="text-xs uppercase tracking-[0.25em] text-neutral-500">Histórico recente</p>
          <span className="text-xs uppercase tracking-[0.25em] text-neutral-500">
            {validationHistory.length} item{validationHistory.length === 1 ? "" : "s"}
          </span>
        </div>

        {validationHistory.length === 0 ? (
          <p className="text-sm text-neutral-500">Nenhuma validação foi feita ainda.</p>
        ) : (
          <ul className="space-y-2">
            {validationHistory.map((item, index) => (
              <li
                key={`${item.word}-${index}`}
                className={`flex items-center justify-between gap-4 border px-3 py-2 text-sm ${
                  item.result === "valid"
                    ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-200"
                    : "border-rose-500/30 bg-rose-500/10 text-rose-200"
                }`}
              >
                <span className="font-mono">{item.word}</span>
                <span className="text-xs uppercase tracking-[0.25em]">
                  {item.result === "valid" ? "válida" : "inválida"}
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  )
}

/* ─── Sub-components ─── */

function StateBadge({ id, isActive }: { id: string; isActive: boolean }) {
  return (
    <span
      className={`inline-flex items-center rounded border px-2 py-0.5 text-xs font-mono transition-colors ${
        isActive
          ? "border-cyan-500/60 bg-cyan-500/15 text-cyan-200 ring-1 ring-cyan-500/30"
          : "border-neutral-700 bg-neutral-900 text-neutral-300"
      }`}
    >
      {id}
    </span>
  )
}

function Arrow({ valid, label }: { valid: boolean; label: string }) {
  return (
    <span
      className={`inline-flex items-center gap-0.5 text-xs font-mono transition-colors ${
        valid ? "text-emerald-400" : "text-rose-400"
      }`}
    >
      <span className="text-[10px] uppercase tracking-wider">{label}</span>
      <span className="text-lg leading-none">→</span>
    </span>
  )
}
