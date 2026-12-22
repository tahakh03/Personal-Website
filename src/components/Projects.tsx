import { useRef, useState } from 'react'
import { projects, type Project } from '../content'
import { CloseIcon } from './icons'
import Section, { Tags } from './Section'

export default function Projects() {
  const dialog = useRef<HTMLDialogElement>(null)
  const [open, setOpen] = useState<Project>(projects[0])

  const show = (project: Project) => {
    setOpen(project)
    dialog.current!.showModal()
    dialog.current!.scrollTop = 0
  }

  return (
    <Section id="projects" title="Projects" intro="Pick one to see the problem, what I did and how it turned out.">
      <ul className="grid gap-6 md:grid-cols-2">
        {projects.map((project) => (
          <li key={project.title}>
            {/* The title button stretches over the whole card. */}
            <article className="relative flex h-full flex-col overflow-hidden rounded-2xl border border-line bg-card transition-[border-color,box-shadow] duration-200 hover:border-muted/50 hover:shadow-lg hover:shadow-ink/5">
              <div className="h-60 overflow-hidden border-b border-line">{project.cover}</div>
              <div className="flex flex-1 flex-col p-6">
                <h3 className="text-xl font-bold tracking-[-0.015em]">
                  <button type="button" onClick={() => show(project)} className="text-left after:absolute after:inset-0 after:rounded-2xl focus-visible:outline-none focus-visible:after:outline-2 focus-visible:after:-outline-offset-2 focus-visible:after:outline-explored">
                    {project.title}
                  </button>
                </h3>
                <p className="mt-2 mb-5 text-muted">{project.summary}</p>
                <div className="mt-auto"><Tags items={project.tags} /></div>
              </div>
            </article>
          </li>
        ))}
      </ul>

      <dialog
        ref={dialog}
        aria-labelledby="project-title"
        onClick={(e) => e.target === e.currentTarget && dialog.current!.close()}
        className="m-auto max-h-[88svh] w-[min(44rem,calc(100vw-2rem))] max-w-none overflow-y-auto rounded-2xl border border-line bg-card text-ink"
      >
        <div>
          <div className="sticky top-0 z-10 flex items-start gap-4 border-b border-line bg-card px-6 py-4">
            <h3 id="project-title" className="mr-auto self-center text-xl font-bold tracking-[-0.015em]">{open.title}</h3>
            <button type="button" onClick={() => dialog.current!.close()} aria-label="Close" className="-mr-2 grid size-10 shrink-0 place-items-center rounded-lg text-muted hover:bg-soft hover:text-ink">
              <CloseIcon />
            </button>
          </div>
          <div className="border-b border-line">{open.figure ?? <div className="mx-auto h-64 max-w-lg">{open.cover}</div>}</div>
          <div className="space-y-4 p-6">
            {open.story.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
            <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
              <Tags items={open.tags} />
              {open.code && <a href={open.code.url} className="btn btn-main">{open.code.label}</a>}
            </div>
          </div>
        </div>
      </dialog>
    </Section>
  )
}
