import Experience from './components/Experience'
import Projects from './components/Projects'
import Section from './components/Section'
import Sidebar from './components/Sidebar'
import { links, skills } from './content'

export default function App() {
  return (
    <div className="lg:grid lg:grid-cols-[minmax(22rem,34vw)_minmax(0,1fr)]">
      <Sidebar />
      <main className="max-w-[54rem] space-y-20 px-5 py-12 sm:px-10 lg:px-16 lg:py-16">
        <section id="about" aria-label="About" className="space-y-4 text-lg leading-relaxed">
          <p>
            I’m a Computer Engineering student at the University of Toronto. In my 16 months at MPAC I built
            a validation engine on AWS that checks more than 200,000 property records, and cut its
            cache loading time by 58%.
          </p>
          <p>
            I graduate in May 2027 and I’m looking for a new grad software role.{' '}
            <a href={links.email} className="link">Email me</a> if you’re hiring.
          </p>
        </section>

        <Experience />
        <Projects />

        <Section id="skills" title="Skills">
          <dl className="space-y-4">
            {skills.map(([group, items]) => (
              <div key={group} className="row gap-y-0.5!">
                <dt className="text-muted">{group}</dt>
                <dd className="font-medium">{items.join(', ')}</dd>
              </div>
            ))}
          </dl>
        </Section>
      </main>
    </div>
  )
}
