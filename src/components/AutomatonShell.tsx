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
  "inline-flex h-7 items-center border border-neutral-700 px-2.5 text-[0.65rem] uppercase tracking-[0.16em] text-neutral-300 transition hover:border-neutral-500 hover:text-neutral-100"

export default function AutomatonShell() {
  const { automaton, walkState } = useFiniteAutomate()
  const [hideEmptyLetters, setHideEmptyLetters] = useState(false)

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
      <header className="flex h-14 items-center justify-between border-b border-neutral-800 px-4 lg:px-6">
        <h2 className="text-base font-semibold tracking-tight text-neutral-50">Autômato</h2>

        <button
          type="button"
          onClick={() => setHideEmptyLetters((current) => !current)}
          className={toggleButtonClassName}
          aria-label="Mostrar ou ocultar letras nao utilizadas na tabela"
          aria-pressed={hideEmptyLetters}
        >
          {hideEmptyLetters ? "Mostrar letras nao usadas" : "Ocultar letras nao usadas"}
        </button>
      </header>

      <div className="min-h-0 flex-1 overflow-y-auto p-4 lg:p-6">
        <div className="overflow-x-auto">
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
                <tr
                  key={row.id}
                  className={`border-b border-neutral-800 last:border-b-0 transition-colors ${
                    walkState.currentStateId === row.original.id
                      ? "bg-cyan-500/8"
                      : ""
                  }`}
                >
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
    </section>
  )
}
