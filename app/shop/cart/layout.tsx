import type {Metadata} from 'next'
import {cards, pageMetadata} from '../../../src/metadata'

export const metadata: Metadata = {
  ...pageMetadata({
    path: '/shop/cart',
    title: 'Cart - Miami Gooners Shop',
    description: 'Review your Miami Gooners merchandise before checkout.',
    image: cards.shop,
  }),
  robots: {
    index: false,
    follow: true,
  },
}

export default function CartLayout({children}: {children: React.ReactNode}) {
  return children
}
