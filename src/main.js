import './style.css'
import gsap from 'gsap'
import ScrollTrigger from 'gsap/ScrollTrigger'
import Lenis from 'lenis'
import { createWorld2 } from './gl/world.js'

gsap.registerPlugin(ScrollTrigger)

const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
if (reduced) document.documentElement.classList.add('reduced')

/* ---------------- 3D ---------------- */
let world = null
const canvas = document.getElementById('scene')
try {
  world = createWorld2(canvas, { reduced })
} catch (err) {
  console.warn('[mahalle] WebGL yok, CSS-only moduna düşüldü', err)
  canvas.style.display = 'none'
}

/* ---------------- smooth scroll ---------------- */
const lenis = new Lenis({
  duration: reduced ? 0.01 : 1.1,
  smoothWheel: !reduced,
  smoothTouch: false,
  touchMultiplier: 1.5,
})
lenis.on('scroll', ScrollTrigger.update)
gsap.ticker.add((t) => lenis.raf(t * 1000))
gsap.ticker.lagSmoothing(0)

/* ---------------- scroll → orbit ---------------- */
if (world) {
  ScrollTrigger.create({
    trigger: document.body,
    start: 'top top',
    end: 'bottom bottom',
    onUpdate: (self) => world.setProgress(self.progress),
  })
}

/* ---------------- service rows drive the pins ---------------- */
const pinTip = document.getElementById('pinTip')
const tipName = pinTip ? pinTip.querySelector('.pintip__name') : null
const tipMeta = pinTip ? pinTip.querySelector('.pintip__meta') : null
let activePin = -1
let activeRowRect = null

// leader line from the hovered row to its pin — the explicit "this ↔ that"
const lead = document.createElement('div')
lead.className = 'lead'
document.body.appendChild(lead)

function hideTip() {
  if (pinTip) pinTip.classList.remove('is-on')
  lead.classList.remove('is-on')
}

function placeTip() {
  if (!world || activePin < 0 || !pinTip) return
  const p = world.pinScreen(activePin)
  if (!p || !p.visible) {
    hideTip()
    return
  }

  // keep the chip clear of the header and inside the viewport
  const y = Math.max(p.y, 118)
  const x = Math.min(Math.max(p.x, 96), window.innerWidth - 96)
  pinTip.style.transform = `translate3d(${Math.round(x)}px, ${Math.round(y)}px, 0) translate(-50%, -130%)`

  if (activeRowRect) {
    const x1 = activeRowRect.right - 10
    const y1 = activeRowRect.top + activeRowRect.height / 2
    const dx = x - 26 - x1
    const dy = y - y1
    const len = Math.hypot(dx, dy)
    const ang = Math.atan2(dy, dx)
    lead.style.width = `${Math.round(len)}px`
    lead.style.transform = `translate3d(${Math.round(x1)}px, ${Math.round(y1)}px, 0) rotate(${ang}rad)`
  }
}

document.querySelectorAll('[data-pin]').forEach((row) => {
  const i = Number(row.dataset.pin)
  const enter = () => {
    activePin = i
    activeRowRect = row.getBoundingClientRect()
    if (world) world.setHover(i)
    if (pinTip) {
      tipName.textContent = row.querySelector('h3')?.textContent || ''
      tipMeta.textContent = row.querySelector('.svc__meta')?.textContent || ''
      pinTip.classList.add('is-on')
      lead.classList.add('is-on')
      placeTip()
    }
  }
  const leave = () => {
    activePin = -1
    activeRowRect = null
    if (world) world.setHover(-1)
    hideTip()
  }
  row.addEventListener('mouseenter', enter)
  row.addEventListener('mouseleave', leave)
  row.addEventListener('focus', enter)
  row.addEventListener('blur', leave)
})

if (world) world.setFrameCallback(placeTip)

/* ---------------- rail counter ---------------- */
const railCount = document.getElementById('railCount')
const railFill = document.getElementById('railFill')
const secs = [...document.querySelectorAll('section[data-sec]')]

secs.forEach((sec) => {
  ScrollTrigger.create({
    trigger: sec,
    start: 'top 60%',
    end: 'bottom 60%',
    onEnter: () => setRail(sec.dataset.n),
    onEnterBack: () => setRail(sec.dataset.n),
  })
})

function setRail(n) {
  if (railCount && n && railCount.textContent !== n) {
    railCount.textContent = n
    gsap.fromTo(railCount, { y: 8, opacity: 0 }, { y: 0, opacity: 1, duration: 0.5, ease: 'power2.out' })
  }
}

if (railFill) {
  ScrollTrigger.create({
    trigger: document.body,
    start: 'top top',
    end: 'bottom bottom',
    onUpdate: (self) => {
      railFill.style.transform = `scaleY(${self.progress})`
    },
  })
}

/* ---------------- bar ---------------- */
const bar = document.querySelector('.bar')
ScrollTrigger.create({
  trigger: '.hero',
  start: 'bottom 70',
  onEnter: () => bar.classList.add('is-stuck'),
  onLeaveBack: () => bar.classList.remove('is-stuck'),
})

/* ---------------- reveals ---------------- */
const revealTargets = gsap.utils.toArray(
  '.display, .intro, .hero__actions, .stats, .kicker, .hint, .h2, .tag, .svc__row, .step, .rules li, .voice, .appcard, .foot'
)
revealTargets.forEach((el) => el.classList.add('rv'))

if (!reduced) {
  ScrollTrigger.batch(revealTargets, {
    start: 'top 88%',
    once: true,
    onEnter: (batch) =>
      gsap.to(batch, {
        opacity: 1,
        y: 0,
        duration: 0.9,
        ease: 'power3.out',
        stagger: 0.07,
        overwrite: true,
      }),
  })

  const heroItems = gsap.utils.toArray('.hero .rv')
  gsap.set(heroItems, { y: 26 })
  gsap.to(heroItems, { opacity: 1, y: 0, duration: 1.1, ease: 'power3.out', stagger: 0.1, delay: 0.2 })
} else {
  gsap.set(revealTargets, { opacity: 1, y: 0 })
}

/* ---------------- anchors ---------------- */
document.querySelectorAll('a[href^="#"]').forEach((a) => {
  a.addEventListener('click', (e) => {
    const id = a.getAttribute('href').slice(1)
    const el = document.getElementById(id)
    if (!el) return
    e.preventDefault()
    lenis.scrollTo(el, { duration: 1.5 })
  })
})

/* ---------------- QA hook ---------------- */
window.__mahalle = { world, lenis, ScrollTrigger, gsap }
