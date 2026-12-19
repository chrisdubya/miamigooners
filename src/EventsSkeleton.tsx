'use client'
import {Skeleton} from '@mui/material'

export function EventsSkeleton() {
  return (
    <div
      id="matches"
      className="mg-wrap"
      role="status"
      aria-label="Loading fixtures"
      style={{paddingBlock: 56}}
    >
      <Skeleton variant="text" width="45%" height={64} />
      <Skeleton variant="rectangular" height={44} sx={{mb: 3}} />
      {Array.from({length: 6}, (_, i) => (
        <Skeleton
          key={i}
          variant="rectangular"
          height={96}
          sx={{mb: 0.5, bgcolor: 'background.paper'}}
        />
      ))}
    </div>
  )
}
