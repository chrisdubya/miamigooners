import type {Metadata} from 'next'

export const siteUrl = new URL('https://miamigooners.com')
export const cardSize = {width: 1200, height: 630}

export const cards = {
  home: {
    url: '/og-image.jpg?v=giralda',
    alt: 'Six Miami Gooners cheering outside The Bar on Giralda Plaza in pixel art.',
  },
  photos: {
    url: '/images/share/photos.jpg',
    alt: 'Miami Gooners Matchday Photos with three pixel-art supporters on the Miami waterfront.',
  },
  shop: {
    url: '/images/share/shop.jpg',
    alt: 'Miami Gooners Club Shop with pixel-art supporters raising an Arsenal scarf at sunset.',
  },
}

type PageDetails = {
  path: string
  title: string
  description: string
  image: {url: string, alt: string}
}

export function pageMetadata({path, title, description, image}: PageDetails): Metadata {
  const url = new URL(image.url, siteUrl)
  const type = url.pathname.endsWith('.png') ? 'image/png' : 'image/jpeg'
  const images = [{url, alt: image.alt, type, ...cardSize}]
  return {
    title,
    description,
    alternates: {canonical: path},
    openGraph: {
      type: 'website',
      siteName: 'Miami Gooners',
      url: path,
      title,
      description,
      images,
    },
    twitter: {
      card: 'summary_large_image',
      site: '@miamigooners',
      title,
      description,
      images,
    },
  }
}
