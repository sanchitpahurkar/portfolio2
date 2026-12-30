'use client'

import { useEffect, useRef } from 'react'

const REST_WIDTH = 62
const REST_LIGHT = [62, 46]

// Animates two things inside its children: the letters of a <SplitHeading> widen near the pointer
// (after one intro ripple), and the light of a <Portrait> follows it. Runs only while something moves.
export default function KineticSection({ children, ...props }) {
  const root = useRef(null)
  const motion = useRef({ raf: 0, pointer: null, target: REST_LIGHT, light: [...REST_LIGHT], widths: null, start: 0 })

  function run() {
    const m = motion.current
    if (m.raf || !root.current || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const chars = [...root.current.querySelectorAll('.title-char')]
    const light = root.current.querySelector('[data-light]')
    if (m.widths?.length !== chars.length) m.widths = chars.map(() => REST_WIDTH)

    const tick = (now) => {
      const age = (now - m.start) / 1000 - 0.5
      let moving = age < 2.6
      const rects = m.pointer ? chars.map((c) => c.getBoundingClientRect()) : null
      chars.forEach((c, i) => {
        let target = REST_WIDTH
        if (rects) {
          const r = rects[i]
          const distance = Math.hypot(m.pointer[0] - (r.left + r.width / 2), m.pointer[1] - (r.top + r.height / 2))
          target += 50 * Math.max(0, 1 - distance / (r.height * 0.95))
        } else if (age > 0 && age < 2.4) {
          const position = age * 6 - 1.5
          target += 46 * Math.max(0, 1 - Math.abs(position - Number(c.style.getPropertyValue('--i'))) / 2)
        }
        m.widths[i] += (target - m.widths[i]) * 0.13
        if (Math.abs(target - m.widths[i]) > 0.15) moving = true
        c.style.fontStretch = `${m.widths[i].toFixed(1)}%`
      })
      m.light = m.light.map((v, i) => v + (m.target[i] - v) * 0.1)
      if (Math.abs(m.target[0] - m.light[0]) + Math.abs(m.target[1] - m.light[1]) > 0.1) moving = true
      light?.style.setProperty('--lx', `${m.light[0].toFixed(1)}%`)
      light?.style.setProperty('--ly', `${m.light[1].toFixed(1)}%`)
      m.raf = moving ? requestAnimationFrame(tick) : 0
    }
    m.raf = requestAnimationFrame(tick)
  }

  useEffect(() => {
    const m = motion.current
    m.start = performance.now()
    run()
    return () => {
      cancelAnimationFrame(m.raf)
      m.raf = 0
    }
  }, [])

  function handleMove(e) {
    if (e.pointerType === 'touch') return
    const m = motion.current
    m.pointer = [e.clientX, e.clientY]
    const light = root.current.querySelector('[data-light]')
    if (light) {
      const r = light.getBoundingClientRect()
      const clamp = (v) => Math.max(38, Math.min(78, v))
      m.target = [clamp(((e.clientX - r.left) / r.width) * 100), clamp(((e.clientY - r.top) / r.height) * 100)]
    }
    run()
  }

  function handleLeave() {
    motion.current.pointer = null
    motion.current.target = REST_LIGHT
    run()
  }

  return (
    <section ref={root} onPointerMove={handleMove} onPointerLeave={handleLeave} {...props}>
      {children}
    </section>
  )
}
