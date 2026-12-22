import * as THREE from 'three'
import { CELL, TILT, nearest, seeded } from './city'
import { search, type SearchResult } from './search'
import { city, legs, stops } from './tour'
import { simulatorScores } from './content'

const DAY = {
  sky: '#d9e8ee', land: '#d5e0dc', water: '#7fc0de', park: '#a9d39a', street: '#b4c2c8',
  arterial: '#8fa1ab', route: '#d3186f', explored: '#1f7fc4', trunk: '#3f8f5b', pale: '#ffffff',
  buildings: ['#ffffff', '#ffffff', '#f6f4ee', '#eef3f5', '#c4dfec', '#f7d88b', '#f3b9a4'],
  hemi: 2.1, sun: 2.4, shade: '#8aa0ac',
}
const NIGHT: typeof DAY = {
  sky: '#0d1922', land: '#15242e', water: '#0f4767', park: '#1f4a3c', street: '#2b3f4c',
  arterial: '#476070', route: '#ff5fa6', explored: '#48b4f5', trunk: '#2f6b52', pale: '#c9d8e0',
  buildings: ['#33495a', '#2c4050', '#3a5264', '#304757', '#2f5a75', '#8a713a', '#7a4f4c'],
  hemi: 1.5, sun: 1.3, shade: '#0a141b',
}

/** Up is +y. The city's own x and y become x and z. */
const at = (x: number, y: number, up = 0) => new THREE.Vector3(x, up, y)
const ease = (t: number) => t * t * (3 - 2 * t)
const clamp = (t: number) => Math.max(0, Math.min(1, t))

export interface Trip {
  astar: number
  dijkstra: number
}

export interface World {
  /** 0 is the first stop, 1 the second; fractions are the drive between. */
  setProgress: (progress: number, jump?: boolean) => void
  driveTo: (clientX: number, clientY: number) => Trip | null
  driveAnywhere: () => Trip
  clearTrip: () => void
  dispose: () => void
}

