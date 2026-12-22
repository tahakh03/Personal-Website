import { projects, smallProjects } from '../content'
import Section, { Tags } from './Section'

export default function Projects() {
  return (
    <Section id="projects" title="Projects">
      <ul className="space-y-16 lg:space-y-20">
        {projects.map((project) => (
          <li key={project.title}>
            <article className="overflow-hidden rounded-md border-t-[3px] border-explored bg-card shadow-[0_-14px_40px_-22px_#22b8ff]">
              <header className="px-6 pt-7 pb-6 sm:px-10 sm:pt-9 sm:pb-8">
                <h3 className="text-[1.75rem] leading-tight font-bold tracking-[-0.015em] sm:text-4xl">{project.title}</h3>
                <p className="mt-3 max-w-[70ch] text-lg">{project.summary}</p>
              </header>
              {project.image && (
                <figure>
                  <img src={project.image.src} alt={project.image.alt} loading="lazy" className="h-44 w-full object-cover object-left sm:h-64" />
                  <figcaption className="px-6 pt-4 text-sm text-muted sm:px-10">{project.image.caption}</figcaption>
                </figure>
              )}
              <div className="grid gap-x-14 gap-y-8 p-6 sm:p-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
                <div>
                  <p className="font-display text-[2.5rem] leading-none font-semibold tracking-[-0.04em] text-shadow-[0_0_26px_#22b8ff] lg:text-5xl">{project.result[0]}</p>
                  <p className="mt-3 max-w-[34ch] text-muted">{project.result[1]}</p>
                  <div className="mt-8">{project.visual}</div>
                </div>
                <div>
                  <div className="space-y-4 text-ink/80">
                    {project.story.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
                  </div>
                  <Tags items={project.tags} />
                  {(project.code || project.note) && (
                    <p className="mt-6 flex flex-wrap gap-x-5 gap-y-2">
                      {project.code && <a href={project.code.url} className="link">{project.code.label}</a>}
                      {project.note && <span className="text-muted">{project.note}</span>}
                    </p>
                  )}
                </div>
              </div>
            </article>
          </li>
        ))}
      </ul>

      <h3 className="mt-16 text-2xl font-bold">Smaller projects</h3>
      <ul className="mt-6 grid gap-x-12 gap-y-6 md:grid-cols-3">
        {smallProjects.map(([title, text, url]) => (
          <li key={title}>
            <h4><a href={url} className="link">{title}</a></h4>
            <p className="mt-1 text-ink/80">{text}</p>
          </li>
        ))}
      </ul>
    </Section>
  )
}
