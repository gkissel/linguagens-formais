import type { ReactNode, Ref } from "react"

type AccordionSectionProps = {
  eyebrow: string
  title: string
  open: boolean
  onToggle: () => void
  contentRef: Ref<HTMLDivElement>
  children: ReactNode
}

export default function AccordionSection({
  eyebrow,
  title,
  open,
  onToggle,
  contentRef,
  children,
}: AccordionSectionProps) {
  return (
    <section className="border border-neutral-800 bg-neutral-900">
      <button
        type="button"
        onClick={onToggle}
        className="flex w-full items-center justify-between gap-4 border-b border-neutral-800 px-4 py-4 text-left transition hover:bg-neutral-800/40"
        aria-expanded={open}
      >
        <div>
          <p className="text-xs uppercase tracking-[0.25em] text-neutral-500">{eyebrow}</p>
          <h2 className="mt-1 text-base font-medium text-neutral-100">{title}</h2>
        </div>
        <span className="text-xl text-neutral-500">{open ? "−" : "+"}</span>
      </button>

      <div
        ref={contentRef}
        aria-hidden={!open}
        className={`grid overflow-hidden transition-[grid-template-rows,opacity] duration-300 ease-out motion-reduce:transition-none ${
          open ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
        }`}
      >
        <div className="min-h-0 overflow-hidden">
          <div className={`space-y-5 px-4 py-4 ${open ? "pointer-events-auto" : "pointer-events-none"}`}>
            {children}
          </div>
        </div>
      </div>
    </section>
  )
}
