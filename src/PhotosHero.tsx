import type {PhotosData} from './types/photos'
import {SectionBanner} from './SectionBanner'

export function PhotosHero({stats}: {stats: PhotosData['stats']}) {
  return (
    <SectionBanner title="Matchday photos" label="Miami Gooners" fans={[3, 1, 4]}>
      <p>
        {stats.totalFiles.toLocaleString('en-US')} photos · {stats.totalMatches} matches
      </p>
    </SectionBanner>
  )
}
