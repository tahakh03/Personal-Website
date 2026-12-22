/** The pictures on the project cards. Each one shows that project's real data. */

const Caption = ({ children }: { children: string }) => (
  <p className="mt-2.5 text-[0.8125rem] leading-snug text-muted">{children}</p>
)

/** 56 professors, before and after the ranker changed. */
export function FacultyDots() {
  return (
    <figure>
      <div className="flex gap-4" aria-hidden="true">
        {[6, 39].map((count) => (
          <div key={count} className="grid flex-1 grid-cols-7 gap-[3px]">
            {Array.from({ length: 56 }, (_, i) => (
              <span key={i} className={`aspect-square rounded-full ${i < count ? 'bg-explored' : 'bg-line'}`} />
            ))}
          </div>
        ))}
      </div>
      <Caption>Professors with 5+ matches, before and after</Caption>
    </figure>
  )
}

const scores: [string, number][] = [
  ['Ad auction', 0.883], ['Reservoir', 0.8507], ['Traffic', 0.8096], ['Supply chain', 0.7835],
  ['Power grid', 0.7748], ['Wildlife', 0.7041], ['Market', 0.7008], ['Epidemic', 0.6862],
  ['Social contagion', 0.6748], ['Hospital queue', 0.6594],
]

/** Final leaderboard score for each of the ten systems. */
export function ScoreBars({ labels = false }: { labels?: boolean }) {
  if (labels) {
    return (
      <div>
        <p className="mb-4 text-sm font-medium text-muted">Final score for each system, out of 1</p>
        <dl className="grid grid-cols-[max-content_minmax(0,1fr)] items-center gap-x-4 gap-y-1.5 text-sm">
          {scores.map(([name, score]) => (
            <div key={name} className="contents">
              <dt>{name}</dt>
              <dd className="flex items-center gap-2.5 tabular-nums">
                <span className="h-2.5 rounded-full bg-explored" style={{ width: `calc((100% - 2.75rem) * ${score})` }} />
                {score.toFixed(2)}
              </dd>
            </div>
          ))}
        </dl>
      </div>
    )
  }
  return (
    <figure>
      <div className="flex h-20 items-end gap-1 border-b border-line" aria-hidden="true">
        {scores.map(([name, score]) => (
          <span key={name} className="flex-1 rounded-t-sm bg-explored" style={{ height: `${score * 100}%` }} />
        ))}
      </div>
      <Caption>Final score on each system</Caption>
    </figure>
  )
}

/** The classifier: five convolutional layers and three pooling layers. */
export function NetworkDiagram() {
  const sizes = [80, 74, 56, 50, 36, 32, 26, 16]
  const pooling = [2, 4, 7]
  return (
    <figure>
      <div className="flex h-20 items-center justify-between" aria-hidden="true">
        {sizes.map((size, i) => (
          <span
            key={i}
            className={`w-[9%] rounded-sm ${pooling.includes(i) ? 'bg-muted/40' : 'bg-explored'}`}
            style={{ height: size }}
          />
        ))}
      </div>
      <Caption>The eight layers. Pooling is grey</Caption>
    </figure>
  )
}
