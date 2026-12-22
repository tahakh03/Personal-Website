import type { ReactNode } from 'react'

export default function Section({ id, title, intro, children }: {
  id: string
  title: string
  intro?: string
  children: ReactNode
}) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className="border-t border-line py-20 sm:py-24">
      <div className="wrap">
        <h2 id={`${id}-title`} className="text-3xl font-bold tracking-[-0.025em] sm:text-4xl">{title}</h2>
        {intro && <p className="mt-3 max-w-[60ch] text-lg text-muted">{intro}</p>}
        <div className="mt-10">{children}</div>
      </div>
    </section>
  )
}

export function Tags({ items }: { items: readonly string[] }) {
  return (
    <ul className="flex flex-wrap gap-1.5">
      {items.map((item) => <li key={item} className="tag">{item}</li>)}
    </ul>
  )
}
