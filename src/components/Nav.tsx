import { useEffect, useState } from 'react'
import { links } from '../content'
import { MoonIcon, SunIcon } from './icons'

const sections = [
  ['projects', 'Projects'],
  ['experience', 'Experience'],
  ['skills', 'Skills'],
  ['contact', 'Contact'],
] as const

export default function Nav() {
  const [current, setCurrent] = useState('')
  const [dark, setDark] = useState(() => document.documentElement.dataset.theme === 'dark')

  // Highlight whichever section is crossing the upper part of the screen.
  useEffect(() => {
    const seen = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          setCurrent((id) => (entry.isIntersecting ? entry.target.id : id === entry.target.id ? '' : id))
        }
      },
      { rootMargin: '-30% 0px -69% 0px' },
    )
    sections.forEach(([id]) => seen.observe(document.getElementById(id)!))
    return () => seen.disconnect()
  }, [])

  const toggleTheme = () => {
    const next = dark ? 'light' : 'dark'
    document.documentElement.dataset.theme = next
    try {
      localStorage.setItem('theme', next)
    } catch {
      // Private browsing: the choice just isn't remembered.
    }
    setDark(!dark)
  }

  return (
    <header className="sticky top-0 z-30 border-b border-line bg-page/85 backdrop-blur-md">
      <div className="wrap flex flex-wrap items-center gap-x-2 md:h-16">
        <a href="#top" className="mr-auto py-4 text-[1.0625rem] font-bold tracking-tight">Taha Khuwaja</a>
        <nav aria-label="Sections" className="order-last -mx-3 w-full pb-2 md:order-none md:mx-0 md:w-auto md:pb-0">
          <ul className="flex justify-between">
            {sections.map(([id, name]) => (
              <li key={id}>
                <a
                  href={`#${id}`}
                  aria-current={current === id || undefined}
                  className="block rounded-lg px-3 py-2 text-[0.9375rem] font-medium text-muted transition-colors hover:text-ink aria-[current]:text-ink"
                >
                  {name}
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <button
          type="button"
          onClick={toggleTheme}
          aria-label={dark ? 'Use light theme' : 'Use dark theme'}
          className="grid size-10 place-items-center rounded-lg text-muted transition-colors hover:bg-soft hover:text-ink"
        >
          {dark ? <SunIcon /> : <MoonIcon />}
        </button>
        <a href={links.resume} className="btn btn-main h-10! px-4!">Resume</a>
      </div>
    </header>
  )
}
