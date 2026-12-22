import { useEffect, useState } from 'react'
import { links } from '../content'
import { GitHubIcon, LinkedInIcon, MailIcon, MoonIcon, SunIcon } from './icons'

const sections = [
  ['about', 'About'],
  ['experience', 'Experience'],
  ['projects', 'Projects'],
  ['skills', 'Skills'],
] as const

/** The section crossing the upper part of the screen; the last one once the page ends. */
function useCurrentSection() {
  const [current, setCurrent] = useState('about')
  useEffect(() => {
    const update = () => {
      const atEnd = innerHeight + scrollY >= document.documentElement.scrollHeight - 4
      const passed = sections.filter(([id]) => document.getElementById(id)!.getBoundingClientRect().top < innerHeight * 0.3)
      setCurrent(scrollY < 40 ? 'about' : atEnd ? sections.at(-1)![0] : (passed.at(-1)?.[0] ?? 'about'))
    }
    update()
    addEventListener('scroll', update, { passive: true })
    addEventListener('resize', update)
    return () => {
      removeEventListener('scroll', update)
      removeEventListener('resize', update)
    }
  }, [])
  return current
}

function ThemeToggle() {
  const [dark, setDark] = useState(() => document.documentElement.dataset.theme === 'dark')
  const toggle = () => {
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
    <button type="button" onClick={toggle} aria-label={dark ? 'Use light theme' : 'Use dark theme'} className={icon}>
      {dark ? <SunIcon /> : <MoonIcon />}
    </button>
  )
}

const icon = 'grid size-11 place-items-center rounded-lg text-white/75 transition-colors hover:bg-white/10 hover:text-white'

/** Fixed beside the page on wide screens; a header with a sticky menu on small ones. */
export default function Sidebar() {
  const current = useCurrentSection()
  return (
    <>
      <header className="bg-panel text-white lg:sticky lg:top-0 lg:flex lg:h-svh lg:justify-end lg:overflow-y-auto">
        <div className="flex flex-col px-5 py-12 sm:px-10 lg:w-full lg:max-w-[27rem] lg:py-16 lg:pr-12">
          <h1 className="text-[2.75rem] leading-[1.02] font-bold tracking-[-0.035em] xl:text-5xl">
            Khuwaja Muhammad Taha
          </h1>
          <p className="mt-5 max-w-[30ch] text-xl leading-snug text-white/85">
            I build backend systems and make them faster.
          </p>

          <nav aria-label="Sections" className="mt-12 hidden lg:block">
            <ul className="-ml-4">
              {sections.map(([id, name]) => (
                <li key={id}>
                  <a
                    href={`#${id}`}
                    aria-current={current === id || undefined}
                    className="relative block rounded-lg px-4 py-2 font-medium text-white/65 transition-colors before:absolute before:inset-y-2.5 before:left-0 before:w-[3px] before:rounded-full hover:text-white aria-[current]:text-white aria-[current]:before:bg-signal"
                  >
                    {name}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <div className="mt-8 lg:mt-auto lg:pt-10">
            <a href={links.resume} className="inline-flex h-11 items-center rounded-lg bg-white px-5 font-semibold text-[#0f3a4b] transition-colors hover:bg-signal">
              View resume
            </a>
            <div className="mt-4 -ml-3 flex">
              <a href={links.email} aria-label="Email" className={icon}><MailIcon /></a>
              <a href={links.linkedin} aria-label="LinkedIn" className={icon}><LinkedInIcon /></a>
              <a href={links.github} aria-label="GitHub" className={icon}><GitHubIcon /></a>
              <ThemeToggle />
            </div>
          </div>
        </div>
      </header>

      <nav aria-label="Sections" className="sticky top-0 z-20 border-b border-line bg-page lg:hidden">
        <ul className="flex justify-between px-2 sm:justify-start sm:gap-4 sm:px-7">
          {sections.map(([id, name]) => (
            <li key={id}>
              <a
                href={`#${id}`}
                aria-current={current === id || undefined}
                className="block border-b-2 border-transparent px-3 py-3 text-[0.9375rem] font-medium text-muted aria-[current]:border-explored aria-[current]:text-ink"
              >
                {name}
              </a>
            </li>
          ))}
        </ul>
      </nav>
    </>
  )
}
