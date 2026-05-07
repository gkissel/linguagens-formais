import { useForm } from "@tanstack/react-form"
import type { Ref } from "react"
import { useFiniteAutomate } from "../finite-automate/use-finite-automate"
import { normalizeWord } from "../finite-automate/utils"

type DictionaryWordsSectionProps = {
  wordListRef: Ref<HTMLUListElement>
}

export default function DictionaryWordsSection({ wordListRef }: DictionaryWordsSectionProps) {
  const { dictionary } = useFiniteAutomate()

  const addWordForm = useForm({
    defaultValues: {
      word: "",
    },
    onSubmit: async () => {
      return
    },
  })

  const words = Array.from(dictionary.data)

  const commitWord = (value: string) => {
    const normalizedWord = normalizeWord(value)

    if (!normalizedWord) {
      return
    }

    dictionary.addWordToDictionary(normalizedWord)
    addWordForm.setFieldValue("word", "")
  }

  return (
    <div className="space-y-5 px-4 py-4">
      <addWordForm.Field name="word">
        {(field) => (
          <div className="space-y-3">
            <label htmlFor="word" className="text-xs uppercase tracking-[0.25em] text-neutral-500">
              Palavra
            </label>

            <input
              id="word"
              type="text"
              autoComplete="off"
              spellCheck={false}
              autoCapitalize="none"
              autoCorrect="off"
              className="w-full border border-neutral-700 bg-neutral-950 px-4 py-3 text-base text-neutral-50 outline-none transition placeholder:text-neutral-600 focus:border-emerald-400 focus:ring-1 focus:ring-emerald-400/40"
              placeholder="digite aqui"
              value={field.state.value}
              onChange={(event) => {
                field.handleChange(normalizeWord(event.target.value))
              }}
              onKeyDown={(event) => {
                if (event.key !== " " && event.key !== "Enter") {
                  return
                }

                event.preventDefault()
                commitWord(field.state.value)
              }}
            />

            <div className="flex flex-wrap gap-2 text-xs text-neutral-500">
              <span className="border border-neutral-800 px-2 py-1">espaço = salvar</span>
              <span className="border border-neutral-800 px-2 py-1">enter = salvar</span>
              <span className="border border-neutral-800 px-2 py-1">somente a-z</span>
            </div>
          </div>
        )}
      </addWordForm.Field>

      <div className="border-t border-neutral-800 pt-4">
        <div className="flex items-center justify-between gap-4">
          <h3 className="text-xs uppercase tracking-[0.25em] text-neutral-500">Palavras armazenadas</h3>
          <span className="text-xs uppercase tracking-[0.25em] text-neutral-500">
            {words.length} item{words.length === 1 ? "" : "s"}
          </span>
        </div>

        <ul ref={wordListRef} className="mt-3 border border-neutral-800 bg-neutral-950">
          {words.length === 0 ? (
            <li className="px-4 py-5 text-sm text-neutral-500">Nenhuma palavra foi adicionada ainda.</li>
          ) : (
            words.map((word, index) => (
              <li
                key={word}
                className="flex items-center justify-between gap-4 border-b border-neutral-800 px-4 py-3 last:border-b-0"
              >
                <div className="flex items-center gap-3">
                  <span className="font-mono text-xs text-neutral-500">{String(index + 1).padStart(2, "0")}</span>
                  <span className="text-sm text-neutral-100">{word}</span>
                </div>

                <button
                  type="button"
                  onClick={() => dictionary.removeWordFromDictionary(word)}
                  className="border border-neutral-700 px-3 py-2 text-xs uppercase text-neutral-400 transition hover:border-rose-400 hover:text-rose-300"
                >
                  <span className="text-xs flex items-center">
                  Remover
                  </span>
                </button>
              </li>
            ))
          )}
        </ul>
      </div>
    </div>
  )
}
