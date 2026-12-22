import { jobs } from '../content'
import Section, { Tags } from './Section'

export default function Experience() {
  return (
    <Section id="experience" title="Experience">
      <ol className="space-y-6">
        {jobs.map((job) => (
          <li key={job.company} className="grid gap-x-10 gap-y-6 rounded-2xl border border-line bg-card p-6 sm:p-8 md:grid-cols-[15rem_minmax(0,1fr)]">
            <div>
              {/* Logos are drawn for white backgrounds. */}
              <div className="grid h-16 w-28 place-items-center rounded-xl border border-line bg-white p-3">
                <img src={job.logo} alt="" className="max-h-full max-w-full" />
              </div>
              <p className="mt-4 font-medium">{job.dates}</p>
              <p className="text-muted">{job.place}</p>
            </div>
            <div>
              <h3 className="text-xl font-bold tracking-[-0.015em]">{job.role}</h3>
              <p className="mt-0.5 text-muted">{job.about ? `${job.company}, ${job.about}` : job.company}</p>
              <ul className="mt-5 mb-6 max-w-[68ch] list-disc space-y-2.5 pl-5 marker:text-muted">
                {job.points.map((point) => <li key={point} className="pl-1">{point}</li>)}
              </ul>
              <Tags items={job.tags} />
            </div>
          </li>
        ))}
      </ol>
    </Section>
  )
}
