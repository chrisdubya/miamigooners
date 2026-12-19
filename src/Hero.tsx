'use client'
import {useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type RefObject} from 'react'
import Image from 'next/image'
import Link from 'next/link'
import {jetbrainsMono} from './font'
import {LOCATIONS} from './constants/locations'
import {streetStyle, walk} from './plazaCamera'
import {usePlazaOrbit} from './usePlazaOrbit'
import styles from './Hero.module.css'

// Each pair of sprite rows faces down Giralda, then up toward the entrance.
// Start is a fraction of the trip, including the turn into The Bar.
const supporters = [
  {start: 0.85, size: 1.02, stride: 0.82, lane: 0.4},
  {start: 0.74, size: 0.94, stride: 0.76, lane: -1.2},
  {start: 0.62, size: 1.04, stride: 0.84, lane: 1, cheers: true},
  {start: 0.44, size: 0.91, stride: 0.77, lane: -1.2},
  {start: 0.34, size: 1.03, stride: 0.83, lane: 0.8},
  {start: 0.25, size: 0.98, stride: 0.78, lane: -0.2},
]

// Matches the order of the speech bubbles in chants.png.
const chants = ['Arsenal!', 'COYG!', 'Vamos!', 'Gooners!']
const bar = LOCATIONS.find(location => location.id === 'the-bar')

function MatchdayScene({actions, paused}: {actions: RefObject<HTMLDivElement | null>, paused: boolean}) {
  const {image, canvas, ready, camera, view, manual, turn, onKeyDown, dragging, handlers} = usePlazaOrbit(paused)
  const rotated = view.yaw !== 0 || view.tilt !== 0 || view.framing !== 0
  const plaza = useRef<HTMLDivElement>(null)
  const shout = useRef<HTMLDivElement>(null)
  const count = useRef(0)
  const [rally, setRally] = useState<{id: number, leader: number} | null>(null)

  useEffect(() => {
    if (!rally) return
    const timeout = window.setTimeout(() => setRally(null), 2000)
    return () => window.clearTimeout(timeout)
  }, [rally])

  function startChant(selected?: number) {
    const street = plaza.current!
    const bounds = street.getBoundingClientRect()
    const fans = Array.from(street.children, child => child.getBoundingClientRect())
    const center = (fan: DOMRect) => fan.left + fan.width / 2
    // The button picks a fan near the middle of the visible walk, even on
    // phones where much of Giralda is cropped off the left of the screen.
    const start = Math.max(0, bounds.left + bounds.width * 0.12)
    const door = bounds.left + bounds.width * 0.62
    const target = (start + door) / 2
    const distance = (index: number) => Math.abs(center(fans[index]) - target)
    const leader = selected ?? fans.reduce((best, _, i) => distance(i) < distance(best) ? i : best, 0)
    setRally({id: count.current++, leader})
  }

  useLayoutEffect(() => {
    if (!rally) return
    const street = plaza.current!
    const bounds = street.getBoundingClientRect()
    const fan = street.children[rally.leader].getBoundingClientRect()
    const center = fan.left + fan.width / 2
    // Move the speech bubble beside the fan when the buttons are overhead.
    const buttons = actions.current!.getBoundingClientRect()
    const width = Math.max(108, Math.min(230, bounds.width * 0.125))
    const height = width * 18 / 63
    const above = fan.top - fan.height * (supporters[rally.leader].cheers ? 0.45 : 0.29)
    const beside = center - width / 2 < buttons.right && above - height < buttons.bottom + 14
    const x = beside ? fan.right + width / 2 + 6 : center
    const y = beside ? Math.max(fan.top + height / 2, buttons.bottom + 14 + height) : above
    const style = shout.current!.style
    style.setProperty('--width', `${width / bounds.width * 100}%`)
    style.setProperty('--x', `${(x - bounds.left) / bounds.width * 100}%`)
    style.setProperty('--column', beside ? '100%' : '0%')
    style.bottom = `${(bounds.bottom - y) / bounds.height * 100}%`
  }, [rally, camera, actions])

  return (
    <>
      <div
        className={styles.scene}
        data-ready={ready}
        data-dragging={dragging}
        style={streetStyle(camera) as CSSProperties}
        {...handlers}
      >
        <Image
          ref={image}
          draggable={false}
          src="/images/hero/giralda.webp"
          alt="Pixel art of Arsenal supporters walking down Giralda Plaza to The Bar in Coral Gables"
          fill priority unoptimized
        />
        <canvas ref={canvas} hidden={!ready || !rotated} aria-hidden="true" />
        <div className={styles.lights} />
        {bar && (
          <a className={styles.venue} href="#locations" draggable={false} aria-label={`Where we watch at ${bar.name}, ${bar.street}`}>
            <span>{bar.street}</span>
          </a>
        )}
        {/* The moving fans are shortcuts to the stationary chant button. */}
        <div className={styles.plaza} ref={plaza} data-rally={!!rally} aria-hidden="true">
          {supporters.map(({start, size, stride, lane, cheers}, index) => (
            <div
              key={index}
              className={styles.supporter}
              data-cheering={cheers}
              onClick={() => startChant(index)}
              style={{
                ...walk(camera, lane, size),
                '--row': 2 * index,
                '--start': start,
                '--stride': `${stride}s`,
              } as CSSProperties}
            >
              {cheers && <span className={styles.chant} />}
              {rally && (
                <span
                  key={rally.id}
                  className={styles.cheer}
                  style={{animationDelay: `${Math.abs(rally.leader - index) * 95}ms`}}
                />
              )}
            </div>
          ))}
        </div>
        {rally && (
          <div
            ref={shout}
            key={rally.id}
            className={styles.shout}
            aria-hidden="true"
            style={{
              '--line': `${(rally.id % chants.length) * 100 / (chants.length - 1)}%`,
            } as CSSProperties}
          />
        )}
      </div>
      {ready && (
        <div role="group" aria-label="Rotate the view of Giralda Plaza" className={`${styles.orbit} ${jetbrainsMono.className}`} onKeyDown={onKeyDown}>
          <button aria-label="Rotate left" onClick={() => turn(view.yaw - 0.5)}><span /></button>
          <button {...handlers} aria-label="Reset view" title="Drag to rotate or click to reset" onClick={() => turn(0, 0, 0)}>
            <svg aria-hidden="true" viewBox="0 0 24 20" width="24" height="20" fill="currentColor">
              <path d="M6 1h12v2h3v2h2v6h-2V7h-2V5h-3V3H8v2H5v2H3v4h2v2h3v2h6v-3h2v2h2v2h2v2h-4v2h-2v-3H6v-2H3v-2H1V5h2V3h3z"/>
              <path fill="#ffce62" d="M10 6h4v2h2v3h-2v2h-4v-2H8V8h2z"/>
            </svg>
            <span>{rotated && (manual || paused) ? 'Reset view' : 'Drag to rotate'}</span>
          </button>
          <button aria-label="Rotate right" onClick={() => turn(view.yaw + 0.5)}><span /></button>
        </div>
      )}
      <button className={`${styles.rally} ${jetbrainsMono.className}`} onClick={() => startChant()}>
        Start a chant
      </button>
      <span className="sr-only" role="status">
        {rally && `The supporters cheer together. ${chants[rally.id % chants.length]}`}
      </span>
    </>
  )
}

