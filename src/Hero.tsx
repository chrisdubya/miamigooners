'use client'
import {useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type RefObject} from 'react'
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

function MatchdayScene({actions, paused, togglePause}: {
  actions: RefObject<HTMLDivElement | null>
  paused: boolean
  togglePause: () => void
}) {
  const {image, canvas, ready, camera, view, onKeyDown, dragging, handlers} = usePlazaOrbit(paused)
  const rotated = view.yaw !== 0 || view.tilt !== 0 || view.framing !== 0
  const plaza = useRef<HTMLDivElement>(null)
  const shout = useRef<HTMLDivElement>(null)
  const count = useRef(0)
  const [rally, setRally] = useState<{id: number, leader: number} | null>(null)
  const [cheerReady, setCheerReady] = useState(false)

  useEffect(() => {
    // Decode the actual images we'll reveal, including on a cold cache.
    // If the sheet fails, keep the walking poses and show the chant bubble.
    const poses = plaza.current!.querySelectorAll('img')
    Promise.all(Array.from(poses, pose => pose.decode()))
      .then(() => setCheerReady(true))
      .catch(() => setCheerReady(false))
  }, [])

  useEffect(() => {
    if (!rally) return
    const timeout = window.setTimeout(() => setRally(null), 2000)
    return () => window.clearTimeout(timeout)
  }, [rally])

  function startChant(leader: number) {
    // Restart a chant in progress without remounting any of the images.
    if (rally) {
      plaza.current!.querySelectorAll('img').forEach(pose => {
        for (const jump of pose.getAnimations()) jump.currentTime = 0
      })
    }
    setRally({id: count.current++, leader})
  }

  function handleSceneKey(event: KeyboardEvent<HTMLDivElement>) {
    if (event.target !== event.currentTarget) return
    if (event.key === ' ' && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    if (event.key !== 'Enter' && event.key !== ' ') {
      if (ready) onKeyDown(event)
      return
    }
    event.preventDefault()
    if (event.repeat) return
    if (event.key === ' ') return togglePause()

    // A keyboard chant starts near the middle of the visible walk.
    const street = plaza.current!
    const bounds = street.getBoundingClientRect()
    const fans = Array.from(street.children, child => child.getBoundingClientRect())
    const center = (fan: DOMRect) => fan.left + fan.width / 2
    const start = Math.max(0, bounds.left + bounds.width * 0.12)
    const door = bounds.left + bounds.width * 0.62
    const target = (start + door) / 2
    const distance = (index: number) => Math.abs(center(fans[index]) - target)
    startChant(fans.reduce((best, _, i) => distance(i) < distance(best) ? i : best, 0))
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
        role="group"
        aria-label="Giralda Plaza"
        aria-describedby="plaza-keys"
        tabIndex={0}
        onKeyDown={handleSceneKey}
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
          fill
          quality={65}
          sizes="100vw"
          loading="eager"
          fetchPriority="high"
        />
        <canvas ref={canvas} hidden={!ready || !rotated} aria-hidden="true" />
        <div className={styles.lights} />
        {bar && (
          <a className={styles.venue} href="#locations" draggable={false} aria-label={`Where we watch at ${bar.name}, ${bar.street}`}>
            <span>{bar.street}</span>
          </a>
        )}
        <div className={styles.plaza} ref={plaza} data-rally={rally && (cheerReady ? 'cheer' : 'pending')} aria-hidden="true">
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
              <span className={styles.cheer}>
                <Image
                  src="/images/hero/cheer.png"
                  alt=""
                  width={448}
                  height={504}
                  loading="eager"
                  unoptimized
                  draggable={false}
                  style={{animationDelay: rally ? `${Math.abs(rally.leader - index) * 95}ms` : undefined}}
                />
              </span>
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
      <span className={styles.keys} id="plaza-keys">
        {ready && 'Arrow keys to rotate · Home to reset · '}
        Enter to chant<span className={styles.pauseHint}> · Space to {paused ? 'play' : 'pause'}</span>
      </span>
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
    const matches = document.getElementById('matches')
    matches?.focus({preventScroll: true})
    matches?.scrollIntoView({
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
            preload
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

      <MatchdayScene actions={actions} paused={paused || !inView} togglePause={() => setPaused(value => !value)} />
      <button
        className={styles.motion}
        aria-label={paused ? 'Play animation' : 'Pause animation'}
        onClick={() => setPaused(value => !value)}
      >
        <svg width="18" height="18" viewBox="0 0 18 18" fill="currentColor" aria-hidden="true">
          <path d={paused ? 'M4 2v14l12-7z' : 'M3 2h4v14H3zM11 2h4v14h-4z'} />
        </svg>
      </button>
    </section>
  )
}
