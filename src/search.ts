import { ARTERIAL_SPEED, type City } from './city'

export interface SearchResult {
  /** Intersections in the order the search settled them. */
  settled: number[]
  /** For each intersection, the one it was reached from (-1 if none). */
  parent: Int32Array
  route: number[]
}

/**
 * Finds the fastest route between two intersections.
 *
 * A* and Dijkstra are the same loop. A* adds an estimate of the time left: the
 * straight-line distance driven at the fastest road speed. That never
 * overestimates, so the first time the target is settled the route is optimal.
 */
export function search(
  city: City,
  start: number,
  target: number,
  algorithm: 'astar' | 'dijkstra',
): SearchResult {
  const { x, y, edges } = city
  const estimate = (i: number) =>
    algorithm === 'astar' ? Math.hypot(x[i] - x[target], y[i] - y[target]) / ARTERIAL_SPEED : 0

  const cost = new Float64Array(x.length).fill(Infinity)
  const parent = new Int32Array(x.length).fill(-1)
  const done = new Uint8Array(x.length)
  const settled: number[] = []
  const queue = new MinHeap()

  cost[start] = 0
  queue.push(start, estimate(start))

  while (queue.size) {
    const node = queue.pop()
    if (done[node]) continue // an older, slower entry for the same intersection
    done[node] = 1
    settled.push(node)
    if (node === target) break
    for (const edge of edges[node]) {
      const next = cost[node] + edge.cost
      if (next < cost[edge.to]) {
        cost[edge.to] = next
        parent[edge.to] = node
        queue.push(edge.to, next + estimate(edge.to))
      }
    }
  }

  const route: number[] = []
  if (done[target]) for (let n = target; n !== -1; n = parent[n]) route.push(n)
  return { settled, parent, route: route.reverse() }
}

class MinHeap {
  private items: number[] = []
  private keys: number[] = []

  get size() {
    return this.items.length
  }

  push(item: number, key: number) {
    let i = this.items.length
    this.items.push(item)
    this.keys.push(key)
    while (i > 0) {
      const up = (i - 1) >> 1
      if (this.keys[up] <= this.keys[i]) break
      this.swap(i, up)
      i = up
    }
  }

  pop(): number {
    const top = this.items[0]
    const lastItem = this.items.pop()!
    const lastKey = this.keys.pop()!
    if (this.items.length) {
      this.items[0] = lastItem
      this.keys[0] = lastKey
      let i = 0
      for (;;) {
        const left = 2 * i + 1
        const right = left + 1
        let least = i
        if (left < this.items.length && this.keys[left] < this.keys[least]) least = left
        if (right < this.items.length && this.keys[right] < this.keys[least]) least = right
        if (least === i) break
        this.swap(i, least)
        i = least
      }
    }
    return top
  }

  private swap(a: number, b: number) {
    ;[this.items[a], this.items[b]] = [this.items[b], this.items[a]]
    ;[this.keys[a], this.keys[b]] = [this.keys[b], this.keys[a]]
  }
}
