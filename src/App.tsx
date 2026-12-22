import type { ReactNode } from 'react'
import RouteMap from './RouteMap'
import { jobs, links, simulatorScores } from './content'

const wrap = 'mx-auto w-full max-w-6xl px-5 sm:px-8'

export default function App() {
  return (
    <>
      <header className="grid lg:h-svh lg:max-h-[56rem] lg:min-h-[38rem] lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
        <div className="flex flex-col justify-center px-5 py-14 sm:px-8 lg:py-10 lg:pr-12 lg:pl-[max(2rem,calc((100vw-72rem)/2+2rem))]">
          <h1 className="text-[clamp(2.6rem,5.2vw,4.25rem)] leading-[0.98] font-extrabold tracking-[-0.03em]">
            Khuwaja Muhammad Taha
          </h1>
          <p className="mt-6 max-w-[26ch] text-[1.45rem] leading-snug font-semibold">
            I build backend systems, then find out why they’re slow.
          </p>
          <p className="mt-4 max-w-[46ch] text-muted">
            I study Computer Engineering at the University of Toronto, with a minor in AI, and
            graduate in May 2027. I spent 16 months at MPAC building distributed systems on AWS.
            I’m looking for a new grad software role.
          </p>
          <ContactLinks className="mt-7" />
        </div>
        <div className="h-[34rem] lg:h-full">
          <RouteMap />
        </div>
      </header>

      <main>
        <section className={`${wrap} pt-20 sm:pt-28`} aria-labelledby="projects">
          <h2 id="projects" className="text-4xl font-extrabold tracking-[-0.02em]">Projects</h2>

          <Project
            title="Map application"
            stack="C++, GTK, OpenStreetMap"
            links={[['Code', 'https://github.com/tahakh03/ECE297-Xplore-Maps']]}
          >
            <p>
              A desktop map of real cities, drawn from OpenStreetMap data at 45 frames per second
              at every zoom level. It finds routes with A*, the algorithm running in the map at the
              top of this page. That one is a small TypeScript rewrite on a city I made up.
            </p>
            <p>
              The harder problem was planning a delivery run with many stops, a version of the
              travelling salesman problem. Checking every order is hopeless, so it builds a quick
              greedy tour first, then improves it with 2-opt swaps and simulated annealing.
            </p>
          </Project>

          <Project title="Forecasting ten hidden simulators" stack="Python, NumPy, SciPy, C">
            <p>
              At the Google DeepMind x Instalily AI hackathon, each of ten systems was a black box:
              probe it with a limited budget, then forecast 4,000 steps with no corrections. I
              finished in the top 15 of 110.
            </p>
            <p>
              General-purpose curve fitting stalled at an average of about 0.62, so I started
              modelling what was inside each box. The power grid’s load turned out to be a
              population of thermostats responding to price. Simulating that raised its live score
              from 0.709 to 0.773 in one change.
            </p>
            <p>
              Not everything worked. A rule I fitted to a few hospital surges lowered the live
              score, so from then on a change shipped only if it won on runs it had not seen.
            </p>
            <Scores />
          </Project>

          <Project
            title="Research funding recommender"
            stack="Python, FastAPI, SQLModel, React, TypeScript"
          >
            <p>
              My capstone matches University of Toronto faculty to funding they could apply for.
              Four of us are building it, and I own the data side: collecting funding calls from
              newsletters and the NSERC website, removing duplicates, and building a research
              profile for each professor from the OpenAlex API.
            </p>
            <p>
              Good matches depended on good data. I cut incomplete opportunity summaries by 45%, and
              once the team moved the ranker from TF-IDF to BM25, far more professors got a useful
              list.
            </p>
            <Faculty />
          </Project>

          <Project
            title="Brain tumour classifier"
            stack="Python, PyTorch"
            links={[['Team repository', 'https://github.com/SalehMousavi/TumorClassifier']]}
          >
            <p>
              A convolutional network that sorts MRI scans into glioma, meningioma, pituitary tumour
              or no tumour, with 98% accuracy on the test set.
            </p>
          </Project>
        </section>

        <section className={`${wrap} pt-24 sm:pt-32`} aria-labelledby="experience">
          <h2 id="experience" className="text-4xl font-extrabold tracking-[-0.02em]">Experience</h2>
          {jobs.map((job) => (
            <Row
              key={job.company}
              aside={
                <>
                  <h3 className="text-2xl leading-tight font-bold">{job.company}</h3>
                  {job.full && <p className="mt-1 text-muted">{job.full}</p>}
                  <p className="mt-3">{job.role}</p>
                  <p className="text-muted">{job.dates}</p>
                </>
              }
            >
              <ul className="space-y-4">
                {job.points.map((point) => <li key={point}>{point}</li>)}
              </ul>
            </Row>
          ))}
        </section>
      </main>

      <footer className={`${wrap} pt-28 pb-20 sm:pt-36`}>
        <h2 className="max-w-[20ch] text-4xl leading-tight font-extrabold tracking-[-0.02em]">
          Hiring for 2027? I’d like to hear from you.
        </h2>
        <ContactLinks className="mt-6" />
      </footer>
    </>
  )
}

