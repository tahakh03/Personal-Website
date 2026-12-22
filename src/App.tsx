import Experience from './components/Experience'
import Header from './components/Header'
import Hero from './components/Hero'
import Projects from './components/Projects'
import Section, { Stop } from './components/Section'
import { education, links, skills } from './content'

const Facts = ({ rows }: { rows: string[][] }) => (
  <dl className="space-y-3">
    {rows.map(([name, text]) => (
      <div key={name} className="grid gap-x-8 sm:grid-cols-[10rem_minmax(0,1fr)]">
        <dt className="text-muted">{name}</dt>
        <dd className="font-medium">{text}</dd>
      </div>
    ))}
  </dl>
)

export default function App() {
  return (
    <>
      <Header />
      <main>
        <Hero />
        <Experience />
        <Projects />

        <Section id="education" title="Education">
          <Stop aside={<p className="font-semibold">{education.dates}</p>}>
            <h3 className="text-2xl leading-tight font-bold">{education.school}</h3>
            <p className="mt-1 mb-6 font-semibold text-lamp">{education.degree}</p>
            <Facts rows={education.facts} />
          </Stop>
        </Section>

        <Section id="skills" title="Skills">
          <Facts rows={skills} />
        </Section>

        <Section id="contact" title="Get in touch">
          <p className="max-w-[48ch] text-lg">
            I’m looking for new grad software roles starting after May 2027. Email is the quickest way to reach me.
          </p>
          <a href={`mailto:${links.email}`} className="mt-6 inline-block font-display text-[clamp(1.15rem,3.4vw,2.5rem)] font-semibold tracking-[-0.03em] text-shadow-[0_0_26px_#ff4fa3] transition-colors hover:text-route">
            {links.email}
          </a>
          <p className="mt-6 flex gap-6 pb-24">
            <a href={links.linkedin} className="link">LinkedIn</a>
            <a href={links.github} className="link">GitHub</a>
            <a href={links.resume} className="link">Resume</a>
          </p>
        </Section>
      </main>
    </>
  )
}
