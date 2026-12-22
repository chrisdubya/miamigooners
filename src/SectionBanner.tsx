import type {ReactNode} from 'react'
import Image from 'next/image'
import styles from './SectionBanner.module.css'

// The fourth frame of each cheer is its peak pose, on an 8 by 6 sprite sheet.
export function Supporter({row}: {row: number}) {
  return (
    <span
      aria-hidden="true"
      className={styles.fan}
      style={{backgroundPosition: `calc(300% / 7) ${row * 20}%`}}
    />
  )
}

export function SectionBanner({
  title,
  label,
  children,
  fans,
}: {
  title: string
  label: string
  children: ReactNode
  fans: number[]
}) {
  return (
    <section className={styles.outer}>
      <div className={styles.banner}>
        <div className={styles.sky} aria-hidden="true">
          <Image src="/images/hero/biscayne.webp" alt="" width={1774} height={887} sizes="100vw" loading="eager" fetchPriority="high" />
          <div className={styles.pavement}>
            <Image src="/images/hero/biscayne.webp" alt="" width={1774} height={887} sizes="100vw" />
          </div>
        </div>
        <div className={`mg-wrap ${styles.inner}`}>
          <div className={styles.content}>
            <p className="mg-label">{label}</p>
            <h1 className="mg-title">{title}</h1>
            {children}
          </div>
          <div className={styles.crowd} aria-hidden="true">
            {fans.map((row) => (
              <Supporter key={row} row={row} />
            ))}
          </div>
        </div>
      </div>
      <div className="mg-scarf" />
    </section>
  )
}
