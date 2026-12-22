import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { buildCity, nearest, type City } from './city'
import { search } from './search'
import { drawCity, drawSearch, readColours } from './draw'

type Algorithm = 'astar' | 'dijkstra'
type Trip = { from: number; to: number }
type End = keyof Trip

const NAMES: Record<Algorithm, string> = { astar: 'A*', dijkstra: 'Dijkstra' }
const ARROWS: Record<string, [number, number]> = {
  ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1],
}

export default function RouteMap() {
  const frame = useRef<HTMLDivElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const [size, setSize] = useState<{ width: number; height: number } | null>(null)
  const [dark, setDark] = useState(() => matchMedia('(prefers-color-scheme: dark)').matches)

  useEffect(() => {
    const observer = new ResizeObserver(([entry]) => {
      const width = Math.round(entry.contentRect.width)
      const height = Math.round(entry.contentRect.height)
      if (width && height) setSize({ width, height })
    })
    observer.observe(frame.current!)
    const scheme = matchMedia('(prefers-color-scheme: dark)')
    const onScheme = () => setDark(scheme.matches)
    scheme.addEventListener('change', onScheme)
    return () => {
      observer.disconnect()
      scheme.removeEventListener('change', onScheme)
    }
  }, [])

  const city = useMemo(() => (size ? buildCity(size.width, size.height) : null), [size])

  return (
    <div ref={frame} className="relative h-full w-full overflow-hidden bg-land">
      <canvas ref={canvas} className="absolute inset-0 h-full w-full" aria-hidden="true" />
      {city && <Planner key={`${city.width}x${city.height}`} city={city} canvas={canvas} dark={dark} />}
    </div>
  )
}

function Planner({ city, canvas, dark }: {
  city: City
  canvas: React.RefObject<HTMLCanvasElement | null>
  dark: boolean
}) {
  const [algorithm, setAlgorithm] = useState<Algorithm>('astar')
  const [trip, setTrip] = useState<Trip>(() => ({
    from: nearest(city, city.width * 0.3, city.height * 0.6),
    to: nearest(city, city.width * 0.84, city.height * 0.24),
  }))
  const dragging = useRef<End | null>(null)

  const results = useMemo(
    () => ({
      astar: search(city, trip.from, trip.to, 'astar'),
      dijkstra: search(city, trip.from, trip.to, 'dijkstra'),
    }),
    [city, trip],
  )
  const result = results[algorithm]

  const base = useMemo(() => {
    const scale = Math.min(devicePixelRatio || 1, 2)
    const layer = document.createElement('canvas')
    layer.width = city.width * scale
    layer.height = city.height * scale
    const colours = readColours()
    const ctx = layer.getContext('2d')!
    ctx.scale(scale, scale)
    drawCity(ctx, city, colours)
    return { layer, scale, colours }
    // `dark` changes the CSS colours that readColours() returns.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [city, dark])

  useEffect(() => {
    const el = canvas.current!
    el.width = base.layer.width
    el.height = base.layer.height
    const ctx = el.getContext('2d')!
    const paint = (count: number) => {
      ctx.setTransform(1, 0, 0, 1, 0, 0)
      ctx.drawImage(base.layer, 0, 0)
      ctx.scale(base.scale, base.scale)
      drawSearch(ctx, city, result, count, base.colours)
    }
    const total = result.settled.length
    // While a pin is being dragged the answer should keep up with the pointer.
    if (dragging.current || matchMedia('(prefers-reduced-motion: reduce)').matches) {
      paint(total)
      return
    }
    const duration = 350 + total * 1.6
    const began = performance.now()
    let id = requestAnimationFrame(function step(now) {
      const progress = Math.max(0, Math.min((now - began) / duration, 1))
      paint(Math.floor(progress * total))
      if (progress < 1) id = requestAnimationFrame(step)
    })
    return () => cancelAnimationFrame(id)
  }, [canvas, city, result, base])

  const move = useCallback(
    (end: End, px: number, py: number) => {
      const node = nearest(city, px, py)
      setTrip((t) => (node === t.from || node === t.to ? t : { ...t, [end]: node }))
    },
    [city],
  )

  const point = (e: React.PointerEvent | React.MouseEvent): [number, number] => {
    const box = canvas.current!.getBoundingClientRect()
    return [e.clientX - box.left, e.clientY - box.top]
  }

  const onMapClick = (e: React.MouseEvent) => {
    const [px, py] = point(e)
    const gap = (n: number) => Math.hypot(city.x[n] - px, city.y[n] - py)
    move(gap(trip.from) < gap(trip.to) ? 'from' : 'to', px, py)
  }

  const pin = (end: End, label: string) => {
    const node = trip[end]
    return (
      <button
        type="button"
        aria-label={`${label}. Drag, or use the arrow keys, to move it.`}
        className="absolute z-10 grid size-11 -translate-x-1/2 -translate-y-1/2 cursor-grab touch-none place-items-center rounded-full active:cursor-grabbing"
        style={{ left: city.x[node], top: city.y[node] }}
        onClick={(e) => e.stopPropagation()}
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId)
          dragging.current = end
        }}
        onPointerMove={(e) => dragging.current === end && move(end, ...point(e))}
        onPointerUp={() => (dragging.current = null)}
        onPointerCancel={() => (dragging.current = null)}
        onKeyDown={(e) => {
          const arrow = ARROWS[e.key]
          if (!arrow) return
          e.preventDefault()
          move(end, city.x[node] + arrow[0] * 30, city.y[node] + arrow[1] * 30)
        }}
      >
        <span
          className={`block size-6 rounded-full border-[6px] border-route shadow-[0_0_0_3px_var(--page)] ${
            end === 'from' ? 'bg-page' : 'bg-route'
          }`}
        />
      </button>
    )
  }

  const other: Algorithm = algorithm === 'astar' ? 'dijkstra' : 'astar'

  return (
    <div className="absolute inset-0" onClick={onMapClick}>
      {pin('from', 'Trip start')}
      {pin('to', 'Trip end')}
      <div
        className="absolute inset-x-3 bottom-3 rounded-md bg-page px-4 py-3 text-[0.9375rem] leading-snug sm:inset-x-auto sm:bottom-5 sm:left-5 sm:max-w-[23rem]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-2 flex gap-1" role="group" aria-label="Search algorithm">
          {(Object.keys(NAMES) as Algorithm[]).map((name) => (
            <button
              key={name}
              type="button"
              aria-pressed={algorithm === name}
              onClick={() => setAlgorithm(name)}
              className={`min-h-9 cursor-pointer rounded px-3 pt-0.5 font-semibold ${
                algorithm === name ? 'bg-ink text-page' : 'text-muted hover:text-ink'
              }`}
            >
              {NAMES[name]}
            </button>
          ))}
        </div>
        <p aria-live="polite" className="tabular-nums">
          {NAMES[algorithm]} checked {result.settled.length} intersections to find the fastest
          route. {NAMES[other]} needs {results[other].settled.length}.
        </p>
        <p className="mt-1 text-muted">Drag a pin to plan another trip.</p>
      </div>
    </div>
  )
}
