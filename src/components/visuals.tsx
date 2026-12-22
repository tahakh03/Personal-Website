/** The pictures on the project cards. Each one shows that project's real data. */

/** 56 professors, before and after the ranker changed. */
export function FacultyDots() {
  const groups = [['TF-IDF', 6], ['BM25', 39]] as const
  return (
    <div className="flex h-full flex-col justify-center gap-4 px-6 py-6">
      <p className="text-sm font-medium text-muted">Professors with 5 or more matches, of 56</p>
      <div className="grid grid-cols-2 gap-8">
        {groups.map(([name, count]) => (
          <div key={name}>
            <div className="grid max-w-[9.5rem] grid-cols-8 gap-1.5" aria-hidden="true">
              {Array.from({ length: 56 }, (_, i) => (
                <span key={i} className={`aspect-square rounded-full ${i < count ? 'bg-explored' : 'bg-line'}`} />
              ))}
            </div>
            <p className="mt-3 text-sm"><b className="font-semibold">{count}</b> <span className="text-muted">with {name}</span></p>
          </div>
        ))}
      </div>
    </div>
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
      <div className="px-6 py-6">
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
    <div className="flex h-full flex-col px-6 pt-6">
      <p className="text-sm font-medium text-muted">Final score for each of the ten systems</p>
      <div className="mt-3 flex min-h-0 flex-1 items-end gap-2">
        {scores.map(([name, score]) => (
          <div key={name} className="flex h-full flex-1 flex-col justify-end text-center" title={name}>
            <span className="mb-1 text-xs text-muted tabular-nums">{score.toFixed(2)}</span>
            <span className="rounded-t-md bg-explored" style={{ height: `${score * 82}%` }} />
          </div>
        ))}
      </div>
    </div>
  )
}

/** The classifier: five convolutional layers, three pooling layers, four answers. */
export function NetworkDiagram() {
  const sizes = [112, 104, 78, 70, 48, 42, 36, 22]
  const pooling = [2, 4, 7]
  return (
    <div className="flex h-full flex-col justify-center gap-4 px-6 py-6">
      <p className="text-sm font-medium text-muted">Five convolutional layers, three pooling layers</p>
      <div className="flex items-center gap-4">
        <div className="flex h-32 flex-1 items-center justify-between" aria-hidden="true">
          {sizes.map((size, i) => (
            <span
              key={i}
              className={`w-[8%] rounded-md ${pooling.includes(i) ? 'bg-line' : 'bg-explored'}`}
              style={{ height: size }}
            />
          ))}
        </div>
        <ul className="text-sm leading-7">
          <li>Glioma</li><li>Meningioma</li><li>Pituitary</li><li>No tumour</li>
        </ul>
      </div>
    </div>
  )
}
