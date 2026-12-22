import type {Metadata, Viewport} from 'next'
import ThemeRegistry from './ThemeRegistry'
import NavigationLoader from './NavigationLoader'
import Providers from './Providers'
import {bodyFont, displayFont, jetbrainsMono} from '../src/font'
import '../styles/globals.css'
import {SpeedInsights} from '@vercel/speed-insights/next'
import {Navbar} from '../src/Navbar'
import {Footer} from '../src/Footer'
import {AnnouncementBanner} from '../src/AnnouncementBanner'
import {AnnouncementModal} from '../src/AnnouncementModal'
import {CookieConsentBanner} from '../src/CookieConsentBanner'
import {LOCATIONS} from '../src/constants/locations'
import {cards, pageMetadata, siteUrl} from '../src/metadata'

const themeColor = '#100C2D'
export const viewport: Viewport = {themeColor}

export const metadata: Metadata = {
  metadataBase: siteUrl,
  ...pageMetadata({
    path: '/',
    title: 'Miami Gooners - Official Arsenal FC Supporters Club in Miami, FL',
    description:
      'Join Miami Gooners, the official Arsenal FC supporters club in Miami, for matchdays at The Bar in Coral Gables, events and club merchandise.',
    image: cards.home,
  }),
  icons: {
    icon: [
      {url: '/favicon-32x32.png?v=giralda', sizes: '32x32', type: 'image/png'},
      {url: '/favicon-16x16.png?v=giralda', sizes: '16x16', type: 'image/png'},
    ],
    shortcut: '/favicon.ico?v=giralda',
    apple: {url: '/apple-touch-icon.png?v=giralda', sizes: '180x180', type: 'image/png'},
    other: {rel: 'mask-icon', url: '/safari-pinned-tab.svg?v=giralda', color: '#DC0B25'},
  },
  manifest: '/site.webmanifest?v=giralda',
  other: {
    'msapplication-TileColor': themeColor,
    'msapplication-config': '/browserconfig.xml?v=giralda',
  },
}

export default function RootLayout({children}: {children: React.ReactNode}) {
  return (
    <html lang="en" className={`${bodyFont.variable} ${displayFont.variable} ${jetbrainsMono.variable}`}>
      <head>
        <meta name="emotion-insertion-point" content="" />
        <script
          type="application/ld+json"
          suppressHydrationWarning
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              '@context': 'https://schema.org',
              '@type': 'SportsClub',
              name: 'Miami Gooners',
              url: siteUrl.href,
              logo: new URL('/android-chrome-512x512.png?v=giralda', siteUrl).href,
              image: new URL(cards.home.url, siteUrl).href,
              description:
                'Official Arsenal FC Supporters Club in Miami, FL',
              sameAs: [
                'https://instagram.com/miamigooners',
                'https://twitter.com/miamigooners',
              ],
              location: LOCATIONS.map((loc) => ({
                '@type': 'Place',
                name: loc.name,
                address: {
                  '@type': 'PostalAddress',
                  streetAddress: loc.street,
                  addressLocality: loc.city,
                  addressRegion: loc.region,
                  postalCode: loc.postalCode,
                  addressCountry: 'US',
                },
              })),
            }),
          }}
        />
      </head>
      {/* The consent script reserves the banner's space before first paint. */}
      <body suppressHydrationWarning>
        {/*
          Google Consent Mode v2. Until analytics_storage is granted, GA4 sets no
          cookies and sends only cookieless pings. Returning visitors who already
          accepted are read straight from localStorage, so there's no flicker and
          no lost pageview.

          The gtag loader is injected from here rather than written as a JSX
          <script async src>: React hoists those into <head>, which would let the
          library run before this consent default is queued. Creating the element
          ourselves keeps the order deterministic — consent, then config, then load.
        */}
        <script
          dangerouslySetInnerHTML={{
            __html: `
              window.dataLayer = window.dataLayer || [];
              function gtag(){dataLayer.push(arguments);}
              var mgConsent = 'denied';
              var savedConsent;
              try {
                savedConsent = localStorage.getItem('miami-gooners-cookie-consent-v1');
                if (savedConsent === 'granted') mgConsent = 'granted';
              } catch (e) {}
              if (savedConsent !== 'denied' && savedConsent !== 'granted' && !navigator.globalPrivacyControl) {
                document.body.dataset.cookiePending = '';
              }
              gtag('consent', 'default', {
                analytics_storage: mgConsent,
                ad_storage: 'denied',
                ad_user_data: 'denied',
                ad_personalization: 'denied',
                wait_for_update: 500
              });
              gtag('js', new Date());
              gtag('config', 'G-1ZGEWQ7JLM');
              var mgTag = document.createElement('script');
              mgTag.async = true;
              mgTag.src = 'https://www.googletagmanager.com/gtag/js?id=G-1ZGEWQ7JLM';
              document.head.appendChild(mgTag);
            `,
          }}
        />
        <ThemeRegistry>
          <NavigationLoader />
          <Providers>
            <a className="skip-link" href="#main">Skip to main content</a>
            <AnnouncementBanner />
            <Navbar />
            <CookieConsentBanner />
            <main id="main" tabIndex={-1}>{children}</main>
            <Footer />
            <AnnouncementModal />
            {process.env.VERCEL && <SpeedInsights />}
          </Providers>
        </ThemeRegistry>
      </body>
    </html>
  )
}
