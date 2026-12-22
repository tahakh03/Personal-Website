import { links } from '../content'
import City from './City'
import { GitHubIcon, LinkedInIcon, MailIcon } from './icons'

const icon = 'pointer-events-auto grid size-11 place-items-center rounded-md bg-card text-ink/85 transition-colors hover:bg-explored hover:text-page'

export default function Hero() {
  return (
    <section id="top" aria-label="Introduction" className="relative h-svh min-h-[40rem] overflow-hidden">
      <City />
      <div className="wrap pointer-events-none absolute inset-x-0 bottom-32 lg:bottom-[14vh]">
        <h1 className="font-display text-[clamp(2.3rem,5.4vw,5.25rem)] leading-[1.03] font-bold tracking-[-0.03em]">
          Khuwaja<br />Muhammad<br />Taha
        </h1>
        <p className="mt-6 max-w-[40ch] text-lg text-ink/85 lg:text-xl">
          I build backend systems and make them faster. I graduate from the University of Toronto in
          May 2027 and I’m looking for a new grad software role.
        </p>
        <div className="mt-6 flex gap-2">
          <a href={`mailto:${links.email}`} aria-label="Email" className={icon}><MailIcon /></a>
          <a href={links.linkedin} aria-label="LinkedIn" className={icon}><LinkedInIcon /></a>
          <a href={links.github} aria-label="GitHub" className={icon}><GitHubIcon /></a>
        </div>
      </div>
    </section>
  )
}
