import type { City } from './city'
import type { SearchResult } from './search'

type Point = [number, number]

export function readColours() {
  const style = getComputedStyle(document.documentElement)
  const get = (name: string) => style.getPropertyValue(`--${name}`).trim()
  return {
    land: get('land'), water: get('water'), park: get('park'), street: get('street'),
    arterial: get('arterial'), casing: get('casing'), route: get('route'),
    explored: get('explored'), page: get('page'),
  }
}
export type Colours = ReturnType<typeof readColours>

function trace(ctx: CanvasRenderingContext2D, points: Point[]) {
  ctx.beginPath()
  points.forEach(([px, py], i) => (i ? ctx.lineTo(px, py) : ctx.moveTo(px, py)))
}

export function drawCity(ctx: CanvasRenderingContext2D, city: City, c: Colours) {
  const { width, height } = city
  ctx.lineCap = 'round'
  ctx.lineJoin = 'round'
  ctx.fillStyle = c.land
  ctx.fillRect(0, 0, width, height)

  ctx.fillStyle = c.park
  for (const park of city.parks) {
    trace(ctx, park)
    ctx.fill()
  }
  trace(ctx, city.river)
  ctx.strokeStyle = c.park
  ctx.lineWidth = 40
  ctx.stroke()
  ctx.strokeStyle = c.water
  ctx.lineWidth = 13
  ctx.stroke()

  ctx.fillStyle = c.water
  trace(ctx, [...city.shore, [width, height], [0, height]])
  ctx.fill()

  const roads = (arterial: boolean, colour: string, lineWidth: number) => {
    ctx.beginPath()
    city.edges.forEach((edges, a) => {
      for (const edge of edges) {
        if (edge.to < a || edge.arterial !== arterial) continue
        ctx.moveTo(city.x[a], city.y[a])
        ctx.lineTo(city.x[edge.to], city.y[edge.to])
      }
    })
    ctx.strokeStyle = colour
    ctx.lineWidth = lineWidth
    ctx.stroke()
  }
  roads(false, c.casing, 4)
  roads(true, c.casing, 7.5)
  roads(false, c.street, 2.6)
  roads(true, c.arterial, 5.5)
}

/** Draws the first `count` settled intersections, and the route once done. */
export function drawSearch(
  ctx: CanvasRenderingContext2D, city: City, result: SearchResult, count: number, c: Colours,
) {
  const { x, y } = city
  ctx.lineCap = 'round'
  ctx.lineJoin = 'round'
  ctx.beginPath()
  for (let i = 0; i < count; i++) {
    const node = result.settled[i]
    const from = result.parent[node]
    if (from === -1) continue
    ctx.moveTo(x[from], y[from])
    ctx.lineTo(x[node], y[node])
  }
  ctx.strokeStyle = c.explored
  ctx.lineWidth = 2.6
  ctx.stroke()

  if (count >= result.settled.length) {
    trace(ctx, result.route.map((n): Point => [x[n], y[n]]))
    ctx.strokeStyle = c.page
    ctx.lineWidth = 9
    ctx.stroke()
    ctx.strokeStyle = c.route
    ctx.lineWidth = 5.5
    ctx.stroke()
  }
}
