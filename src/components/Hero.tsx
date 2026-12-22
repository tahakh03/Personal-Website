import { links } from '../content'
import { GitHubIcon, LinkedInIcon, MailIcon } from './icons'
import RouteMap from './RouteMap'

export default function Hero() {
  return (
    <section id="top" className="wrap grid items-center gap-12 py-14 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)] lg:gap-14 lg:py-24">
      <div>
        <p className="text-lg font-medium text-muted">Hi, I’m Khuwaja Muhammad Taha.</p>
        <h1 className="mt-3 text-[clamp(2.4rem,5vw,3.6rem)] leading-[1.06] font-bold tracking-[-0.032em]">
          I build backend systems and make them faster.
        </h1>
        <p className="mt-6 max-w-[48ch] text-lg text-muted">
          I’m a Computer Engineering student at the University of Toronto with 16 months of
          experience building distributed systems on AWS. I graduate in May 2027 and I’m looking for
          a new grad software role.
        </p>
        <div className="mt-8 flex flex-wrap gap-2.5">
          <a href="#projects" className="btn btn-main">See my projects</a>
          <a href={links.github} aria-label="GitHub" className="btn btn-line btn-icon"><GitHubIcon /></a>
          <a href={links.linkedin} aria-label="LinkedIn" className="btn btn-line btn-icon"><LinkedInIcon /></a>
          <a href={links.email} aria-label="Email" className="btn btn-line btn-icon"><MailIcon /></a>
        </div>
      </div>
      <RouteMap />
    </section>
  )
}
