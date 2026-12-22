import {cards, pageMetadata, siteUrl} from '../../src/metadata'
import {getMatchPhotos, missingCover} from '../../src/utils/googleDrive'
import {getAllEvents} from '../../src/utils/events'
import PhotosContent from './PhotosContent'
import {PhotosHero} from '../../src/PhotosHero'
import type {MatchFolder} from '../../src/types/photos'
import {normalizeTeam} from '../../src/utils/normalizeTeam'

export const metadata = pageMetadata({
  path: '/matchday-photos',
  title: 'Matchday Photos - Miami Gooners | Arsenal Watch Party Photos in Miami',
  description:
    'Browse matchday photos from Miami Gooners Arsenal watch parties at The Bar in Coral Gables, FL.',
  image: cards.photos,
})

export default async function MatchdayPhotos({searchParams}: {
  searchParams: Promise<{match?: string}>
}) {
  const [data, events, query] = await Promise.all([
    getMatchPhotos(),
    getAllEvents().catch(() => []),
    searchParams,
  ])

  // Send the picker options and the selected album, not every file in the archive.
  const matches = data.matches.filter(match => match.files.length)
  const options = matches.map(({id, label, date, files}) => ({id, label, date, count: files.length}))
  const selected = matches.find(match => match.id === query.match) ?? matches[0]

  function withResult(match: MatchFolder): MatchFolder {
    const event = events.find((e) => {
      const opp =
        e.AwayTeam === 'Arsenal' ? e.HomeTeam : e.AwayTeam
      const eventDate = e.DateUtc.split(' ')[0]
      return (
        normalizeTeam(opp) === normalizeTeam(match.opponent) &&
        eventDate === match.date
      )
    })

    if (!event) return match

    const isHome = event.AwayTeam !== 'Arsenal'
    const homeScore = event.HomeTeamScore
    const awayScore = event.AwayTeamScore
    const hasScore =
      homeScore !== undefined &&
      homeScore !== null &&
      awayScore !== undefined &&
      awayScore !== null

    let result = ''
    let score: string | null = null

    if (hasScore) {
      const arsScore = event.HomeTeam === 'Arsenal' ? homeScore : awayScore
      const oppScore = event.HomeTeam === 'Arsenal' ? awayScore : homeScore
      score = `${arsScore} - ${oppScore}`

      if (arsScore > oppScore) result = 'W'
      else if (arsScore < oppScore) result = 'L'
      else if (event.winnerOnPenalties === 'Arsenal') result = 'W'
      else if (event.winnerOnPenalties) result = 'L'
      else result = 'D'
    }

    return {
      ...match,
      competition: event.competition || match.competition,
      result,
      score,
      isHome,
    }
  }

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: 'Matchday Photos - Miami Gooners',
    description:
      'Photos from Miami Gooners Arsenal watch parties at The Bar in Coral Gables, FL.',
    url: 'https://miamigooners.com/matchday-photos',
    image: new URL(cards.photos.url, siteUrl).href,
    isPartOf: {
      '@type': 'WebSite',
      name: 'Miami Gooners',
      url: 'https://miamigooners.com',
    },
    about: {
      '@type': 'SportsClub',
      name: 'Miami Gooners',
    },
    numberOfItems: data.stats.totalFiles,
  }

  return (
    <>
      <script
        type="application/ld+json"
        suppressHydrationWarning
        dangerouslySetInnerHTML={{__html: JSON.stringify(jsonLd)}}
      />
      <PhotosHero stats={data.stats} />
      <PhotosContent
        matches={options}
        activeMatch={selected && withResult(selected)}
        preferDrive={selected ? await missingCover(selected.files[0].id) : false}
      />
    </>
  )
}
