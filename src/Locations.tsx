'use client'
import {useState} from 'react'
import Image from 'next/image'
import {Button} from '@mui/material'
import {Directions, Map} from '@mui/icons-material'
import {LOCATIONS, WatchLocation, directionsUrl, fullAddress, mapEmbedUrl} from './constants/locations'
import styles from './Locations.module.css'

// Keep the embed opt-in. Google Maps sets its own cookies.
function LocationMap({location}: {location: WatchLocation}) {
  const [loaded, setLoaded] = useState(false)
  return (
    <div className={styles.map}>
      {loaded ? (
        <iframe
          src={mapEmbedUrl(location)}
          title={`Map of ${location.name}`}
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
          allowFullScreen
        />
      ) : (
        <>
          <Image src="/images/hero/giralda.webp" fill quality={65} sizes="100vw" alt="" className={styles.preview} />
          <Button variant="outlined" startIcon={<Map />} onClick={() => setLoaded(true)}>
            Show map
          </Button>
          <small>Loads Google Maps, which may set its own cookies.</small>
        </>
      )}
    </div>
  )
}

export function Locations() {
  return (
    <section id="locations" tabIndex={-1} className={styles.venue} aria-labelledby="locations-heading">
      <div className="mg-scarf" />
      {LOCATIONS.map((location, index) => (
        <div className={`mg-wrap ${styles.split}`} key={location.id}>
          <div>
            {index === 0 && (
              <>
                <p className={styles.kicker}>Official Arsenal Supporters Branch · Miami, FL</p>
                <h2 className="mg-heading" id="locations-heading">
                  Where we watch
                </h2>
                <p className={styles.copy}>
                  Join Miami’s{' '}
                  <a
                    href="https://www.arsenalamerica.com/branches/"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    official Arsenal supporters club
                  </a>{' '}
                  at {location.name} for every match. Follow us on{' '}
                  <a href="https://www.instagram.com/miamigooners/">Instagram</a> or{' '}
                  <a href="https://twitter.com/miamigooners">X</a> for updates.
                </p>
              </>
            )}
            <address className={styles.address}>
              <Image
                src="/images/hero/pin.png"
                className="mg-pixel"
                width={30}
                height={36}
                alt=""
                unoptimized
              />
              <div>
                <a href={location.url} target="_blank" rel="noopener noreferrer">
                  {location.name}
                </a>
                <p>{fullAddress(location)}</p>
              </div>
            </address>
            <Button
              href={directionsUrl(location)}
              target="_blank"
              rel="noopener noreferrer"
              variant="contained"
              startIcon={<Directions />}
              aria-label={`Directions to ${location.name}, ${fullAddress(location)}`}
            >
              Directions
            </Button>
          </div>
          <LocationMap location={location} />
        </div>
      ))}
    </section>
  )
}
