'use client'
import {useState, useMemo, useOptimistic, useTransition} from 'react'
import {useRouter} from 'next/navigation'
import {PhotosFilterBar} from '../../src/PhotosFilterBar'
import {PhotoGrid} from '../../src/PhotoGrid'
import {PhotoLightbox} from '../../src/PhotoLightbox'
import type {AlbumOption, MatchFolder, PhotoItem} from '../../src/types/photos'

interface PhotosContentProps {
  matches: AlbumOption[]
  activeMatch?: MatchFolder
  preferDrive: boolean
}

export default function PhotosContent({matches, activeMatch, preferDrive}: PhotosContentProps) {
  const router = useRouter()
  const [pending, startTransition] = useTransition()
  const [filter, setFilter] = useOptimistic(activeMatch?.id ?? '')
  const [openPhoto, setOpenPhoto] = useState<PhotoItem | null>(null)

  function changeAlbum(id: string) {
    startTransition(() => {
      setFilter(id)
      router.replace(`/matchday-photos?match=${encodeURIComponent(id)}`, {scroll: false})
    })
    // In landscape, scrolling to the top can put the focused picker off screen.
    if (window.matchMedia('(max-height: 480px)').matches) return
    window.scrollTo({top: 0, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth'})
  }

  const visible: PhotoItem[] = useMemo(() => {
    if (!activeMatch) return []
    return activeMatch.files
      .map((file) => ({
        ...file,
        preferDrive,
        matchLabel: activeMatch.label,
        aspect: file.imageMediaMetadata
          ? file.imageMediaMetadata.width / file.imageMediaMetadata.height
          : file.videoMediaMetadata
            ? file.videoMediaMetadata.width / file.videoMediaMetadata.height
            : 1.5,
      }))
      .sort(
        (a, b) =>
          new Date(b.createdTime).getTime() - new Date(a.createdTime).getTime()
      )
  }, [activeMatch, preferDrive])

  return (
    <>
      <PhotosFilterBar
        matches={matches}
        activeFilter={filter}
        onFilterChange={changeAlbum}
      />
      <p className="mg-wrap mg-label" role="status">{pending ? 'Loading matchday photos…' : ''}</p>
      <PhotoGrid
        photos={visible}
        match={activeMatch}
        onOpen={setOpenPhoto}
      />
      {openPhoto && activeMatch && visible.some(item => item.id === openPhoto.id) && (
        <PhotoLightbox
          photo={openPhoto}
          photos={visible}
          match={activeMatch}
          onClose={() => setOpenPhoto(null)}
          onNavigate={setOpenPhoto}
        />
      )}
    </>
  )
}
