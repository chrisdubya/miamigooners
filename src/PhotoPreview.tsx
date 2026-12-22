'use client'
import {useState} from 'react'
import Image from 'next/image'
import type {PhotoItem} from './types/photos'

// Use the other source if just this file is missing from the preferred one.
export function PhotoPreview({photo, large = false, eager = false}: {
  photo: PhotoItem
  large?: boolean
  eager?: boolean
}) {
  const cached = large
    ? `https://storage.googleapis.com/miami-gooners-photos/thumbnails/${photo.id}_w1600.jpg`
    : photo.thumbnailLink
  const [failures, setFailures] = useState(0)
  if (failures >= (cached ? 2 : 1)) return <span>Preview unavailable</span>

  const useCached = cached && (failures === 0 ? !photo.preferDrive : photo.preferDrive)
  const drive = `https://drive.google.com/thumbnail?id=${encodeURIComponent(photo.id)}&sz=w${large ? 1600 : 600}`
  return (
    <Image
      src={useCached ? cached : drive}
      unoptimized={!!useCached}
      alt={photo.description || `Miami Gooners watch party – ${photo.matchLabel}`}
      fill
      sizes={large ? '(max-width: 900px) 100vw, 60vw' : '(max-width: 600px) 100vw, (max-width: 900px) 50vw, 33vw'}
      loading={eager ? 'eager' : 'lazy'}
      fetchPriority={eager ? 'high' : 'auto'}
      style={{objectFit: large ? 'contain' : 'cover'}}
      onError={() => setFailures(failures + 1)}
    />
  )
}