function ContactLinks({ className }: { className: string }) {
  return (
    <ul className={`flex flex-wrap gap-x-7 gap-y-3 text-lg font-semibold ${className}`}>
      <li><a className="link" href={links.resume}>Resume</a></li>
      <li><a className="link" href={links.github}>GitHub</a></li>
      <li><a className="link" href={links.linkedin}>LinkedIn</a></li>
      <li><a className="link" href={links.email}>Email</a></li>
    </ul>
  )
}

function Row({ aside, children }: { aside: ReactNode; children: ReactNode }) {
  return (
    <div className="mt-10 grid gap-x-12 gap-y-5 border-t border-line pt-8 md:grid-cols-[minmax(0,4fr)_minmax(0,7fr)]">
      <div>{aside}</div>
      <div className="max-w-[65ch] space-y-4">{children}</div>
    </div>
  )
}

function Project({ title, stack, links: urls = [], children }: {
  title: string
  stack: string
  links?: [label: string, url: string][]
  children: ReactNode
}) {
  return (
    <article>
      <Row
        aside={
          <>
            <h3 className="text-2xl leading-tight font-bold">{title}</h3>
            <p className="mt-2 text-muted">{stack}</p>
            {urls.map(([label, url]) => (
              <p key={url} className="mt-3 font-semibold"><a className="link" href={url}>{label}</a></p>
            ))}
          </>
        }
      >
        {children}
      </Row>
    </article>
  )
}

function Scores() {
  return (
    <figure className="pt-4">
      <figcaption className="mb-3 font-semibold">
        Final score for each system, out of 1, with the power grid highlighted. The average was
        0.753.
      </figcaption>
      <dl className="grid grid-cols-[max-content_minmax(0,1fr)] items-center gap-x-4 gap-y-1.5 text-[0.9375rem]">
        {simulatorScores.map(([name, score]) => (
          <div key={name} className="contents">
            <dt>{name}</dt>
            <dd className="flex items-center gap-2 tabular-nums">
              <span
                className={`h-3 ${name === 'Power grid' ? 'bg-route' : 'bg-explored'}`}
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

function Faculty() {
  const before = 6
  const after = 39
  return (
    <figure className="pt-4">
      <figcaption className="mb-3 font-semibold">
        Professors with five or more matches, out of 56
      </figcaption>
      <div className="grid gap-6 sm:grid-cols-2">
        {([['With TF-IDF', before], ['With BM25', after]] as const).map(([label, count]) => (
          <div key={label}>
            <div className="grid max-w-60 grid-cols-14 gap-1" aria-hidden="true">
              {Array.from({ length: 56 }, (_, i) => (
                <span key={i} className={`aspect-square rounded-full ${i < count ? 'bg-explored' : 'bg-line'}`} />
              ))}
            </div>
            <p className="mt-2 text-[0.9375rem]">{label}: {count}</p>
          </div>
        ))}
      </div>
    </figure>
  )
}
