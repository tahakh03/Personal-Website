import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { buildCity, nearest, type City } from '../lib/city'
import { search } from '../lib/search'
import { drawCity, drawSearch, readColours } from '../lib/draw'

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
  const [controls, setControls] = useState<HTMLDivElement | null>(null)
  const [size, setSize] = useState<{ width: number; height: number } | null>(null)
  const [theme, setTheme] = useState(() => document.documentElement.dataset.theme)

  useEffect(() => {
    const observer = new ResizeObserver(([entry]) => {
      const width = Math.round(entry.contentRect.width)
      const height = Math.round(entry.contentRect.height)
      if (width && height) setSize({ width, height })
    })
    observer.observe(frame.current!)
    const watcher = new MutationObserver(() => setTheme(document.documentElement.dataset.theme))
    watcher.observe(document.documentElement, { attributeFilter: ['data-theme'] })
    return () => {
      observer.disconnect()
      watcher.disconnect()
    }
  }, [])

  const city = useMemo(() => (size ? buildCity(size.width, size.height) : null), [size])

  return (
    <div className="overflow-hidden rounded-xl border border-line bg-card">
      <div ref={frame} className="relative h-72 overflow-hidden bg-land sm:h-80">
        <canvas ref={canvas} className="absolute inset-0 h-full w-full" aria-hidden="true" />
        {city && controls && (
          <Planner
            key={`${city.width}x${city.height}`}
            city={city}
            canvas={canvas}
            controls={controls}
            theme={theme}
          />
        )}
      </div>
      <div ref={setControls} className="flex min-h-18 flex-wrap items-center justify-between gap-x-4 gap-y-3 border-t border-line p-3 pl-4" />
    </div>
  )
}

function Planner({ city, canvas, controls, theme }: {
  city: City
  controls: HTMLElement
  canvas: React.RefObject<HTMLCanvasElement | null>
  theme: string | undefined
}) {
  const [algorithm, setAlgorithm] = useState<Algorithm>('astar')
  const [trip, setTrip] = useState<Trip>(() => ({
    from: nearest(city, city.width * 0.24, city.height * 0.22),
    to: nearest(city, city.width * 0.82, city.height * 0.7),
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
    // `theme` changes the CSS colours that readColours() returns.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [city, theme])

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
          className={`block size-5 rounded-full border-[5px] border-route shadow-[0_0_0_3px_var(--page)] ${
            end === 'from' ? 'bg-page' : 'bg-route'
          }`}
        />
      </button>
    )
  }

  const other: Algorithm = algorithm === 'astar' ? 'dijkstra' : 'astar'

  return (
    <>
      <div className="absolute inset-0" onClick={onMapClick}>
        {pin('from', 'Trip start')}
        {pin('to', 'Trip end')}
      </div>
      {createPortal(
        <>
          <p aria-live="polite" className="min-w-56 flex-1 text-sm text-muted tabular-nums">
            <span className="font-semibold text-ink">
              {NAMES[algorithm]} checked {result.settled.length} intersections.
            </span>{' '}
            {NAMES[other]} needs {results[other].settled.length}. Drag a pin to try another trip.
          </p>
          <div role="group" aria-label="Search algorithm" className="flex shrink-0 rounded-lg bg-soft p-1">
            {(Object.keys(NAMES) as Algorithm[]).map((name) => (
              <button
                key={name}
                type="button"
                aria-pressed={algorithm === name}
                onClick={() => setAlgorithm(name)}
                className={`h-8 cursor-pointer rounded-md px-3 text-sm font-semibold transition-colors ${
                  algorithm === name ? 'bg-card text-ink shadow-xs' : 'text-muted hover:text-ink'
                }`}
              >
                {NAMES[name]}
              </button>
            ))}
          </div>
        </>,
        controls,
      )}
    </>
  )
}
