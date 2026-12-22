import { projects } from '../content'
import { ChevronIcon } from './icons'
import Section, { Tags } from './Section'

export default function Projects() {
  return (
    <Section id="projects" title="Projects">
      <ul className="space-y-14">
        {projects.map((project) => (
          <li key={project.title}>
            <article className={project.thumbnail ? 'row' : ''}>
              {project.thumbnail && <div className="max-w-44 pt-1.5">{project.thumbnail}</div>}
              <div>
                <h3 className="text-lg leading-snug font-bold">{project.title}</h3>
                <p className="mt-1">{project.summary}</p>
                <p className="mt-2 font-semibold">{project.result}</p>
                {project.feature && <div className="mt-5">{project.feature}</div>}
                <div className="mt-4"><Tags items={project.tags} /></div>
                <div className="mt-3 flex flex-wrap items-start gap-x-6 gap-y-2">
                  {project.code && <a href={project.code.url} className="link py-1">{project.code.label}</a>}
                  {project.story.length > 0 && (
                    <details className="group open:w-full">
                      <summary className="inline-flex items-center gap-1 py-1 font-semibold">
                        <span className="group-open:hidden">Read more</span>
                        <span className="hidden group-open:inline">Show less</span>
                        <span className="text-explored transition-transform group-open:rotate-180"><ChevronIcon /></span>
                      </summary>
                      <div className="mt-2 space-y-4 border-l-2 border-line pl-5">
                        {project.story.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
                        {project.detail}
                      </div>
                    </details>
                  )}
                </div>
              </div>
            </article>
          </li>
        ))}
      </ul>
    </Section>
  )
}
