import { education, jobs } from '../content'
import Section, { Tags } from './Section'

export default function Experience() {
  return (
    <Section id="experience" title="Experience">
      <ol className="space-y-12">
        {jobs.map((job) => (
          <li key={job.company} className="row">
            <div className="flex items-center gap-4 sm:block">
              {/* Logos are drawn for white backgrounds. */}
              <div className="grid h-12 w-20 shrink-0 place-items-center rounded-lg border border-line bg-white p-2 sm:mb-3">
                <img src={job.logo} alt="" className="max-h-full max-w-full" />
              </div>
              <p className="text-[0.9375rem] leading-snug text-muted">{job.dates}<br />{job.place}</p>
            </div>
            <div>
              <h3 className="text-lg leading-snug font-bold">{job.role}, {job.company}</h3>
              {job.about && <p className="text-muted">{job.about}</p>}
              <ul className="mt-3 mb-4 list-disc space-y-1.5 pl-4.5 marker:text-explored">
                {job.points.map((point) => <li key={point} className="pl-1">{point}</li>)}
              </ul>
              <Tags items={job.tags} />
            </div>
          </li>
        ))}
        <li className="row">
          <p className="text-[0.9375rem] leading-snug text-muted">{education.dates}</p>
          <div>
            <h3 className="text-lg leading-snug font-bold">{education.degree}, {education.school}</h3>
            <p className="mt-1">{education.notes}</p>
          </div>
        </li>
      </ol>
    </Section>
  )
}
