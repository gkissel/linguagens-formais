import { useForm } from "@tanstack/react-form"
import { useFiniteAutomate } from "../finite-automate/use-finite-automate"
import { normalizeWord } from "../finite-automate/utils"

export default function WordValidationSection() {
  const { dictionary } = useFiniteAutomate()

  const validationForm = useForm({
    defaultValues: {
      word: "",
    },
    onSubmit: async () => {
      return
    },
  })

  return (
    <div className="space-y-4 px-4 py-4">
      <validationForm.Field name="word">
        {(field) => {
          const normalizedWord = normalizeWord(field.state.value)
          const isReady = normalizedWord.length > 0
          const isAccepted = isReady && dictionary.data.has(normalizedWord)

          return (
            <div className="space-y-3">
              <label htmlFor="validation-word" className="text-xs uppercase tracking-[0.25em] text-neutral-500">
                Palavra para validação
              </label>

              <input
                id="validation-word"
                type="text"
                autoComplete="off"
                spellCheck={false}
                autoCapitalize="none"
                autoCorrect="off"
                className="w-full border border-neutral-700 bg-neutral-950 px-4 py-3 text-base text-neutral-50 outline-none transition placeholder:text-neutral-600 focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400/40"
                placeholder="digite para validar"
                value={field.state.value}
                onChange={(event) => {
                  field.handleChange(normalizeWord(event.target.value))
                }}
              />

              <div
                className={`border px-4 py-3 text-sm ${
                  !isReady
                    ? "border-neutral-800 text-neutral-500"
                    : isAccepted
                      ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-200"
                      : "border-rose-500/40 bg-rose-500/10 text-rose-200"
                }`}
              >
                {!isReady
                  ? "Digite uma palavra para ver o resultado da validação."
                  : isAccepted
                    ? `“${normalizedWord}” está no dicionário.`
                    : `“${normalizedWord}” ainda não está no dicionário.`}
              </div>
            </div>
          )
        }}
      </validationForm.Field>
    </div>
  )
}
