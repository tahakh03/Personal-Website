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

/** AlexNet's feature extractor: five convolutional layers and three pooling layers. */
export function NetworkDiagram() {
  const sizes = [128, 118, 90, 80, 58, 50, 42, 26]
  const pooling = [1, 3, 7]
  return (
    <figure>
      <div className="flex h-32 max-w-md items-center justify-between" aria-hidden="true">
        {sizes.map((size, i) => (
          <span
            key={i}
            className={`w-[9%] rounded-sm ${pooling.includes(i) ? 'bg-line' : 'bg-explored'}`}
            style={{ height: size }}
          />
        ))}
      </div>
      <Caption>AlexNet’s layers: convolution in blue, pooling in grey</Caption>
    </figure>
  )
}
