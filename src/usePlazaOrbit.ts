import {useEffect, useLayoutEffect, useMemo, useRef, useState} from 'react'
import type {KeyboardEvent, MouseEvent, PointerEvent} from 'react'
import {home, plazaCamera, type Orbit} from './plazaCamera'
import type {createPlaza} from './giraldaMesh'

const limit = (value: number) => Math.max(-1, Math.min(1, value))
const sweep = 0.55
const cycleMs = 24000
const resumeDelay = 5000

export function usePlazaOrbit(paused: boolean) {
  const image = useRef<HTMLImageElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const renderer = useRef<ReturnType<typeof createPlaza>>(null)
  const [ready, setReady] = useState(false)
  const [view, setView] = useState(home)
  const current = useRef(home)
  const direction = useRef(1)
  const [manual, setManual] = useState(false)
  const resume = useRef<number | undefined>(undefined)
  const [dragging, setDragging] = useState(false)
  const camera = useMemo(() => plazaCamera(view), [view])
  const frame = useRef(0)
  const drag = useRef<{id: number, x: number, y: number, view: Orbit, distance: number} | null>(null)
  const moved = useRef(false)

  useEffect(() => {
    const photo = image.current!
    const surface = canvas.current!
    let cancelled = false
    async function setup() {
      try {
        // A srcset image reports density-adjusted natural dimensions. Decode
        // the same cached URL without srcset so WebGL allocates the full texture.
        const texture = new Image()
        texture.src = photo.currentSrc
        const [{createPlaza}] = await Promise.all([import('./giraldaMesh'), texture.decode()])
        await new Promise(requestAnimationFrame)
        if (cancelled) return
        renderer.current = createPlaza(surface, texture)
        setReady(!!renderer.current)
      } catch {
        // Keep the original animated illustration on devices without WebGL.
        setReady(false)
      }
    }
    function onLoss() {
      cancelAnimationFrame(frame.current)
      setReady(false)
      setView(home)
    }
    if (photo.complete && photo.naturalWidth) setup()
    else photo.addEventListener('load', setup, {once: true})
    surface.addEventListener('webglcontextlost', onLoss)
    return () => {
      cancelled = true
      window.clearTimeout(resume.current)
      cancelAnimationFrame(frame.current)
      photo.removeEventListener('load', setup)
      surface.removeEventListener('webglcontextlost', onLoss)
      renderer.current?.dispose()
      renderer.current = null
    }
  }, [])

  useLayoutEffect(() => {
    current.current = view
    if (ready && view !== home) renderer.current?.draw(camera)
  }, [ready, camera, view])

  useEffect(() => {
    if (!ready || manual || paused) return
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)')
    let animation: number

    function play() {
      cancelAnimationFrame(animation)
      if (reduced.matches || document.hidden) return

      // Join the sweep at the nearest angle, keeping the direction of travel.
      const from = current.current
      const angle = Math.asin(limit(from.yaw / sweep))
      const start = direction.current > 0 ? angle : Math.PI - angle
      let previous = performance.now()
      let elapsed = 0
      function step(now: number) {
        animation = requestAnimationFrame(step)
        const delta = now - previous
        if (delta < 1000 / 30 - 1) return
        previous = now
        if (drag.current) return
        elapsed += Math.min(delta, 100)
        const phase = start + 2 * Math.PI * elapsed / cycleMs
        direction.current = Math.sign(Math.cos(phase))
        const t = Math.min(1, elapsed / 3200)
        const blend = t * t * (3 - 2 * t)
        setView({
          yaw: from.yaw * (1 - blend) + sweep * Math.sin(phase) * blend,
          tilt: from.tilt * (1 - blend),
          framing: from.framing * (1 - blend) + 0.7 * blend,
        })
      }
      animation = requestAnimationFrame(step)
    }

    play()
    reduced.addEventListener('change', play)
    document.addEventListener('visibilitychange', play)
    return () => {
      cancelAnimationFrame(animation)
      reduced.removeEventListener('change', play)
      document.removeEventListener('visibilitychange', play)
    }
  }, [ready, manual, paused])

  function holdView() {
    window.clearTimeout(resume.current)
    setManual(true)
    resume.current = window.setTimeout(() => setManual(false), resumeDelay)
  }

  function turn(yaw: number, tilt = view.tilt, framing = view.framing) {
    cancelAnimationFrame(frame.current)
    holdView()
    const target = {yaw: limit(yaw), tilt: limit(tilt), framing}
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setView(target)
      return
    }
    const start = performance.now()
    function step(now: number) {
      const t = Math.min(1, Math.max(0, (now - start) / 260))
      const remaining = (1 - t) ** 3
      setView({
        yaw: target.yaw + (view.yaw - target.yaw) * remaining,
        tilt: target.tilt + (view.tilt - target.tilt) * remaining,
        framing: target.framing + (view.framing - target.framing) * remaining,
      })
      if (t < 1) frame.current = requestAnimationFrame(step)
    }
    frame.current = requestAnimationFrame(step)
  }

  function onKeyDown(event: KeyboardEvent) {
    switch (event.key) {
      case 'ArrowLeft': turn(view.yaw - 0.25); break
      case 'ArrowRight': turn(view.yaw + 0.25); break
      case 'ArrowUp': turn(view.yaw, view.tilt + 0.25); break
      case 'ArrowDown': turn(view.yaw, view.tilt - 0.25); break
      case 'Home': turn(0, 0, 0); break
      default: return
    }
    event.preventDefault()
  }

  function onPointerDown(event: PointerEvent) {
    if (event.button !== 0 || !event.isPrimary) return
    cancelAnimationFrame(frame.current)
    moved.current = false
    const distance = image.current!.clientWidth * 0.23
    drag.current = {id: event.pointerId, x: event.clientX, y: event.clientY, view, distance}
  }

  function onPointerMove(event: PointerEvent<HTMLElement>) {
    const from = drag.current
    if (!from || event.pointerId !== from.id) return
    if (!event.buttons) return endDrag(event)
    const dx = event.clientX - from.x
    const dy = event.pointerType === 'touch' ? 0 : event.clientY - from.y
    if (!moved.current) {
      if (Math.hypot(dx, dy) < 6) return
      event.currentTarget.setPointerCapture(event.pointerId)
      moved.current = true
      window.clearTimeout(resume.current)
      setManual(true)
      setDragging(true)
    }
    setView({
      yaw: limit(from.view.yaw + dx / from.distance),
      tilt: limit(from.view.tilt + dy / (from.distance * 0.6)),
      framing: from.view.framing,
    })
  }

  function endDrag(event: PointerEvent) {
    // Touch starts with implicit capture on the child (e.g. a fan). Its
    // release bubbles when the stage takes over the horizontal swipe.
    if (event.type === 'lostpointercapture' && event.target !== event.currentTarget) return
    if (event.pointerId !== drag.current?.id) return
    drag.current = null
    if (moved.current) holdView()
    setDragging(false)
  }

  function onClickCapture(event: MouseEvent) {
    if (moved.current && event.detail > 0) {
      event.preventDefault()
      event.stopPropagation()
    }
  }

  const handlers = ready ? {
    onPointerDown, onPointerMove, onPointerUp: endDrag, onPointerCancel: endDrag,
    onLostPointerCapture: endDrag, onPointerLeave: endDrag, onClickCapture,
  } : {}

  return {image, canvas, ready, camera, view, onKeyDown, dragging, handlers}
}
