import {getProducts} from '../../src/utils/shopify'
import {cards, pageMetadata} from '../../src/metadata'
import ShopContent from './ShopContent'

export const revalidate = 300

export const metadata = pageMetadata({
  path: '/shop',
  title: 'Shop Official Merchandise - Miami Gooners',
  description:
    'Shop official Miami Gooners merchandise. Support the official Arsenal FC supporters club in Miami, FL with authentic gear, apparel, and accessories.',
  image: cards.shop,
})

export default async function Shop() {
  const products = await getProducts()
  return <ShopContent products={products} />
}
