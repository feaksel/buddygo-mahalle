import * as THREE from 'three'
import { buildDog } from './dog.js'

/**
 * "Mahalle" concept scene — daylight, isometric, map-like.
 * A small city block you look down on; five buildings carry an orange pin,
 * one per BuddyGo service. Hovering a card in the DOM lights its pin.
 */

const C = {
  bg: 0xf3ede3,
  ground: 0xe4dccd,
  road: 0xcfc5b4,
  grass: 0x9fb08a,
  walls: [0xd9a08a, 0xc9d2b6, 0xe8ddc9, 0xafc3c9, 0xe0b99a, 0xd6cfe0],
  roofs: [0xb8735c, 0x8d9a78, 0xa8917a, 0x7f95a0],
  pin: 0xd2603a,
  ink: 0x2a2723,
}

export function createWorld2(canvas, { reduced = false } = {}) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' })
  const portrait = () => window.innerWidth < 760
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, portrait() ? 1.5 : 1.9))
  renderer.setSize(window.innerWidth, window.innerHeight, false)
  renderer.outputColorSpace = THREE.SRGBColorSpace
  renderer.toneMapping = THREE.ACESFilmicToneMapping
  renderer.toneMappingExposure = 1.02
  renderer.shadowMap.enabled = !reduced
  renderer.shadowMap.type = THREE.PCFSoftShadowMap

  const scene = new THREE.Scene()
  scene.background = new THREE.Color(C.bg)
  scene.fog = new THREE.Fog(C.bg, 46, 92)

  const camera = new THREE.PerspectiveCamera(34, window.innerWidth / window.innerHeight, 0.1, 200)

  /* ---------------- ground slab ---------------- */
  const slab = new THREE.Mesh(
    new THREE.BoxGeometry(44, 1.6, 44),
    new THREE.MeshStandardMaterial({ color: C.ground, roughness: 0.95 })
  )
  slab.position.y = -0.8
  slab.receiveShadow = true
  scene.add(slab)

  // grass patches for texture
  const grassMat = new THREE.MeshStandardMaterial({ color: C.grass, roughness: 1 })
  for (let i = 0; i < 9; i++) {
    const g = new THREE.Mesh(new THREE.BoxGeometry(4 + Math.random() * 4, 0.08, 3 + Math.random() * 4), grassMat)
    g.position.set((Math.random() - 0.5) * 34, 0.05, (Math.random() - 0.5) * 34)
    g.receiveShadow = true
    scene.add(g)
  }

  // roads: a cross plus a ring
  const roadMat = new THREE.MeshStandardMaterial({ color: C.road, roughness: 0.98 })
  const roadA = new THREE.Mesh(new THREE.BoxGeometry(9, 0.1, 40), roadMat)
  roadA.position.y = 0.06
  scene.add(roadA)
  const roadB = new THREE.Mesh(new THREE.BoxGeometry(40, 0.1, 9), roadMat)
  roadB.position.y = 0.06
  scene.add(roadB)

  /* ---------------- buildings ---------------- */
  const buildings = []
  const windowMat = new THREE.MeshStandardMaterial({ color: 0x3a4a52, roughness: 0.25, metalness: 0.1 })

  function makeBuilding(w, h, d, wallColor, roofColor) {
    const g = new THREE.Group()

    const body = new THREE.Mesh(
      new THREE.BoxGeometry(w, h, d),
      new THREE.MeshStandardMaterial({ color: wallColor, roughness: 0.88 })
    )
    body.position.y = h / 2
    body.castShadow = true
    body.receiveShadow = true
    g.add(body)

    const roof = new THREE.Mesh(
      new THREE.BoxGeometry(w * 1.06, 0.35, d * 1.06),
      new THREE.MeshStandardMaterial({ color: roofColor, roughness: 0.9 })
    )
    roof.position.y = h + 0.17
    roof.castShadow = true
    g.add(roof)

    // window strips on two faces
    const rows = Math.max(1, Math.floor(h / 1.5))
    const cols = Math.max(1, Math.floor(w / 1.5))
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const win = new THREE.Mesh(new THREE.PlaneGeometry(0.52, 0.72), windowMat)
        win.position.set(-w / 2 + 0.75 + c * 1.5, 0.9 + r * 1.5, d / 2 + 0.01)
        g.add(win)
      }
    }

    return g
  }

  const layout = [
    [-11, -9, 7, 4.2, 6],
    [-11, 1, 6, 3.2, 7],
    [-11, 11, 5, 5.0, 5],
    [0, -12, 6, 3.6, 5],
    [0, 12, 7, 4.6, 6],
    [11, -9, 6, 5.2, 6],
    [11, 1, 7, 3.4, 7],
    [11, 11, 5, 4.0, 5],
    [-20, -20, 4, 2.6, 4],
    [20, 20, 4, 2.8, 4],
  ]

  layout.forEach(([x, z, w, h, d], i) => {
    const b = makeBuilding(w, h, d, C.walls[i % C.walls.length], C.roofs[i % C.roofs.length])
    b.position.set(x, 0.1, z)
    b.rotation.y = ((i % 3) - 1) * 0.06
    scene.add(b)
    buildings.push({ group: b, x, z, h, w, d })
  })

  /* ---------------- trees ---------------- */
  const trunkMat = new THREE.MeshStandardMaterial({ color: 0x8a6f52, roughness: 0.95 })
  const leafMats = [
    new THREE.MeshStandardMaterial({ color: 0x7f9668, roughness: 0.95, flatShading: true }),
    new THREE.MeshStandardMaterial({ color: 0x93a87c, roughness: 0.95, flatShading: true }),
  ]
  for (let i = 0; i < 18; i++) {
    const g = new THREE.Group()
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.16, 1.2, 6), trunkMat)
    trunk.position.y = 0.6
    trunk.castShadow = true
    g.add(trunk)
    const crown = new THREE.Mesh(new THREE.IcosahedronGeometry(0.85, 0), leafMats[i % 2])
    crown.position.y = 1.7
    crown.castShadow = true
    g.add(crown)
    const s = 0.8 + Math.random() * 0.7
    g.scale.setScalar(s)
    // keep trees off the roads
    let x = (Math.random() - 0.5) * 36
    let z = (Math.random() - 0.5) * 36
    if (Math.abs(x) < 6) x += x < 0 ? -6 : 6
    if (Math.abs(z) < 6) z += z < 0 ? -6 : 6
    g.position.set(x, 0.1, z)
    scene.add(g)
  }

  /* ---------------- mascot on the street ---------------- */
  const dog = buildDog()
  dog.root.scale.multiplyScalar(0.62)
  dog.root.position.set(-3.6, 0.1, 4.6)
  dog.root.rotation.y = -0.75
  scene.add(dog.root)

  /* ---------------- pins (one per service) ---------------- */
  const pinGroup = new THREE.Group()
  scene.add(pinGroup)

  const pinTargets = [
    { i: 1, x: -11, z: 1, y: 3.2 }, // Köpek Gezdirme
    { i: 3, x: 0, z: -12, y: 3.6 }, // Yatılı Bakım
    { i: 5, x: 11, z: -9, y: 5.2 }, // Günlük Bakım
    { i: 6, x: 11, z: 1, y: 3.4 }, // Yatılı Ziyaret
    { i: 2, x: -11, z: 11, y: 5.0 }, // Ev Ziyareti
  ]

  const pinGeoHead = new THREE.SphereGeometry(0.46, 20, 16)
  const pinGeoTip = new THREE.ConeGeometry(0.46, 0.95, 20)
  const pins = []

  pinTargets.forEach((t, idx) => {
    const mat = new THREE.MeshStandardMaterial({ color: C.pin, roughness: 0.45, emissive: C.pin, emissiveIntensity: 0 })
    const g = new THREE.Group()

    const head = new THREE.Mesh(pinGeoHead, mat)
    head.position.y = 0.55
    head.castShadow = true
    g.add(head)

    const tip = new THREE.Mesh(pinGeoTip, mat)
    tip.position.y = 0
    tip.rotation.x = Math.PI
    tip.castShadow = true
    g.add(tip)

    const dot = new THREE.Mesh(
      new THREE.SphereGeometry(0.16, 12, 10),
      new THREE.MeshStandardMaterial({ color: 0xfff6ee, roughness: 0.3 })
    )
    dot.position.set(0, 0.58, 0.34)
    g.add(dot)

    g.position.set(t.x, t.y + 1.2, t.z)
    pinGroup.add(g)
    pins.push({ group: g, mat, base: t.y + 1.2, phase: idx * 0.9, hover: 0 })
  })

  /* ---------------- lights (daylight) ---------------- */
  const hemi = new THREE.HemisphereLight(0xfff8ee, 0xd9cfbe, 1.25)
  scene.add(hemi)

  const sun = new THREE.DirectionalLight(0xfff2d8, 2.3)
  sun.position.set(22, 30, 14)
  sun.castShadow = renderer.shadowMap.enabled
  if (sun.castShadow) {
    sun.shadow.mapSize.set(2048, 2048)
    const d = 40
    sun.shadow.camera.left = -d
    sun.shadow.camera.right = d
    sun.shadow.camera.top = d
    sun.shadow.camera.bottom = -d
    sun.shadow.camera.near = 1
    sun.shadow.camera.far = 110
    sun.shadow.bias = -0.0004
    sun.shadow.normalBias = 0.02
  }
  scene.add(sun)

  // warm bounce from the ground so the shaded faces don't go grey
  const bounce = new THREE.DirectionalLight(0xffd9b0, 0.45)
  bounce.position.set(-18, 6, -12)
  scene.add(bounce)

  /* ---------------- camera rig ---------------- */
  const target = new THREE.Vector3(0, 1.6, 0)
  const camPos = new THREE.Vector3()
  let progress = 0
  let smooth = 0
  let hoverIndex = -1
  let hoverEase = 0

  function radius() {
    return portrait() ? 34 : 27
  }

  function place() {
    const p = smooth
    const angle = -0.62 + p * 1.15
    const r = radius() - p * 1.6
    const h = (portrait() ? 20 : 16.5) + p * 2.2
    camPos.set(Math.cos(angle) * r, h, Math.sin(angle) * r)
    camera.position.copy(camPos)
    camera.lookAt(target)
  }

  place()

  function resize() {
    const w = window.innerWidth
    const h = window.innerHeight
    camera.aspect = w / h
    camera.fov = portrait() ? 42 : 34
    camera.updateProjectionMatrix()
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, portrait() ? 1.5 : 1.9))
    renderer.setSize(w, h, false)
    place()
  }
  window.addEventListener('resize', resize)

  /* ---------------- loop ---------------- */
  let raf = 0
  let last = performance.now()
  let t = 0

  function frame(now) {
    const dt = Math.min((now - last) / 1000, 0.05)
    last = now
    t += dt

    smooth += (progress - smooth) * (reduced ? 1 : 0.07)
    place()

    dog.animate(t, 0.75)

    pins.forEach((p, i) => {
      const wanted = i === hoverIndex ? 1 : 0
      p.hover += (wanted - p.hover) * 0.14
      const bob = Math.sin(t * 1.1 + p.phase) * 0.22
      p.group.position.y = p.base + bob + p.hover * 0.55
      const s = 1 + p.hover * 0.42
      p.group.scale.setScalar(s)
      p.mat.emissiveIntensity = p.hover * 0.45
    })

    renderer.render(scene, camera)
    if (onFrame) onFrame()
    raf = requestAnimationFrame(frame)
  }
  raf = requestAnimationFrame(frame)

  let onFrame = null

  function dispose() {
    cancelAnimationFrame(raf)
    window.removeEventListener('resize', resize)
    renderer.dispose()
  }

  return {
    setProgress: (p) => {
      progress = p
    },
    setHover: (i) => {
      hoverIndex = i
    },
    setFrameCallback: (fn) => {
      onFrame = fn
    },
    pinScreen: (i) => {
      const p = pins[i]
      if (!p) return null
      const v = p.group.position.clone()
      v.y += 1.05
      v.project(camera)
      return {
        x: (v.x * 0.5 + 0.5) * window.innerWidth,
        y: (-v.y * 0.5 + 0.5) * window.innerHeight,
        visible: v.z < 1,
      }
    },
    resize,
    dispose,
    renderer,
    scene,
    camera,
    dog,
    pins,
  }
}
