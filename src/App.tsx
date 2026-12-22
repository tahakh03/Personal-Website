import Experience from './components/Experience'
import Hero from './components/Hero'
import Nav from './components/Nav'
import Projects from './components/Projects'
import Section from './components/Section'
import { GitHubIcon, LinkedInIcon, MailIcon } from './components/icons'
import { links, skills } from './content'

export default function App() {
  return (
    <>
      <Nav />
      <main>
        <Hero />
        <Projects />
        <Experience />

        <Section id="skills" title="Skills">
          <dl className="grid gap-x-10 gap-y-8 grid-cols-2 lg:grid-cols-4">
            {skills.map(([group, items]) => (
              <div key={group}>
                <dt className="font-bold">{group}</dt>
                {items.map((item) => <dd key={item} className="mt-2 text-muted">{item}</dd>)}
              </div>
            ))}
          </dl>
        </Section>

        <Section id="contact" title="Get in touch" intro="I’m looking for new grad software roles starting after May 2027. Email is the quickest way to reach me.">
          <div className="flex flex-wrap gap-2.5">
            <a href={links.email} className="btn btn-main"><MailIcon />Email me</a>
            <a href={links.linkedin} className="btn btn-line"><LinkedInIcon />LinkedIn</a>
            <a href={links.github} className="btn btn-line"><GitHubIcon />GitHub</a>
          </div>
        </Section>
      </main>
    </>
  )
}