export function createWorld(canvas: HTMLCanvasElement): World {
  const scheme = matchMedia('(prefers-color-scheme: dark)')
  const c = scheme.matches ? NIGHT : DAY
  const small = innerWidth < 800

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true })
  renderer.setPixelRatio(Math.min(devicePixelRatio, small ? 1.75 : 2))
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = THREE.PCFShadowMap
  const scene = new THREE.Scene()
  scene.background = new THREE.Color(c.sky)
  scene.fog = new THREE.Fog(c.sky, 430, 980)
  const camera = new THREE.PerspectiveCamera(36, 1, 10, 1400)

  scene.add(new THREE.HemisphereLight('#ffffff', c.shade, c.hemi))
  const sun = new THREE.DirectionalLight('#fff3dc', c.sun)
  sun.castShadow = true
  sun.shadow.mapSize.setScalar(small ? 1024 : 2048)
  sun.shadow.camera.left = sun.shadow.camera.bottom = -330
  sun.shadow.camera.right = sun.shadow.camera.top = 330
  sun.shadow.camera.far = 900
  sun.shadow.bias = -0.0008
  sun.shadow.normalBias = 0.6
  scene.add(sun, sun.target)

  const lit = (colour: string) => new THREE.MeshLambertMaterial({ color: colour })

  // --- Ground, water and roads -------------------------------------------
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(9000, 9000), lit(c.land))
  ground.rotation.x = -Math.PI / 2
  ground.position.set(city.width / 2, 0, city.height / 2)
  ground.receiveShadow = true
  scene.add(ground)

  type Segment = [number, number, number, number]
  /** Flat strips, one per segment, lengthened a little so corners join up. */
  function strips(segments: Segment[], width: number, up: number, material: THREE.Material) {
    const positions = new Float32Array(segments.length * 18)
    segments.forEach(([x1, y1, x2, y2], i) => {
      const d = Math.hypot(x2 - x1, y2 - y1) || 1
      const ux = ((x2 - x1) / d) * (width / 2)
      const uy = ((y2 - y1) / d) * (width / 2)
      const a = [x1 - ux - uy, up, y1 - uy + ux]
      const b = [x1 - ux + uy, up, y1 - uy - ux]
      const p = [x2 + ux - uy, up, y2 + uy + ux]
      const q = [x2 + ux + uy, up, y2 + uy - ux]
      positions.set([...a, ...p, ...b, ...b, ...p, ...q], i * 18)
    })
    const geometry = new THREE.BufferGeometry()
    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3))
    geometry.setAttribute(
      'normal',
      new THREE.BufferAttribute(positions.map((_, i) => (i % 3 === 1 ? 1 : 0)), 3),
    )
    const mesh = new THREE.Mesh(geometry, material)
    mesh.receiveShadow = true
    mesh.frustumCulled = false
    return mesh
  }

  const along = (points: [number, number][]): Segment[] =>
    points.slice(1).map((p, i) => [...points[i], ...p])
  scene.add(strips(along(city.river), 58, 0.15, lit(c.park)))
  scene.add(strips(along(city.river), 30, 0.3, lit(c.water)))

  const lake = new THREE.Shape(
    [[-3000, city.shore[0][1]], ...city.shore, [city.width + 3000, city.shore.at(-1)![1]],
      [city.width + 3000, 5000], [-3000, 5000]].map(([x, y]) => new THREE.Vector2(x, -y)),
  )
  const water = new THREE.Mesh(new THREE.ShapeGeometry(lake), lit(c.water))
  water.rotation.x = -Math.PI / 2
  water.position.y = 0.35
  water.receiveShadow = true
  scene.add(water)

  const roads: Record<'street' | 'arterial', Segment[]> = { street: [], arterial: [] }
  city.edges.forEach((edges, a) => {
    for (const e of edges) {
      if (e.to < a) continue
      const segment: Segment = [city.x[a], city.y[a], city.x[e.to], city.y[e.to]]
      roads[e.arterial ? 'arterial' : 'street'].push(segment)
    }
  })
  scene.add(strips(roads.street, 5, 0.45, lit(c.street)))
  scene.add(strips(roads.arterial, 9, 0.6, lit(c.arterial)))

  // --- Buildings ----------------------------------------------------------
  const random = seeded(5)
  const matrix = new THREE.Matrix4()
  const turn = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), -TILT)
  type Block = { x: number; y: number; w: number; h: number; d: number; colour: string }

  function instances(geometry: THREE.BufferGeometry, blocks: Block[]) {
    const mesh = new THREE.InstancedMesh(geometry, lit('#ffffff'), blocks.length)
    blocks.forEach((b, i) => {
      matrix.compose(at(b.x, b.y), turn, new THREE.Vector3(b.w, b.h, b.d))
      mesh.setMatrixAt(i, matrix)
      mesh.setColorAt(i, new THREE.Color(b.colour))
    })
    mesh.castShadow = mesh.receiveShadow = true
    mesh.frustumCulled = false
    scene.add(mesh)
    return mesh
  }
  const box = new THREE.BoxGeometry(1, 1, 1).translate(0, 0.5, 0)

  // Keep buildings low beside the route, so nothing hides the car.
  const routeNodes = legs.flatMap((leg) => leg.route)
  const nearRoute = (x: number, y: number) =>
    routeNodes.some((n) => Math.abs(city.x[n] - x) < 40 && y - city.y[n] > -30 && y - city.y[n] < 75)
  const downtown = [
    [0.44, 0.16, 1], [0.9, 0.16, 0.8], [0.13, 0.62, 0.6], [0.64, 0.24, 0.7],
  ].map(([x, y, s]) => [x * city.width, y * city.height, s])

  const towers: Block[] = []
  for (const [x, y] of city.lots) {
    if (random() < 0.07) continue
    const pull = Math.max(...downtown.map(([dx, dy, s]) => s * Math.exp(-(((x - dx) ** 2 + (y - dy) ** 2) / 42000))))
    let h = 5 + random() * 9 + pull * pull * (25 + random() * 95)
    if (nearRoute(x, y)) h = Math.min(h, 5 + random() * 6)
    const colour = c.buildings[Math.floor(random() * c.buildings.length)]
    const size = CELL - 9
    if (random() < 0.4 && h < 20) {
      // Two narrow houses instead of one block.
      const off = size / 4 + 0.6
      for (const side of [-1, 1]) {
        towers.push({
          x: x + Math.cos(TILT) * off * side, y: y + Math.sin(TILT) * off * side,
          w: size / 2 - 1, d: size - random() * 4, h: h * (0.8 + random() * 0.4), colour,
        })
      }
    } else {
      const inset = random() * 3
      towers.push({ x, y, w: size - inset, d: size - inset, h, colour })
      if (h > 45) towers.push({ x, y, w: size * 0.55, d: size * 0.55, h: h + 12, colour })
    }
  }
  instances(box, towers)

  // --- Plazas: one landmark per project ------------------------------------
  const plazaOf = (id: string) => stops.find((s) => s.id === id)!.plaza!
  const inside = (id: string, u: number, v: number) => {
    const p = plazaOf(id)
    return city.place(p.col + 0.5 + u * 4, p.row + 0.5 + v * 4)
  }
  for (const s of stops) {
    if (!s.plaza) continue
    const lawn = new THREE.Mesh(new THREE.BoxGeometry(CELL * 4.45, 0.8, CELL * 4.45), lit(c.park))
    lawn.position.copy(at(...s.centre, 0.4))
    lawn.rotation.y = -TILT
    lawn.receiveShadow = true
    scene.add(lawn)
  }

  // Ten towers, as tall as the ten final scores.
  instances(box, simulatorScores.map(([name, score], i) => {
    const [x, y] = inside('simulators', 0.1 + (i % 5) * 0.2, i < 5 ? 0.3 : 0.72)
    return { x, y, w: 13, d: 13, h: score * 78, colour: name === 'Power grid' ? c.route : c.explored }
  }))

  // Fifty-six professors, 39 of them with a useful list.
  instances(new THREE.CapsuleGeometry(0.5, 0.7, 4, 10).translate(0, 0.85, 0),
    Array.from({ length: 56 }, (_, i) => {
      const [x, y] = inside('funding', 0.03 + (i % 8) * 0.134, 0.06 + Math.floor(i / 8) * 0.146)
      return { x, y, w: 7, d: 7, h: i < 39 ? 9 : 5.5, colour: i < 39 ? c.explored : c.pale }
    }))

  // Rows of small houses for the property records.
  const homes = Array.from({ length: 48 }, (_, i) => {
    const [x, y] = inside('mpac', 0.04 + (i % 8) * 0.132, 0.08 + Math.floor(i / 8) * 0.168)
    return { x, y, w: 8, d: 9, h: 6, colour: c.pale }
  })
  instances(box, homes)
  const roof = new THREE.CylinderGeometry(0, 0.7071, 1, 4).rotateY(Math.PI / 4).translate(0, 0.5, 0)
  const roofs = instances(roof, homes.map((h) => ({ ...h, w: 10, d: 11, h: 5, colour: c.buildings[6] })))
  roofs.position.y = 6

  // A hospital, three database drums, and a giant map pin.
  const [hx, hy] = inside('tumour', 0.5, 0.45)
  instances(box, [
    { x: hx, y: hy, w: 62, d: 34, h: 24, colour: c.pale },
    { x: hx, y: hy, w: 30, d: 30, h: 42, colour: c.pale },
    { x: hx, y: hy, w: 20, d: 6, h: 45, colour: c.route },
    { x: hx, y: hy, w: 6, d: 20, h: 45, colour: c.route },
  ])
  const drum = new THREE.CylinderGeometry(0.5, 0.5, 1, 32).translate(0, 0.5, 0)
  for (const layer of [0, 1, 2]) {
    const drums = [0, 1, 2].map((i) => {
      const [x, y] = inside('cns', 0.18 + i * 0.32, 0.45)
      return { x, y, w: 27, d: 27, h: 11, colour: layer === 1 ? c.pale : c.explored }
    })
    instances(drum, drums).position.y = layer * 12
  }
  const bigPin = pin(3.1)
  bigPin.position.copy(at(...inside('map', 0.5, 0.5)))
  scene.add(bigPin)

  // Trees along the edges of each lawn and the river.
  const trees: Block[] = []
  for (const s of stops) {
    if (!s.plaza) continue
    for (let i = 0; i < 34; i++) {
      const edge = -0.04 + random() * 1.08
      const [u, v] = [[edge, -0.05], [-0.05, edge], [1.05, edge]][i % 3]
      const [x, y] = inside(s.id, u, v)
      trees.push({ x, y, w: 6 + random() * 3, d: 6 + random() * 3, h: 9 + random() * 6, colour: c.trunk })
    }
  }
  city.river.forEach(([x, y], i) => {
    for (const side of [-1, 1]) {
      if (random() < 0.25) continue
      const ty = y + (i % 2 ? 6 : -6)
      const tx = x + side * (20 + random() * 6)
      if (city.x.some((nx, n) => Math.abs(city.y[n] - ty) < 12 && Math.abs(nx - tx) < 14)) continue
      trees.push({ x: tx, y: ty, w: 7, d: 7, h: 10 + random() * 6, colour: c.trunk })
    }
  })
  instances(new THREE.ConeGeometry(0.5, 1, 7).translate(0, 0.5, 0), trees)

  function pin(scale: number) {
    const group = new THREE.Group()
    const head = new THREE.Mesh(new THREE.SphereGeometry(6.5, 28, 20), lit(c.route))
    head.position.y = 19
    const point = new THREE.Mesh(new THREE.ConeGeometry(5.9, 17, 28), lit(c.route))
    point.rotation.x = Math.PI
    point.position.y = 8.5
    const dot = new THREE.Mesh(new THREE.SphereGeometry(2.9, 20, 14), lit('#ffffff'))
    dot.position.set(0, 20.5, 4.6)
    group.add(head, point, dot)
    group.traverse((o) => (o.castShadow = true))
    group.scale.setScalar(scale)
    return group
  }

  // --- The route, and what A* explored to find it ----------------------------
  const glow = (colour: string, opacity = 1, through = false) =>
    new THREE.MeshBasicMaterial({
      color: colour, transparent: opacity < 1 || through, opacity, depthTest: !through,
      depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, side: THREE.DoubleSide,
    })
  const STEP = 3

  function polyline(route: number[]) {
    const points: [number, number][] = []
    for (let i = 1; i < route.length; i++) {
      const [a, b] = [route[i - 1], route[i]]
      const n = Math.ceil(Math.hypot(city.x[b] - city.x[a], city.y[b] - city.y[a]) / STEP)
      for (let k = 0; k < n; k++) {
        const t = k / n
        points.push([city.x[a] + (city.x[b] - city.x[a]) * t, city.y[a] + (city.y[b] - city.y[a]) * t])
      }
    }
    const last = route.at(-1)!
    points.push([city.x[last], city.y[last]])
    return points
  }

  function exploredStrips(result: SearchResult) {
    const segments = result.settled
      .filter((n) => result.parent[n] !== -1)
      .map((n): Segment => {
        const p = result.parent[n]
        return [city.x[p], city.y[p], city.x[n], city.y[n]]
      })
    const mesh = strips(segments, 3.4, 0.9, glow(c.explored))
    mesh.receiveShadow = false
    mesh.renderOrder = 1
    return mesh
  }

  function routeStrips(points: [number, number][], colour: string) {
    const group = new THREE.Group()
    const solid = strips(along(points), 6.5, 1.3, glow(colour))
    const ghost = strips(along(points), 6.5, 1.3, glow(colour, 0.28, true))
    solid.renderOrder = 3
    ghost.renderOrder = 2
    group.add(solid, ghost)
    return group
  }

  const reveal = (object: THREE.Object3D, share: number) =>
    object.traverse((o) => {
      if (!(o instanceof THREE.Mesh)) return
      const total = o.geometry.getAttribute('position').count / 6
      o.geometry.setDrawRange(0, Math.round(total * share) * 6)
    })

  const drives = legs.map((leg) => {
    const points = polyline(leg.route)
    const route = routeStrips(points, c.route)
    const explored = exploredStrips(leg)
    scene.add(route, explored)
    return { points, route, explored }
  })

  const car = pin(1.15)
  scene.add(car)

  // --- A visitor's own trip ---------------------------------------------------
  let trip: { group: THREE.Group; route: THREE.Object3D; explored: THREE.Object3D; flag: THREE.Object3D; began: number } | null = null

  function clearTrip() {
    if (!trip) return
    trip.group.traverse((o) => o instanceof THREE.Mesh && o.geometry.dispose())
    scene.remove(trip.group)
    trip = null
    wake()
  }

  function startTrip(target: number): Trip | null {
    const from = nearest(city, car.position.x, car.position.z)
    if (from === target) return null
    clearTrip()
    const result = search(city, from, target, 'astar')
    const group = new THREE.Group()
    const explored = exploredStrips(result)
    const route = routeStrips(polyline(result.route), c.route)
    const flag = pin(0.9)
    flag.position.copy(at(city.x[target], city.y[target]))
    group.add(explored, route, flag)
    reveal(explored, 0)
    reveal(route, 0)
    scene.add(group)
    trip = { group, route, explored, flag, began: performance.now() }
    wake()
    return {
      astar: result.settled.length,
      dijkstra: search(city, from, target, 'dijkstra').settled.length,
    }
  }

  const ray = new THREE.Raycaster()
  const plane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0)
  function driveTo(clientX: number, clientY: number) {
    ray.setFromCamera(
      new THREE.Vector2((clientX / innerWidth) * 2 - 1, 1 - (clientY / innerHeight) * 2), camera,
    )
    const hit = ray.ray.intersectPlane(plane, new THREE.Vector3())
    return hit ? startTrip(nearest(city, hit.x, hit.z)) : null
  }
  function driveAnywhere() {
    const angle = Math.random() * Math.PI * 2
    const reach = 110 + Math.random() * 70
    const target = nearest(
      city, car.position.x + Math.cos(angle) * reach, car.position.z + Math.sin(angle) * reach * 0.7,
    )
    return startTrip(target) ?? driveAnywhereFallback()
  }
  const driveAnywhereFallback = () => startTrip(nearest(city, car.position.x + 150, car.position.z))!

  // --- Camera and frame loop ----------------------------------------------------
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches
  let goal = 0
  let shown = 0
  let frame = 0
  let last = 0
  const look = new THREE.Vector3()

  function pose(progress: number) {
    const p = Math.max(0, Math.min(progress, legs.length))
    const leg = Math.min(Math.floor(p), legs.length - 1)
    const t = p - leg
    // First the search spreads out, then the car follows the answer.
    const driven = ease(clamp((t - 0.22) / 0.78))
    drives.forEach((d, i) => {
      const passed = i < leg
      d.explored.visible = i === leg && t > 0
      reveal(d.route, passed ? 1 : i === leg ? driven : 0)
    })
    reveal(drives[leg].explored, clamp(t / 0.3))

    const { points } = drives[leg]
    const f = driven * (points.length - 1)
    const i = Math.min(Math.floor(f), points.length - 2)
    const [x1, y1] = points[i]
    const [x2, y2] = points[i + 1]
    car.position.copy(at(x1 + (x2 - x1) * (f - i), y1 + (y2 - y1) * (f - i), 1))

    // While parked, look at the plaza. While driving, look at the car, but take
    // corners wide by averaging the road just behind and ahead.
    const sample = (offset: number) => points[Math.max(0, Math.min(points.length - 1, Math.round(f + offset)))]
    const smooth = [-24, -12, 0, 12, 24].map(sample)
    const mean = at(
      smooth.reduce((s, q) => s + q[0], 0) / 5, smooth.reduce((s, q) => s + q[1], 0) / 5,
    )
    const parkedA = 1 - ease(clamp(driven / 0.18))
    const parkedB = ease(clamp((driven - 0.82) / 0.18))
    look.copy(mean)
    look.lerp(at(...stops[leg].centre), parkedA * 0.75)
    look.lerp(at(...stops[leg + 1].centre), parkedB * 0.75)

    const parked = Math.max(parkedA, parkedB)
    const swing = Math.sin(p * 1.9 + 0.5) * 0.38
    const distance = (small ? 470 : 400) - parked * 90
    const pitch = 0.74 + (1 - parked) * 0.14
    camera.position.set(
      look.x + Math.sin(swing) * Math.cos(pitch) * distance,
      Math.sin(pitch) * distance,
      look.z + Math.cos(swing) * Math.cos(pitch) * distance,
    )
    camera.lookAt(look.x, 8, look.z)
    sun.position.set(look.x - 210, 330, look.z + 90)
    sun.target.position.copy(look)
  }

  function render(now: number) {
    frame = 0
    const dt = Math.min((now - last) / 1000, 0.05)
    last = now
    let busy = false
    if (still) shown = Math.round(goal)
    else {
      shown += (goal - shown) * (1 - Math.exp(-dt * 6))
      if (Math.abs(goal - shown) > 0.0004) busy = true
      else shown = goal
    }
    pose(shown)
    if (trip) {
      const t = still ? 1 : clamp((now - trip.began) / 1100)
      reveal(trip.explored, clamp(t / 0.6))
      reveal(trip.route, ease(clamp((t - 0.5) / 0.5)))
      if (t < 1) busy = true
    }
    renderer.render(scene, camera)
    if (busy) wake()
  }
  // Nothing is drawn while the page is idle.
  function wake() {
    if (!frame) frame = requestAnimationFrame(render)
  }

  function resize() {
    const w = innerWidth
    const h = innerHeight
    renderer.setSize(w, h, false)
    camera.aspect = w / h
    // Shift the picture so the action sits beside the text, not behind it.
    if (w >= 1024) camera.setViewOffset(w, h, -w * 0.21, 0, w, h)
    else camera.clearViewOffset()
    camera.updateProjectionMatrix()
    wake()
  }
  resize()
  addEventListener('resize', resize)

  return {
    setProgress(progress, jump) {
      goal = progress
      if (jump) shown = progress
      wake()
    },
    driveTo,
    driveAnywhere,
    clearTrip,
    dispose() {
      cancelAnimationFrame(frame)
      removeEventListener('resize', resize)
      renderer.dispose()
    },
  }
}
