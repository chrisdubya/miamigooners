'use client'
import {PhotoCard} from './PhotoCard'
import {OpponentTitle} from './OpponentTitle'
import type {PhotoItem, MatchFolder} from './types/photos'
import styles from './Photos.module.css'

interface PhotoGridProps {
  photos: PhotoItem[]
  match?: MatchFolder
  onOpen: (photo: PhotoItem) => void
}

export function PhotoGrid({photos, match, onOpen}: PhotoGridProps) {
  return (
    <section className={`mg-wrap ${styles.gallery}`}>
      {match ? (
        <div className={styles.heading} aria-live="polite">
          <div>
            <p className="mg-label">{match.competition}</p>
            <h2 className="mg-heading">
              <OpponentTitle opponent={match.opponent} label={match.label} fallbackColor={match.teamColor} />
              {match.isHome !== null && <small> ({match.isHome ? 'H' : 'A'})</small>}
            </h2>
            <p>
              {new Date(match.date).toLocaleDateString('en-US', {
                weekday: 'long',
                year: 'numeric',
                month: 'long',
                day: 'numeric',
                timeZone: 'UTC',
              })}{' '}
              · {photos.length} {photos.length === 1 ? 'photo' : 'photos'}
            </p>
          </div>
          <div className={styles.score}>
            {match.result && (
              <span className="mg-result" data-result={match.result}>
                {match.result}
              </span>
            )}
            {match.score}
          </div>
        </div>
      ) : (
        <h2 className="mg-heading">No photos yet</h2>
      )}
      <div className={styles.grid}>
        {photos.map((photo, i) => (
          <PhotoCard key={photo.id} photo={photo} onOpen={() => onOpen(photo)} position={i + 1} />
        ))}
      </div>
    </section>
  )
}
