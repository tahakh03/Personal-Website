import type { City } from './city'
import type { SearchResult } from './search'

type Ctx = CanvasRenderingContext2D

const NIGHT = '#0c1033'
const WATER = '#07204d'

/** A canvas the size of the city, sharp on high-density screens. */
export function layer(city: City, scale: number, el = document.createElement('canvas')) {
  el.width = city.width * scale
  el.height = city.height * scale
  const ctx = el.getContext('2d')!
  ctx.scale(scale, scale)
  ctx.lineCap = ctx.lineJoin = 'round'
  return ctx
}

function trace(ctx: Ctx, points: [number, number][]) {
  ctx.beginPath()
  points.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)))
}

/** A bright line with a soft halo. Much cheaper per frame than a canvas shadow. */
function glow(ctx: Ctx, colour: string, halo: string, width: number, spread: number) {
  ctx.strokeStyle = halo
  for (const [extra, alpha] of [[spread, 0.1], [spread / 2, 0.16]]) {
    ctx.globalAlpha = alpha
    ctx.lineWidth = width + extra
    ctx.stroke()
  }
  ctx.globalAlpha = 1
  ctx.strokeStyle = colour
  ctx.lineWidth = width
  ctx.stroke()
}

export function drawCity(ctx: Ctx, city: City) {
  const { width, height, x, y } = city
  ctx.fillStyle = NIGHT
  ctx.fillRect(0, 0, width, height)
  ctx.fillStyle = '#10284a'
  for (const park of city.parks) {
    trace(ctx, park)
    ctx.fill()
  }
  trace(ctx, city.river)
  ctx.strokeStyle = WATER
  ctx.lineWidth = 22
  ctx.stroke()
  trace(ctx, [...city.shore, [width, height], [0, height]])
  ctx.fillStyle = WATER
  ctx.fill()

  const roads = (arterial: boolean) => {
    ctx.beginPath()
    city.edges.forEach((edges, a) => {
      for (const edge of edges) {
        if (edge.to < a || edge.arterial !== arterial) continue
        ctx.moveTo(x[a], y[a])
        ctx.lineTo(x[edge.to], y[edge.to])
      }
    })
  }
  roads(false)
  ctx.strokeStyle = '#2b3268'
  ctx.lineWidth = 1.4
  ctx.stroke()
  roads(true)
  glow(ctx, '#c8762e', '#ff9d3c', 1.8, 12)
}

/** Adds intersections `from` up to `to` of the search to a layer. */
export function drawExplored(ctx: Ctx, { x, y }: City, result: SearchResult, from: number, to: number) {
  if (to <= from) return
  ctx.beginPath()
  for (let i = from; i < to; i++) {
    const node = result.settled[i]
    const parent = result.parent[node]
    if (parent === -1) continue
    ctx.moveTo(x[parent], y[parent])
    ctx.lineTo(x[node], y[node])
  }
  glow(ctx, '#4fd8ff', '#22b8ff', 1.8, 9)
}

/** Draws the route up to `progress` (0 to 1). */
export function drawRoute(ctx: Ctx, { x, y }: City, route: number[], progress: number) {
  const reached = progress * (route.length - 1)
  const points = route.slice(0, Math.floor(reached) + 1).map((n): [number, number] => [x[n], y[n]])
  const next = route[Math.floor(reached) + 1]
  if (next !== undefined) {
    const [px, py] = points.at(-1)!
    const part = reached % 1
    points.push([px + (x[next] - px) * part, py + (y[next] - py) * part])
  }
  trace(ctx, points)
  glow(ctx, '#fff', '#ff4fa3', 3.5, 22)
}

export function drawPin(ctx: Ctx, { x, y }: City, node: number) {
  for (const [radius, alpha] of [[20, 0.14], [13, 0.25], [6.5, 1]]) {
    ctx.beginPath()
    ctx.arc(x[node], y[node], radius, 0, Math.PI * 2)
    ctx.globalAlpha = alpha
    ctx.fillStyle = '#ff5fae'
    ctx.fill()
  }
  ctx.globalAlpha = 1
}
