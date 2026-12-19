import {notFound} from 'next/navigation'
import {getProductByHandle} from '../../../src/utils/shopify'
import type {Metadata} from 'next'
import {cards, pageMetadata} from '../../../src/metadata'
import ProductDetailClient from './ProductDetailClient'

export const revalidate = 300

type Props = {
  params: Promise<{productId: string}>
}

export async function generateMetadata({params}: Props): Promise<Metadata> {
  const {productId} = await params
  const product = await getProductByHandle(productId)

  if (!product) {
    return {title: 'Product Not Found - Miami Gooners Shop'}
  }

  const path = `/shop/${product.handle}`
  const photo = product.images.edges[0]?.node
  return pageMetadata({
    path,
    title: `${product.title} - Miami Gooners Shop`,
    description:
      product.description ||
      `Shop ${product.title} - Official Miami Gooners merchandise`,
    image: photo?.url
      ? {url: `${path}/share.png`, alt: photo.altText || product.title}
      : cards.shop,
  })
}

export default async function ProductDetailPage({params}: Props) {
  const {productId} = await params
  const product = await getProductByHandle(productId)

  if (!product) {
    notFound()
  }

  return <ProductDetailClient product={product} />
}
