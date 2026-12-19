'use client'
import Image from 'next/image'
import type {PhotoItem} from './types/photos'
import styles from './Photos.module.css'

function relTime(iso: string): string {
  const then = new Date(iso).getTime()
  const now = Date.now()
  const diff = Math.max(0, now - then)
  const days = diff / (1000 * 60 * 60 * 24)
  if (days < 1) return 'today'
  if (days < 2) return 'yesterday'
  if (days < 7) return `${Math.floor(days)}d ago`
  if (days < 30) return `${Math.floor(days / 7)}w ago`
  return new Date(iso).toLocaleDateString('en-US', {month: 'short', day: 'numeric'})
}

function fmtDuration(seconds: number): string {
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`
}

interface PhotoCardProps {
  photo: PhotoItem
  onOpen: () => void
  priority?: boolean
}

export const PhotoCard = ({photo, onOpen, priority = false}: PhotoCardProps) => {
  const isVideo = photo.mimeType?.startsWith('video/')
  const durationSec =
    isVideo && photo.videoMediaMetadata
      ? Math.round(parseInt(photo.videoMediaMetadata.durationMillis, 10) / 1000)
      : 0

  return (
    <button className={styles.print} onClick={onOpen}>
      <span className={styles.image} style={{aspectRatio: photo.aspect || 1.5}}>
        <Image
          src={photo.thumbnailLink || '/images/hero/giralda.webp'}
          alt={photo.description || `Miami Gooners watch party – ${photo.matchLabel}`}
          fill
          unoptimized
          priority={priority}
          style={{objectFit: 'cover'}}
        />
      </span>
      {isVideo && (
        <span className={styles.video}>▶ Video {durationSec > 0 && fmtDuration(durationSec)}</span>
      )}
      <span className={styles.caption}>
        <span>{photo.matchLabel}</span>
        <time dateTime={photo.createdTime} suppressHydrationWarning>
          {relTime(photo.createdTime)}
        </time>
      </span>
    </button>
  )
}
