'use client'
import {ChevronLeft, ChevronRight, ExpandMore} from '@mui/icons-material'
import type {AlbumOption} from './types/photos'
import styles from './Photos.module.css'

const albumDate = new Intl.DateTimeFormat('en-US', {
  month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC',
})

function formatDate(date: string) {
  const parsed = new Date(date)
  return Number.isNaN(parsed.valueOf()) ? date : albumDate.format(parsed)
}

interface PhotosFilterBarProps {
  matches: AlbumOption[]
  activeFilter: string
  onFilterChange: (id: string) => void
}

export function PhotosFilterBar({matches, activeFilter, onFilterChange}: PhotosFilterBarProps) {
  const index = matches.findIndex((match) => match.id === activeFilter)
  if (index < 0) return null
  const current = matches[index]
  return (
    <div className={styles.filter}>
      <div className="mg-wrap">
        <label className="mg-label" htmlFor="match-album">
          Watch party
        </label>
        <button
          aria-label="Newer match"
          aria-disabled={index === 0}
          onClick={() => index > 0 && onFilterChange(matches[index - 1].id)}
        >
          <ChevronLeft />
        </button>
        <div className={styles.picker}>
          <span aria-hidden="true">
            {current.label}
            <time dateTime={current.date}>{formatDate(current.date)}</time>
          </span>
          <ExpandMore />
          <select id="match-album" value={activeFilter} onChange={(e) => onFilterChange(e.target.value)}>
            {matches.map((match) => (
              <option key={match.id} value={match.id}>
                {match.label} · {formatDate(match.date)} ({match.count})
              </option>
            ))}
          </select>
        </div>
        <button
          aria-label="Older match"
          aria-disabled={index === matches.length - 1}
          onClick={() => index < matches.length - 1 && onFilterChange(matches[index + 1].id)}
        >
          <ChevronRight />
        </button>
      </div>
    </div>
  )
}
