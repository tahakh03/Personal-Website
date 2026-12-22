import { jobs } from '../content'
import Section, { Stop, Tags } from './Section'

export default function Experience() {
  return (
    <Section id="experience" title="Experience">
      <ol className="space-y-16">
        {jobs.map((job) => (
          <li key={job.company}>
            <Stop
              aside={
                <div className="flex items-center gap-4 md:block">
                  {/* White shows behind logos that have no background of their own. */}
                  <div className={`grid h-14 w-24 shrink-0 place-items-center overflow-hidden rounded-md md:mb-4 ${job.logoFills ? '' : 'bg-white'}`}>
                    <img src={job.logo} alt="" className={job.logoFills ? 'size-full object-cover' : 'max-h-9 max-w-19'} />
                  </div>
                  <p className="text-muted"><span className="font-semibold text-ink">{job.dates}</span><br />{job.place}</p>
                </div>
              }
            >
              <h3 className="text-2xl leading-tight font-bold">{job.role}</h3>
              <p className="mt-1 font-semibold text-lamp">{job.about ? `${job.company}, ${job.about}` : job.company}</p>
              <p className="mt-4 max-w-[64ch] text-lg">{job.summary}</p>
              <dl className="mt-7 grid max-w-[56rem] gap-x-12 gap-y-6 lg:grid-cols-2">
                {job.points.map(([title, text]) => (
                  <div key={title}>
                    <dt className="font-bold">{title}</dt>
                    <dd className="mt-1 text-ink/80">{text}</dd>
                  </div>
                ))}
              </dl>
              <Tags items={job.tags} />
            </Stop>
          </li>
        ))}
      </ol>
    </Section>
  )
}
