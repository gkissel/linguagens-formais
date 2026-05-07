import {
  createColumnHelper,
  flexRender,
  getCoreRowModel,
  useReactTable,
} from "@tanstack/react-table"
import { useMemo, useState } from "react"
import { alphabet, type AutomatonState } from "../finite-automate/types"
import { useFiniteAutomate } from "../finite-automate/use-finite-automate"

const toggleButtonClassName =
  "inline-flex h-9 items-center border border-neutral-700 bg-neutral-950 px-3 text-xs uppercase tracking-[0.2em] text-neutral-300 transition hover:border-neutral-500 hover:text-neutral-100"

export default function AutomatonShell() {
  const { automaton, dictionary, minimal, toggleMinimal } = useFiniteAutomate()
  const [hideEmptyLetters, setHideEmptyLetters] = useState(false)

  const acceptingStates = automaton.states.filter((state) => state.accepting).map((state) => state.id)
  const columnHelper = useMemo(() => createColumnHelper<AutomatonState>(), [])

  const visibleLetters = useMemo(() => {
    if (!hideEmptyLetters) {
      return alphabet
    }

    return alphabet.filter((letter) => automaton.states.some((state) => state.transitions[letter] !== undefined))
  }, [automaton.states, hideEmptyLetters])

  const columns = useMemo(() => {
    return [
      columnHelper.accessor("id", {
        header: "Estado",
        cell: (info) => {
          const state = info.row.original

          return (
            <div className="space-y-1">
              <div className="font-mono text-sm text-neutral-100">
                {info.getValue()}
                {state.accepting ? <span className="text-emerald-300"> • final</span> : null}
                {state.id === automaton.initialState ? <span className="text-cyan-300"> • inicial</span> : null}
              </div>
              <div className="text-xs uppercase tracking-[0.25em] text-neutral-500">
                {Object.keys(state.transitions).length} transição(ões)
              </div>
            </div>
          )
        },
      }),
      ...visibleLetters.map((letter) =>
        columnHelper.accessor((row) => row.transitions[letter] ?? "", {
          id: letter,
          header: letter,
          cell: (info) => {
            const nextState = info.getValue()

            return nextState ? (
              <span className="font-mono text-sm text-neutral-200">{nextState}</span>
            ) : (
              <span className="text-neutral-600">—</span>
            )
          },
        }),
      ),
    ]
  }, [automaton.initialState, columnHelper, visibleLetters])

  const table = useReactTable({
    data: automaton.states,
    columns,
    getCoreRowModel: getCoreRowModel(),
  })

  return (
    <section className="flex min-h-0 flex-col bg-neutral-950">
      <header className="h-44 border-b border-neutral-800 px-6 py-6 lg:px-8">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-xs uppercase tracking-[0.35em] text-neutral-500">Autômato</p>
            <h2 className="mt-2 text-2xl font-semibold tracking-tight text-neutral-50">
              {minimal ? "Minimal Automaton Finite" : "Automaton Finite"}
            </h2>
          </div>

          <div className="flex flex-wrap justify-end gap-2">
            <button type="button" onClick={toggleMinimal} className={toggleButtonClassName}>
              {minimal ? "Desativar mínimo" : "Ativar mínimo"}
            </button>

            <button
              type="button"
              onClick={() => setHideEmptyLetters((current) => !current)}
              className={toggleButtonClassName}
            >
              {hideEmptyLetters ? "Mostrar letras vazias" : "Ocultar letras vazias"}
            </button>
          </div>
        </div>

        <div className="mt-3 flex flex-wrap gap-2 text-xs uppercase tracking-[0.25em] text-neutral-500">
          <span className="border border-neutral-800 px-2 py-1">{dictionary.data.size} palavra(s)</span>
          <span className="border border-neutral-800 px-2 py-1">{automaton.states.length} estado(s)</span>
          <span className="border border-neutral-800 px-2 py-1">{minimal ? "modo mínimo" : "modo automato"}</span>
          <span className="border border-neutral-800 px-2 py-1">
            {hideEmptyLetters ? "letras vazias ocultas" : "todas as letras visíveis"}
          </span>
        </div>
        <p className="mt-3 max-w-2xl text-sm leading-6 text-neutral-400">
          As transições são mostradas em tabela, com uma linha para cada estado.
        </p>
      </header>

      <div className="min-h-0 flex-1 overflow-y-auto p-6 lg:p-8">
        <div className="space-y-4 border border-neutral-800 bg-neutral-900 p-4 lg:p-6">
          <div className="flex flex-wrap gap-3 border-b border-neutral-800 pb-4 text-sm text-neutral-400">
            <span>
              Estado inicial: <strong className="text-neutral-100">{automaton.initialState}</strong>
            </span>
            <span>
              Estados finais: <strong className="text-neutral-100">{acceptingStates.length}</strong>
            </span>
            <span>
              Letras visíveis: <strong className="text-neutral-100">{visibleLetters.length}</strong>
            </span>
          </div>

          <div className="overflow-x-auto border border-neutral-800 bg-neutral-950">
            <table className="min-w-full border-collapse text-left">
              <thead className="bg-neutral-950">
                {table.getHeaderGroups().map((headerGroup) => (
                  <tr key={headerGroup.id}>
                    {headerGroup.headers.map((header) => (
                      <th
                        key={header.id}
                        className="border-b border-neutral-800 px-3 py-3 text-xs uppercase tracking-[0.25em] text-neutral-400"
                      >
                        {header.isPlaceholder
                          ? null
                          : flexRender(header.column.columnDef.header, header.getContext())}
                      </th>
                    ))}
                  </tr>
                ))}
              </thead>

              <tbody>
                {table.getRowModel().rows.map((row) => (
                  <tr key={row.id} className="border-b border-neutral-800 last:border-b-0">
                    {row.getVisibleCells().map((cell) => (
                      <td key={cell.id} className="border-r border-neutral-800 px-3 py-3 align-top last:border-r-0">
                        {flexRender(cell.column.columnDef.cell, cell.getContext())}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </section>
  )
}
