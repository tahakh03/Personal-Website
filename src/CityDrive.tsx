import { useEffect, useRef, useState } from 'react'
import type { Trip, World } from './world'
import { stopIds } from './tour'

/** Turns the scroll position into a position on the drive. */
function progressFromScroll() {
  const boxes = stopIds.map((id) => document.getElementById(id)!.getBoundingClientRect())
  const leave = innerHeight * 0.62
  const arrive = innerHeight * 0.72
  for (let i = 0; i < boxes.length - 1; i++) {
    const gap = boxes[i + 1].top - boxes[i].bottom
    // Set off as one stop scrolls up past `leave`; arrive as the next comes in.
    const travelled = leave - boxes[i].bottom
    const t = travelled / (gap + leave - arrive)
    if (t < 1) return i + Math.max(0, t)
  }
  return boxes.length - 1
}

export default function CityDrive() {
  const canvas = useRef<HTMLCanvasElement>(null)
  const world = useRef<World | null>(null)
  const [state, setState] = useState<'loading' | 'ready' | 'unavailable'>('loading')
  const [driving, setDriving] = useState(false)
  const [trip, setTrip] = useState<Trip | null>(null)

  useEffect(() => {
    let gone = false
    const scheme = matchMedia('(prefers-color-scheme: dark)')
    let tripScroll = 0
    let hasTrip = false

    const onScroll = () => {
      const progress = progressFromScroll()
      world.current?.setProgress(progress)
      setDriving(progress % 1 > 0.05 && progress % 1 < 0.68)
      if (hasTrip && Math.abs(scrollY - tripScroll) > 250) {
        hasTrip = false
        world.current?.clearTrip()
        setTrip(null)
      }
    }
    const onTrip = () => {
      tripScroll = scrollY
      hasTrip = true
    }

    // The page is readable straight away; the city arrives a moment later.
    const build = () =>
      import('./world').then(({ createWorld }) => {
        if (gone) return
        try {
          world.current?.dispose()
          world.current = createWorld(canvas.current!)
          world.current.setProgress(progressFromScroll(), true)
          setState('ready')
        } catch {
          setState('unavailable') // no WebGL: the text still works on its own
        }
      })
    build()

    addEventListener('scroll', onScroll, { passive: true })
    addEventListener('resize', onScroll)
    addEventListener('trip', onTrip)
    scheme.addEventListener('change', build)
    return () => {
      gone = true
      removeEventListener('scroll', onScroll)
      removeEventListener('resize', onScroll)
      removeEventListener('trip', onTrip)
      scheme.removeEventListener('change', build)
      world.current?.dispose()
      world.current = null
    }
  }, [])

  const show = (next: Trip | null | undefined) => {
    if (!next) return
    dispatchEvent(new Event('trip'))
    setTrip(next)
  }

  return (
    <>
      <canvas
        ref={canvas}
        aria-hidden="true"
        onClick={(e) => show(world.current?.driveTo(e.clientX, e.clientY))}
        className={`fixed inset-0 h-lvh w-screen cursor-crosshair transition-opacity duration-700 ${
          state === 'ready' ? 'opacity-100' : 'opacity-0'
        }`}
      />
      {state === 'ready' && (
        // On small screens this would cover the text, so it only shows mid-drive.
        <div
          className={`fixed right-3 bottom-3 z-20 max-w-[19rem] rounded-lg bg-page px-4 py-3 text-[0.9375rem] leading-snug lg:right-6 lg:bottom-6 lg:block ${
            driving ? '' : 'hidden'
          }`}
        >
          <p aria-live="polite" className="tabular-nums">
            {trip
              ? `A* checked ${trip.astar} intersections. Dijkstra would check ${trip.dijkstra}.`
              : 'Click the city and A* finds the way there.'}
          </p>
          <button
            type="button"
            className="link mt-1.5 cursor-pointer font-semibold"
            onClick={() => show(world.current?.driveAnywhere())}
          >
            Pick a place for me
          </button>
        </div>
      )}
    </>
  )
}
