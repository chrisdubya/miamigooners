import {unstable_cache} from 'next/cache'
import type {PhotosData} from '../types/photos'

const MANIFEST_URL =
  'https://storage.googleapis.com/miami-gooners-photos/manifest.json'

// A sync can publish an album before the bucket has any of its previews.
// Check the cover once per cache interval so the first render can choose a
// working source. Each image still has its own fallback for partial syncs.
export const missingCover = unstable_cache(async (id: string) => {
  try {
    const url = `https://storage.googleapis.com/miami-gooners-photos/thumbnails/${encodeURIComponent(id)}_w600.jpg`
    const res = await fetch(url, {method: 'HEAD', signal: AbortSignal.timeout(1500)})
    return res.status === 404
  } catch {
    return false
  }
}, ['album-cover'], {revalidate: 300})

function emptyPhotosData(): PhotosData {
  return {
    matches: [],
    stats: {
      totalFiles: 0,
      totalMatches: 0,
      contributors: 0,
      lastSync: new Date().toISOString(),
    },
    sharedFolderLink: '',
  }
}

// The raw manifest exceeds Next's 2 MB fetch cache limit. Cache only the
// gallery fields and keep Drive owner details (including old emails) off the client.
const loadGallery = unstable_cache(async (): Promise<PhotosData> => {
  const res = await fetch(MANIFEST_URL, {cache: 'no-store'})
  if (!res.ok) throw new Error(`Manifest fetch failed: ${res.status}`)
  const data: PhotosData = await res.json()
  return {
    stats: data.stats,
    sharedFolderLink: data.sharedFolderLink,
    matches: data.matches.map((match) => ({
      ...match,
      files: match.files.map(file => ({
        id: file.id,
        name: file.name,
        mimeType: file.mimeType,
        description: file.description,
        createdTime: file.createdTime,
        thumbnailLink: file.thumbnailLink,
        originalUrl: file.originalUrl,
        size: file.size,
        imageMediaMetadata: file.imageMediaMetadata,
        videoMediaMetadata: file.videoMediaMetadata,
      })),
    })),
  }
}, [MANIFEST_URL], {revalidate: 300})

export async function getMatchPhotos(): Promise<PhotosData> {
  try {
    return await loadGallery()
  } catch (error) {
    console.error('Error fetching photo manifest:', error)
    return emptyPhotosData()
  }
}
