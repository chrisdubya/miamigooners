import {Suspense} from 'react'
import {EventsSection} from './EventsSection'
import {EventsSkeleton} from '../src/EventsSkeleton'
import {Hero} from '../src/Hero'
import {Locations} from '../src/Locations'

export default function Home() {
  return (
    <>
      <Hero />
      <Locations />
      <Suspense fallback={<EventsSkeleton />}>
        <EventsSection />
      </Suspense>
    </>
  )
}
