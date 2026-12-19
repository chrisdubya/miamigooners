'use client'
import {useState, useMemo} from 'react'
import {Accordion, AccordionSummary, AccordionDetails, Button} from '@mui/material'
import ExpandMoreIcon from '@mui/icons-material/ExpandMore'
import {DateTime} from 'luxon'
import {Event} from './Event'
import {EventType} from '../types'
import {normalizeTeam} from './utils/normalizeTeam'
import styles from './Matches.module.css'

const COMPETITION_FILTERS = [
  'All',
  'Pre-season',
  'Premier League',
  'UEFA Champions League',
  'FA Cup',
  'Carabao Cup',
] as const

// Competitions grouped under the single "Pre-season" chip
const PRE_SEASON_COMPETITIONS = ['Pre-season Friendly', 'Emirates Cup', 'FA Community Shield']

// A match stays under Upcoming until this long after kickoff, so it stays
// visible while it is still being played
const MATCH_WINDOW_HOURS = 2

type FilterType = (typeof COMPETITION_FILTERS)[number]

export const AllEvents = ({
  events,
  photoMatchMap = {},
}: {
  events: EventType[]
  photoMatchMap?: Record<string, string>
}) => {
  const [filter, setFilter] = useState<FilterType>('All')

  const parseDate = (dateUtc: string) =>
    DateTime.fromFormat(dateUtc, "yyyy-MM-dd HH:mm:ss'Z'", {
      zone: 'utc',
    }).setZone('America/New_York')

  const {upcomingEvents, pastEvents} = useMemo(() => {
    const now = DateTime.now().setZone('America/New_York')
    const upcoming: EventType[] = []
    const past: EventType[] = []

    events.forEach((event) => {
      const eventDate = parseDate(event.DateUtc)
      if (eventDate.plus({hours: MATCH_WINDOW_HOURS}) > now) {
        upcoming.push(event)
      } else {
        past.push(event)
      }
    })

    upcoming.sort((a, b) => parseDate(a.DateUtc).toMillis() - parseDate(b.DateUtc).toMillis())
    past.sort((a, b) => parseDate(b.DateUtc).toMillis() - parseDate(a.DateUtc).toMillis())

    return {upcomingEvents: upcoming, pastEvents: past}
  }, [events])

  const filterEvents = (list: EventType[]) => {
    if (filter === 'All') return list
    if (filter === 'Pre-season')
      return list.filter((e) => e.competition && PRE_SEASON_COMPETITIONS.includes(e.competition))
    return list.filter((e) => e.competition === filter)
  }

  const filteredUpcoming = filterEvents(upcomingEvents)
  const filteredPast = filterEvents(pastEvents)

  return (
    <section className={`mg-wrap ${styles.matches}`} id="matches" aria-labelledby="matches-heading">
      <div className={styles.heading}>
        <h2 className="mg-heading" id="matches-heading">
          Matches
        </h2>
        <p className="mg-label">Miami time · ET</p>
      </div>
      <div className={styles.filters} role="group" aria-label="Filter matches by competition">
        {COMPETITION_FILTERS.map((comp) => (
          <button
            key={comp}
            className="mg-choice"
            aria-pressed={filter === comp}
            onClick={() => setFilter(comp)}
          >
            {comp}
          </button>
        ))}
      </div>
      <select
        className={styles.mobileFilter}
        aria-label="Filter matches by competition"
        value={filter}
        onChange={(e) => setFilter(e.target.value as FilterType)}
      >
        {COMPETITION_FILTERS.map((comp) => (
          <option key={comp} value={comp}>
            {comp === 'All' ? 'All competitions' : comp}
          </option>
        ))}
      </select>
      <MatchList key={`upcoming-${filter}`} events={filteredUpcoming} />
      {filteredPast.length > 0 && (
        <MatchList key={`past-${filter}`} events={filteredPast} photoMatchMap={photoMatchMap} past />
      )}
    </section>
  )
}

function MatchList({
  events,
  photoMatchMap,
  past = false,
}: {
  events: EventType[]
  photoMatchMap?: Record<string, string>
  past?: boolean
}) {
  const [showAll, setShowAll] = useState(false)
  const id = past ? 'past-results' : 'upcoming-matches'
  const initial = 6

  return (
    <Accordion defaultExpanded className={styles.board}>
      <AccordionSummary
        expandIcon={<ExpandMoreIcon color="secondary" />}
        id={`${id}-header`}
        aria-controls={`${id}-content`}
      >
        <span className={styles.subhead}>{past ? 'Past matches' : 'Upcoming matches'}</span>
      </AccordionSummary>
      <AccordionDetails sx={{padding: 0}}>
        {!events.length && <p className={styles.empty}>No upcoming matches</p>}
        {events.slice(0, showAll ? events.length : initial).map((event, index) => {
          const opp = event.AwayTeam === 'Arsenal' ? event.HomeTeam : event.AwayTeam
          const date = event.DateUtc.split(' ')[0]
          const normalized = normalizeTeam(opp)
          return (
            <Event
              key={`${event.DateUtc}-${opp}`}
              event={event}
              index={index}
              past={past}
              photoMatchId={photoMatchMap?.[`${normalized}|${date}`]}
            />
          )
        })}
        {events.length > initial && (
          <div className={styles.more}>
            <Button onClick={() => setShowAll(!showAll)} aria-expanded={showAll}>
              {showAll ? 'Show fewer' : `Show all ${events.length} ${past ? 'results' : 'fixtures'}`}
            </Button>
          </div>
        )}
      </AccordionDetails>
    </Accordion>
  )
}
