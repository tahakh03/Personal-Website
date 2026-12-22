import type { ReactNode } from 'react'

export default function Section({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className="wrap pt-24 lg:pt-32">
      <h2 id={`${id}-title`} className="mb-10 font-display text-3xl font-semibold tracking-[-0.03em] lg:mb-14 lg:text-[2.5rem]">{title}</h2>
      {children}
    </section>
  )
}

export function Tags({ items }: { items: readonly string[] }) {
  return (
    <ul aria-label="Built with" className="mt-6 flex flex-wrap gap-x-5 gap-y-1 text-[0.9375rem] font-semibold text-explored">
      {items.map((item) => <li key={item}>{item}</li>)}
    </ul>
  )
}

/** A stretch of road with a street light at the start of it. */
export function Stop({ aside, children }: { aside: ReactNode; children: ReactNode }) {
  return (
    <div className="grid gap-x-12 gap-y-5 md:grid-cols-[13rem_minmax(0,1fr)]">
      <div>{aside}</div>
      <div className="relative border-l-2 border-road pb-2 pl-7 md:pl-10">
        <span aria-hidden="true" className="absolute top-1.5 -left-[9px] size-4 rounded-full bg-[#ffd9a8] shadow-[0_0_22px_7px_#ff9d3c]" />
        {children}
      </div>
    </div>
  )
}
