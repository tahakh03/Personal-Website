import type { ReactNode } from 'react'
import CityDrive from './CityDrive'
import { jobs, links, simulatorScores } from './content'
import { kilometres, type StopId } from './tour'

const destinations: [StopId, string][] = [
  ['map', 'Map application'],
  ['simulators', 'Ten hidden simulators'],
  ['funding', 'Funding recommender'],
  ['tumour', 'Tumour classifier'],
  ['mpac', 'MPAC'],
  ['cns', 'CNS Engineering'],
  ['contact', 'Contact'],
]

export default function App() {
  const [mpac, cns] = jobs
  return (
    <>
      <CityDrive />
      {/* The gaps between stops let clicks through to the city. */}
      <main className="pointer-events-none relative z-10 px-3 sm:px-8 lg:px-14">
        <section id="start" className="flex min-h-svh items-center py-6">
          <div className="stop max-w-[38rem]!">
            <div className="sign p-6! sm:p-8!">
              <h1 className="text-[clamp(2.4rem,6vw,4rem)] leading-[0.95] font-extrabold tracking-[-0.025em]">
                Khuwaja Muhammad Taha
              </h1>
              <nav aria-label="Stops" className="mt-6 border-t-[3px] border-white pt-4">
                <ul className="text-lg leading-tight font-semibold sm:text-xl">
                  {destinations.map(([id, name]) => (
                    <li key={id}>
                      <a href={`#${id}`} className="flex justify-between gap-6 py-1.5 decoration-2 underline-offset-4 hover:underline">
                        <span>{name}</span>
                        <span className="tabular-nums">{kilometres[id].toFixed(1)} km</span>
                      </a>
                    </li>
                  ))}
                </ul>
              </nav>
            </div>
            <div className="panel">
              <p>
                I’m a software engineer who builds backend systems, then finds out why they’re slow.
                I graduate from Computer Engineering at the University of Toronto in May 2027 and
                I’m looking for a new grad role. Scroll to drive.
              </p>
              <ContactLinks />
            </div>
          </div>
        </section>

        <Stop id="map" title="Map application" detail="C++, GTK, OpenStreetMap">
          <p>
            A desktop map of real cities, drawn from OpenStreetMap data at 45 frames per second at
            every zoom level. It finds routes with A*. So does this page: every road you’re driven
            down was found by a small TypeScript rewrite of that search. Blue is what it looked at,
            pink is what it chose.
          </p>
          <p>
            The harder problem was a delivery run with many stops, a version of the travelling
            salesman problem. Checking every order is hopeless, so it builds a quick greedy tour,
            then improves it with 2-opt swaps and simulated annealing.
          </p>
          <A href="https://github.com/tahakh03/ECE297-Xplore-Maps">See the code</A>
        </Stop>

        <Stop id="simulators" title="Forecasting ten hidden simulators" detail="Google DeepMind x Instalily AI hackathon, top 15 of 110">
          <p>
            Each of ten systems was a black box: probe it with a limited budget, then forecast 4,000
            steps with no corrections. Curve fitting stalled at an average of about 0.62, so I
            started modelling what was inside each box.
          </p>
          <p>
            The power grid’s load turned out to be a population of thermostats responding to price.
            Simulating that raised its live score from 0.709 to 0.773 in one change. A rule I fitted
            to a few hospital surges did the opposite, so from then on a change shipped only if it
            won on runs it had not seen.
          </p>
          <Scores />
        </Stop>

        <Stop id="funding" title="Research funding recommender" detail="Capstone in Python, FastAPI, SQLModel, React, TypeScript">
          <p>
            It matches University of Toronto faculty to funding they could apply for. Four of us are
            building it, and I own the data side: collecting funding calls from newsletters and the
            NSERC website, removing duplicates, and building a research profile for each professor
            from the OpenAlex API.
          </p>
          <p>
            I cut incomplete opportunity summaries by 45%. Once the team moved the ranker from
            TF-IDF to BM25, professors with five or more matches rose from 6 to 39 of 56. They’re
            the ones in blue on the lawn.
          </p>
        </Stop>

        <Stop id="tumour" title="Brain tumour classifier" detail="Python, PyTorch">
          <p>
            A convolutional network that sorts MRI scans into glioma, meningioma, pituitary tumour or
            no tumour, with 98% accuracy on the test set.
          </p>
          <A href="https://github.com/SalehMousavi/TumorClassifier">See the team’s code</A>
        </Stop>

        {([['mpac', mpac], ['cns', cns]] as const).map(([id, job]) => (
          <Stop key={id} id={id} title={job.company} detail={`${job.role}, ${job.dates}`}>
            {job.points.map((point) => <p key={point}>{point}</p>)}
          </Stop>
        ))}

        <Stop id="contact" title="You have arrived" detail="Hiring for 2027? I’d like to hear from you.">
          <ContactLinks />
        </Stop>
      </main>
    </>
  )
}

function Stop({ id, title, detail, children }: {
  id: StopId
  title: string
  detail: string
  children: ReactNode
}) {
  return (
    <section id={id} className="mt-[115svh] scroll-mt-[8svh] last:pb-[24svh]">
      <div className="stop">
        <div className="sign">
          <h2 className="text-[1.75rem] leading-[1.05] font-extrabold tracking-[-0.015em] sm:text-4xl">{title}</h2>
          <p className="mt-2 leading-snug font-medium">{detail}</p>
        </div>
        <div className="panel">{children}</div>
      </div>
    </section>
  )
}

const A = ({ href, children }: { href: string; children: ReactNode }) => (
  <p><a className="link font-semibold" href={href}>{children}</a></p>
)

function ContactLinks() {
  return (
    <ul className="flex flex-wrap gap-x-5 gap-y-3 sm:gap-x-7 sm:text-lg font-semibold">
      <li><a className="link" href={links.resume}>Resume</a></li>
      <li><a className="link" href={links.github}>GitHub</a></li>
      <li><a className="link" href={links.linkedin}>LinkedIn</a></li>
      <li><a className="link" href={links.email}>Email</a></li>
    </ul>
  )
}

function Scores() {
  return (
    <figure>
      <figcaption className="mb-2 font-semibold">
        Final scores out of 1, built to scale as towers outside
      </figcaption>
      <dl className="grid grid-cols-[max-content_minmax(0,1fr)] items-center gap-x-4 gap-y-0.5 text-[0.9375rem]">
        {simulatorScores.map(([name, score]) => (
          <div key={name} className="contents">
            <dt>{name}</dt>
            <dd className="flex items-center gap-2 tabular-nums">
              <span
                className={`h-2.5 ${name === 'Power grid' ? 'bg-route' : 'bg-explored'}`}
                style={{ width: `calc((100% - 3rem) * ${score})` }}
              />
              {score.toFixed(2)}
            </dd>
          </div>
        ))}
      </dl>
    </figure>
  )
}
