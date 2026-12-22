'use client'
import {Button} from '@mui/material'
import Link from 'next/link'
import {DateTime} from 'luxon'
import {EventType} from '../types'
import {OpponentTitle} from './OpponentTitle'
import styles from './Matches.module.css'

interface EventProps {
  index: number
  event: EventType
  past?: boolean
  photoMatchId?: string
}

function matchResult(arsenal: number, opponent: number, winnerOnPenalties?: string) {
  if (arsenal !== opponent) return arsenal > opponent ? 'W' : 'L'
  if (winnerOnPenalties) return winnerOnPenalties === 'Arsenal' ? 'W' : 'L'
  return 'D'
}

export function Event({index, event, past, photoMatchId}: EventProps) {
  const home = event.HomeTeam === 'Arsenal'
  const opponent = home ? event.AwayTeam : event.HomeTeam
  const kickoff = DateTime.fromFormat(event.DateUtc, "yyyy-MM-dd HH:mm:ss'Z'", {zone: 'utc'}).setZone(
    'America/New_York'
  )
  const days = kickoff
    .startOf('day')
    .diff(DateTime.now().setZone('America/New_York').startOf('day'), 'days').days
  const countdown = days <= 0 ? 'Today' : days === 1 ? 'Tomorrow' : `In ${days} days`
  const ars = home ? event.HomeTeamScore : event.AwayTeamScore
  const opp = home ? event.AwayTeamScore : event.HomeTeamScore
  const scored = past && ars != null && opp != null
  const result = scored && matchResult(ars, opp, event.winnerOnPenalties)
  const next = !past && index === 0

  return (
    <article className={styles.fixture} data-next={next}>
      <time className={styles.date} dateTime={kickoff.toISO() ?? undefined}>
        <span>{kickoff.toFormat('ccc · yyyy')}</span>
        <b>{kickoff.toFormat('dd MMM')}</b>
        <span className={styles.short}>{kickoff.toFormat('ccc d MMM yyyy')}</span>
      </time>
      <div className={styles.team}>
        <h4>
          <OpponentTitle opponent={opponent} /> <small>({home ? 'H' : 'A'})</small>
        </h4>
        <p>{event.competition}</p>
      </div>
      <div className={styles.stadium}>{event.Location}</div>
      <div className={styles.kickoff}>
        {scored ? (
          <div>
            <span className="mg-result" data-result={result}>
              {result}
            </span>{' '}
            {ars} – {opp}
          </div>
        ) : (
          <b>{kickoff.toFormat('h:mm a')}</b>
        )}
        <small>{past ? scored && kickoff.toFormat('h:mm a') : countdown}</small>
      </div>
      <div className={styles.action}>
        {past && photoMatchId ? (
          <Link href={`/matchday-photos?match=${photoMatchId}`} prefetch={false}>
            View photos<span className="sr-only"> vs {opponent}, {kickoff.toFormat('MMM d, yyyy')}</span> <span aria-hidden="true">↗</span>
          </Link>
        ) : !past && event.rsvpLink ? (
          <Button
            variant="contained"
            href={event.rsvpLink}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`RSVP for Arsenal vs ${opponent}, ${kickoff.toFormat('MMM d, yyyy')} (opens in new tab)`}
          >
            RSVP
          </Button>
        ) : (
          next && <a href="#locations">The Bar ↗</a>
        )}
      </div>
    </article>
  )
}