export const Hero = () => {
  const [paused, setPaused] = useState(false)
  const [inView, setInView] = useState(true)
  const hero = useRef<HTMLElement>(null)
  const actions = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting))
    observer.observe(hero.current!)
    return () => observer.disconnect()
  }, [])

  const scrollToMatches = () => {
    document.getElementById('matches')?.scrollIntoView({
      behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
    })
  }

  return (
    <section className={styles.hero} ref={hero} data-paused={paused || !inView}>
      <div className={styles.stars} aria-hidden="true" />

      <div className={styles.intro}>
        <h1>
          <Image
            src="/images/hero/miami-gooners.png"
            width={77}
            height={30}
            alt="Miami Gooners"
            priority
            unoptimized
          />
        </h1>
        <p>Arsenal&apos;s Official Supporters Club in Miami</p>
        <div className={`${styles.actions} ${jetbrainsMono.className}`} ref={actions}>
          <button onClick={scrollToMatches}>
            <span className={styles.play} aria-hidden="true" />
            Next Match
          </button>
          <Link href="/shop">Visit Shop</Link>
        </div>
      </div>

      <MatchdayScene actions={actions} paused={paused || !inView} />
      <button
        className={styles.motion}
        aria-label={paused ? 'Play animation' : 'Pause animation'}
        onClick={() => setPaused(!paused)}
      >
        <span className={paused ? styles.play : styles.pause} aria-hidden="true" />
      </button>
    </section>
  )
}
