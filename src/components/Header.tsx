import { useEffect, useState } from 'react'
import { links } from '../content'

const sections = [
  ['experience', 'Experience'],
  ['projects', 'Projects'],
  ['education', 'Education'],
  ['contact', 'Contact'],
] as const

export default function Header() {
  const [current, setCurrent] = useState('')
  const [solid, setSolid] = useState(false)
  useEffect(() => {
    const update = () => {
      setSolid(scrollY > 40)
      const atEnd = scrollY > 40 && innerHeight + scrollY >= document.documentElement.scrollHeight - 4
      const passed = sections.filter(([id]) => document.getElementById(id)!.getBoundingClientRect().top < innerHeight * 0.4)
      setCurrent(atEnd ? 'contact' : (passed.at(-1)?.[0] ?? ''))
    }
    update()
    addEventListener('scroll', update, { passive: true })
    addEventListener('resize', update)
    return () => {
      removeEventListener('scroll', update)
      removeEventListener('resize', update)
    }
  }, [])

  return (
    <header className={`fixed inset-x-0 top-0 z-20 transition-colors duration-300 ${solid ? 'bg-page/92 backdrop-blur-md' : ''}`}>
      <div className="wrap flex h-16 items-center gap-1 text-[0.9375rem] font-semibold">
        <a href="#top" className="mr-auto hidden py-3 font-display text-base tracking-[-0.03em] sm:block">Taha Khuwaja</a>
        <nav aria-label="Sections" className="max-sm:-ml-2.5 max-sm:flex-1">
          <ul className="flex max-sm:justify-between">
            {sections.map(([id, name]) => (
              <li key={id} className={id === 'contact' ? 'hidden sm:block' : ''}>
                <a href={`#${id}`} aria-current={current === id || undefined} className="block px-2.5 py-3 text-ink/75 transition-colors hover:text-ink aria-[current]:text-explored sm:px-3.5">
                  {name}
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <a href={links.resume} className="ml-2 rounded-md bg-explored px-4 py-2 text-page transition-colors hover:bg-ink">Resume</a>
      </div>
    </header>
  )
}
