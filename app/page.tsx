import {Suspense} from 'react'
import {EventsSection} from './EventsSection'
import {EventsSkeleton} from '../src/EventsSkeleton'
import {Footer} from '../src/Footer'
import {Hero} from '../src/Hero'
import {Locations} from '../src/Locations'

export default function Home() {
  return (
    <>
      <Hero />
      <div>
        <Locations />
        <Suspense fallback={<EventsSkeleton />}>
          <EventsSection />
        </Suspense>
        <Footer />
      </div>
    </>
  )
}
