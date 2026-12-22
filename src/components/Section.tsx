import type { ReactNode } from 'react'

export default function Section({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  return (
    <section id={id} aria-labelledby={`${id}-title`}>
      <h2 id={`${id}-title`} className="mb-7 border-b border-line pb-3 text-2xl font-bold tracking-[-0.02em]">{title}</h2>
      {children}
    </section>
  )
}

export function Tags({ items }: { items: readonly string[] }) {
  return (
    <ul className="flex flex-wrap gap-1.5" aria-label="Built with">
      {items.map((item) => (
        <li key={item} className="rounded-md bg-explored/12 px-2 py-0.5 text-[0.8125rem] font-medium text-tag">{item}</li>
      ))}
    </ul>
  )
}
