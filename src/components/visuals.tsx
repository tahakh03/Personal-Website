/** The pictures beside each project. Each one shows that project's real data. */

const Caption = ({ children }: { children: string }) => (
  <p className="mt-4 text-sm text-muted">{children}</p>
)

/** 56 professors, before and after the ranker changed. */
export function FacultyDots() {
  return (
    <figure>
      <div className="flex max-w-md gap-8" aria-hidden="true">
        {[6, 39].map((count) => (
          <div key={count} className="grid flex-1 grid-cols-7 gap-1.5">
            {Array.from({ length: 56 }, (_, i) => (
              <span key={i} className={`aspect-square rounded-full ${i < count ? 'bg-explored' : 'bg-line'}`} />
            ))}
          </div>
        ))}
      </div>
      <Caption>Each dot is a professor. Left: before. Right: after</Caption>
    </figure>
  )
}

const scores: [string, number][] = [
  ['Ad auction', 0.883], ['Reservoir', 0.8507], ['Traffic', 0.8096], ['Supply chain', 0.7835],
  ['Power grid', 0.7748], ['Wildlife', 0.7041], ['Market', 0.7008], ['Epidemic', 0.6862],
  ['Social contagion', 0.6748], ['Hospital queue', 0.6594],
]

/** Final leaderboard score for each of the ten systems. */
export function ScoreBars() {
  return (
    <figure>
      <dl className="grid grid-cols-[max-content_minmax(0,1fr)] items-center gap-x-4 gap-y-1 text-sm">
        {scores.map(([name, score]) => (
          <div key={name} className="contents">
            <dt>{name}</dt>
            <dd className="flex items-center gap-2.5 tabular-nums">
              <span className="h-2 rounded-full bg-explored" style={{ width: `calc((100% - 2.75rem) * ${score})` }} />
              {score.toFixed(2)}
            </dd>
          </div>
        ))}
      </dl>
      <Caption>Final score on each system, out of 1</Caption>
    </figure>
  )
}

const classes = ['No tumour', 'Meningioma', 'Glioma', 'Pituitary']
/** Rows are what the scan shows; columns are what the model said. From the final report. */
const guesses = [
  [405, 0, 0, 0],
  [131, 144, 11, 20],
  [40, 59, 182, 19],
  [33, 8, 2, 257],
]

export function ConfusionMatrix() {
  return (
    <figure>
      <table className="w-full max-w-md table-fixed border-separate border-spacing-1 text-center text-sm tabular-nums">
        <thead>
          <tr className="text-[0.6875rem] text-muted sm:text-xs">
            <td />
            {classes.map((name) => <th key={name} scope="col" className="pb-1 font-medium">{name}</th>)}
          </tr>
        </thead>
        <tbody>
          {guesses.map((row, i) => {
            const total = row.reduce((sum, n) => sum + n)
            return (
              <tr key={classes[i]}>
                <th scope="row" className="pr-1 text-left text-[0.6875rem] font-medium text-muted sm:text-xs">{classes[i]}</th>
                {row.map((count, j) => (
                  <td
                    key={classes[j]}
                    className={`h-11 rounded-sm font-semibold ${count / total > 0.55 ? 'text-page' : ''}`}
                    style={{ background: `color-mix(in oklab, var(--color-explored) ${Math.round((count / total) * 100)}%, var(--color-page))` }}
                  >
                    {count}
                  </td>
                ))}
              </tr>
            )
          })}
        </tbody>
      </table>
      <Caption>Rows are the real answer, columns are what the model said</Caption>
    </figure>
  )
}
