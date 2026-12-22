import { useEffect, useMemo, useRef, useState } from 'react'
import { buildCity, nearest, type City as CityMap } from '../lib/city'
import { drawCity, drawExplored, drawPin, drawRoute, layer } from '../lib/draw'
import { search } from '../lib/search'

type Algorithm = 'astar' | 'dijkstra'
type Trip = { from: number; to: number }

const NAMES: Record<Algorithm, string> = { astar: 'A*', dijkstra: 'Dijkstra' }
const PER_NODE = 5 // milliseconds of animation per intersection
const ROUTE_TIME = 900
const REST = 4500 // pause on a finished route before the next trip

/** A random destination in the part of the city the text doesn't cover. */
function somewhere(city: CityMap, from: number) {
  const wide = city.width >= 1024
  for (;;) {
    const node = wide
      ? nearest(city, city.width * (0.45 + Math.random() * 0.51), city.height * (0.14 + Math.random() * 0.62))
      : nearest(city, city.width * (0.08 + Math.random() * 0.84), city.height * (0.12 + Math.random() * 0.36))
    const gap = Math.hypot(city.x[node] - city.x[from], city.y[node] - city.y[from])
    if (gap > Math.min(city.width, city.height) * 0.3) return node
  }
}

/** The city behind the hero. It keeps planning trips until it is paused. */
export default function City() {
  const canvas = useRef<HTMLCanvasElement>(null)
  const [algorithm, setAlgorithm] = useState<Algorithm>('astar')
  const [paused, setPaused] = useState(() => matchMedia('(prefers-reduced-motion: reduce)').matches)
  const [size, setSize] = useState<[number, number] | null>(null)

  useEffect(() => {
    const observer = new ResizeObserver(([{ contentRect: box }]) => {
      if (box.width && box.height) setSize([Math.round(box.width), Math.round(box.height)])
    })
    observer.observe(canvas.current!.parentElement!)
    return () => observer.disconnect()
  }, [])

  const city = useMemo(() => size && buildCity(...size), [size])
  return (
    <>
      <canvas ref={canvas} className="absolute inset-0 size-full" aria-hidden="true" />
      {city && <Trips key={`${city.width}x${city.height}`} {...{ city, canvas, algorithm, setAlgorithm, paused, setPaused }} />}
    </>
  )
}

function Trips({ city, canvas, algorithm, setAlgorithm, paused, setPaused }: {
  city: CityMap
  canvas: React.RefObject<HTMLCanvasElement | null>
  algorithm: Algorithm
  setAlgorithm: (algorithm: Algorithm) => void
  paused: boolean
  setPaused: (paused: boolean) => void
}) {
  const [trip, setTrip] = useState<Trip>(() => {
    const wide = city.width >= 1024
    return {
      from: nearest(city, city.width * (wide ? 0.52 : 0.2), city.height * (wide ? 0.72 : 0.44)),
      to: nearest(city, city.width * (wide ? 0.9 : 0.82), city.height * (wide ? 0.24 : 0.16)),
    }
  })

  const results = useMemo(
    () => ({
      astar: search(city, trip.from, trip.to, 'astar'),
      dijkstra: search(city, trip.from, trip.to, 'dijkstra'),
    }),
    [city, trip],
  )

  const base = useMemo(() => {
    const scale = Math.min(devicePixelRatio || 1, 2)
    const ctx = layer(city, scale)
    drawCity(ctx, city)
    return { canvas: ctx.canvas, scale }
  }, [city])

  useEffect(() => {
    const result = results[algorithm]
    const { width, height } = city
    const screen = layer(city, base.scale, canvas.current!)
    const explored = layer(city, base.scale)
    const searchTime = result.settled.length * PER_NODE
    let drawn = 0
    let elapsed = paused ? Infinity : 0
    let last = performance.now()
    let settled = false
    let onScreen = true
    let id = 0

    const paint = () => {
      const count = Math.min(result.settled.length, Math.floor(elapsed / PER_NODE))
      drawExplored(explored, city, result, drawn, count)
      drawn = Math.max(drawn, count)
      const after = elapsed - searchTime
      screen.globalAlpha = 1
      screen.drawImage(base.canvas, 0, 0, width, height)
      screen.globalAlpha = after > 0 ? Math.max(0.35, 1 - after / 1400) : 1
      screen.drawImage(explored.canvas, 0, 0, width, height)
      screen.globalAlpha = 1
      if (after > 0) drawRoute(screen, city, result.route, Math.min(1, after / ROUTE_TIME))
      drawPin(screen, city, trip.from)
      drawPin(screen, city, trip.to)
      settled = after > 1400
    }

    paint()
    if (paused) return

    const step = (now: number) => {
      // Time spent scrolled away or in another tab doesn't count.
      if (onScreen) elapsed += Math.min(now - last, 50)
      last = now
      if (onScreen && !settled) paint()
      if (elapsed > searchTime + ROUTE_TIME + REST) {
        setTrip(({ to }) => ({ from: to, to: somewhere(city, to) }))
        return
      }
      id = requestAnimationFrame(step)
    }
    id = requestAnimationFrame(step)
    const observer = new IntersectionObserver(([entry]) => (onScreen = entry.isIntersecting))
    observer.observe(canvas.current!)
    return () => {
      cancelAnimationFrame(id)
      observer.disconnect()
    }
  }, [algorithm, base, canvas, city, paused, results, trip])

  const onClick = (e: React.MouseEvent) => {
    const box = e.currentTarget.getBoundingClientRect()
    const node = nearest(city, e.clientX - box.left, e.clientY - box.top)
    setTrip(({ to }) => (node === to ? { from: somewhere(city, to), to } : { from: to, to: node }))
  }

  const other: Algorithm = algorithm === 'astar' ? 'dijkstra' : 'astar'
  return (
    <>
      <div className="absolute inset-0 cursor-crosshair" onClick={onClick} />
      <div className="hero-shade pointer-events-none absolute inset-0" />
      <div className="absolute right-(--edge) bottom-6 left-(--edge) flex flex-wrap items-center gap-x-4 gap-y-2 text-sm lg:bottom-9 lg:left-auto">
        <p className="text-muted tabular-nums">
          {NAMES[algorithm]} checked <b className="font-semibold text-ink">{results[algorithm].settled.length}</b> intersections.{' '}
          {NAMES[other]} needs {results[other].settled.length}.
        </p>
        <div className="flex gap-2">
          <div role="group" aria-label="Search algorithm" className="flex rounded-md bg-card p-1">
            {(Object.keys(NAMES) as Algorithm[]).map((name) => (
              <button key={name} type="button" aria-pressed={algorithm === name} onClick={() => setAlgorithm(name)} className="h-8 rounded px-3 font-semibold text-muted hover:text-ink aria-pressed:bg-explored aria-pressed:text-page">
                {NAMES[name]}
              </button>
            ))}
          </div>
          <button type="button" onClick={() => setPaused(!paused)} className="rounded-md bg-card px-3 font-semibold text-muted hover:text-ink">
            {paused ? 'Play' : 'Pause'}
          </button>
        </div>
      </div>
    </>
  )
}
