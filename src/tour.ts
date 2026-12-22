import { ARTERIAL_EVERY, CELL, TILT, buildCity, nearest, type Plaza } from './city'
import { search } from './search'

/** The drive through the city: where each stop is and how A* links them. */
const WIDTH = 2500
const HEIGHT = 1900
const METRES_PER_UNIT = 4

/** Rough position of each stop, as a fraction of the city. */
const wanted = {
  start: [0.17, 0.3],
  map: [0.29, 0.56],
  simulators: [0.43, 0.34],
  funding: [0.53, 0.62],
  tumour: [0.62, 0.4],
  mpac: [0.82, 0.3],
  cns: [0.86, 0.56],
  contact: [0.76, 0.9],
} as const

export type StopId = keyof typeof wanted
export const stopIds = Object.keys(wanted) as StopId[]

function blockAt([fx, fy]: readonly [number, number]): Plaza {
  const dx = (fx - 0.5) * WIDTH
  const dy = (fy - 0.5) * HEIGHT
  const cos = Math.cos(TILT)
  const sin = Math.sin(TILT)
  const snap = (n: number) => Math.floor(n / CELL / ARTERIAL_EVERY) * ARTERIAL_EVERY
  return { col: snap(dx * cos + dy * sin), row: snap(-dx * sin + dy * cos) }
}

const plazaIds = stopIds.filter((id) => id !== 'start' && id !== 'contact')
const plazas = Object.fromEntries(plazaIds.map((id) => [id, blockAt(wanted[id])]))

export const city = buildCity(WIDTH, HEIGHT, Object.values(plazas))

export const stops = stopIds.map((id) => {
  const plaza = plazas[id]
  // Park on the road along the south side of the plaza, facing it.
  const node =
    (plaza && city.at(plaza.col + 2, plaza.row + ARTERIAL_EVERY)) ??
    nearest(city, wanted[id][0] * WIDTH, wanted[id][1] * HEIGHT)
  const centre: [number, number] = plaza
    ? city.place(plaza.col + ARTERIAL_EVERY / 2, plaza.row + ARTERIAL_EVERY / 2)
    : [city.x[node], city.y[node]]
  return { id, node, plaza: plaza as Plaza | undefined, centre }
})

export const legs = stops.slice(1).map((stop, i) => search(city, stops[i].node, stop.node, 'astar'))

const length = (route: number[]) =>
  route.reduce(
    (sum, n, i) =>
      i ? sum + Math.hypot(city.x[n] - city.x[route[i - 1]], city.y[n] - city.y[route[i - 1]]) : 0,
    0,
  )

/** Driving distance from the start to each stop, in kilometres. */
export const kilometres = Object.fromEntries(
  stops.map((stop, i) => [
    stop.id,
    (legs.slice(0, i).reduce((sum, leg) => sum + length(leg.route), 0) * METRES_PER_UNIT) / 1000,
  ]),
) as Record<StopId, number>
