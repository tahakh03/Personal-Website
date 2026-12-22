/**
 * Generates a small made-up city that fits the given size: a tilted street
 * grid, faster arterial roads, a river that only arterials cross, parks, and
 * a lake along the bottom edge.
 */
export interface Edge {
  to: number
  /** Travel time: length divided by speed. */
  cost: number
  arterial: boolean
}

export interface City {
  width: number
  height: number
  x: number[]
  y: number[]
  edges: Edge[][]
  parks: [number, number][][]
  river: [number, number][]
  shore: [number, number][]
}

export const ARTERIAL_SPEED = 1.5
const TILT = (-16.7 * Math.PI) / 180
const ARTERIAL_EVERY = 5

/** Small seeded random generator, so the city is the same on every visit. */
function seeded(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

const mod = (n: number, m: number) => ((n % m) + m) % m

export function buildCity(width: number, height: number): City {
  const random = seeded(11)
  const cell = width < 480 ? 19 : 22
  const cos = Math.cos(TILT)
  const sin = Math.sin(TILT)
  const place = (col: number, row: number): [number, number] => [
    width / 2 + (col * cos - row * sin) * cell,
    height / 2 + (col * sin + row * cos) * cell,
  ]

  const shoreY = (x: number) =>
    height * 0.92 - (x / width) * height * 0.05 + Math.sin((x / width) * 7) * 7
  const riverX = (y: number) =>
    width * 0.66 + Math.sin((y / height) * 6.2) * width * 0.055 + (y / height) * width * 0.05

  const span = Math.ceil(Math.hypot(width, height) / cell / 2) + 1
  const isArterial = (n: number) => mod(n, ARTERIAL_EVERY) === 0

  // Each park removes a block of side streets between arterials.
  const parkBlocks = [
    { col: -9, row: -9, w: 3, h: 3 },
    { col: -4, row: 1, w: 3, h: 2 },
    { col: 11, row: -4, w: 3, h: 3 },
    { col: -14, row: 6, w: 3, h: 3 },
    { col: 1, row: -14, w: 3, h: 3 },
  ]
  const inPark = (col: number, row: number) =>
    parkBlocks.some((p) => col > p.col && col < p.col + p.w && row > p.row && row < p.row + p.h)

  const ids = new Map<string, number>()
  const x: number[] = []
  const y: number[] = []
  const cols: number[] = []
  const rows: number[] = []

  for (let row = -span; row <= span; row++) {
    for (let col = -span; col <= span; col++) {
      let [px, py] = place(col, row)
      const minor = !isArterial(col) && !isArterial(row)
      if (minor) {
        px += (random() - 0.5) * cell * 0.22
        py += (random() - 0.5) * cell * 0.22
      }
      if (px < -cell || px > width + cell || py < -cell) continue
      if (py > shoreY(px) - cell * 0.55) continue
      if (Math.abs(px - riverX(py)) < cell * 0.95 && !isArterial(row)) continue
      if (inPark(col, row)) continue
      ids.set(`${col},${row}`, x.length)
      x.push(px)
      y.push(py)
      cols.push(col)
      rows.push(row)
    }
  }

  const edges: Edge[][] = x.map(() => [])
  for (let a = 0; a < x.length; a++) {
    for (const [dc, dr] of [[1, 0], [0, 1]]) {
      const b = ids.get(`${cols[a] + dc},${rows[a] + dr}`)
      if (b === undefined) continue
      const arterial = dc === 1 ? isArterial(rows[a]) : isArterial(cols[a])
      if (!arterial && random() < 0.17) continue
      const length = Math.hypot(x[a] - x[b], y[a] - y[b])
      const cost = length / (arterial ? ARTERIAL_SPEED : 1)
      edges[a].push({ to: b, cost, arterial })
      edges[b].push({ to: a, cost, arterial })
    }
  }

  dropIsolated(edges)

  const line = (steps: number, at: (t: number) => [number, number]) =>
    Array.from({ length: steps + 1 }, (_, i) => at(i / steps))

  return {
    width,
    height,
    x,
    y,
    edges,
    parks: parkBlocks.map((p) => [
      place(p.col, p.row),
      place(p.col + p.w, p.row),
      place(p.col + p.w, p.row + p.h),
      place(p.col, p.row + p.h),
    ]),
    river: line(40, (t) => [riverX(t * height), t * height]),
    shore: line(40, (t) => [t * width, shoreY(t * width)]),
  }
}

/** Keeps only the largest connected part, so every trip has a route. */
function dropIsolated(edges: Edge[][]) {
  const group = new Array<number>(edges.length).fill(-1)
  let best = -1
  let bestSize = 0
  for (let start = 0; start < edges.length; start++) {
    if (group[start] !== -1) continue
    const stack = [start]
    group[start] = start
    let size = 0
    while (stack.length) {
      const node = stack.pop()!
      size++
      for (const { to } of edges[node]) {
        if (group[to] === -1) {
          group[to] = start
          stack.push(to)
        }
      }
    }
    if (size > bestSize) {
      best = start
      bestSize = size
    }
  }
  for (let i = 0; i < edges.length; i++) if (group[i] !== best) edges[i] = []
}

/** Closest intersection that is on the network and inside the visible map. */
export function nearest(city: City, px: number, py: number, margin = 14): number {
  let best = 0
  let bestDistance = Infinity
  for (let i = 0; i < city.x.length; i++) {
    if (!city.edges[i].length) continue
    if (city.x[i] < margin || city.x[i] > city.width - margin) continue
    if (city.y[i] < margin * 2.4) continue
    const d = (city.x[i] - px) ** 2 + (city.y[i] - py) ** 2
    if (d < bestDistance) {
      best = i
      bestDistance = d
    }
  }
  return best
}
