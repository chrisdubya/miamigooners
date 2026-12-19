import {readFile} from 'node:fs/promises'
import {join} from 'node:path'
import {ImageResponse} from 'next/og'
import {cardSize} from '../../../../src/metadata'
import {getProductByHandle} from '../../../../src/utils/shopify'

async function productPhoto(src: string) {
  const url = new URL(src)
  if (url.origin !== 'https://cdn.shopify.com') return
  url.searchParams.set('width', '720')
  const response = await fetch(url, {
    headers: {Accept: 'image/jpeg,image/png'},
    signal: AbortSignal.timeout(4000),
    redirect: 'error',
    next: {revalidate: 300},
  })
  const type = response.headers.get('content-type')?.split(';')[0]
  if (!response.ok || (type !== 'image/jpeg' && type !== 'image/png')) return
  return `data:${type};base64,${Buffer.from(await response.arrayBuffer()).toString('base64')}`
}

// ImageResponse renders plain image elements directly into the share card.
/* eslint-disable @next/next/no-img-element */
export async function GET(_request: Request, {params}: {params: Promise<{productId: string}>}) {
  const {productId} = await params
  const [product, background] = await Promise.all([
    getProductByHandle(productId),
    readFile(join(process.cwd(), 'public/images/share/shop.jpg')),
  ])
  if (!product) return new Response(null, {status: 404})

  // The shop illustration stands on its own if the product photo is unavailable.
  const src = product.images.edges[0]?.node.url
  const photo = src && await productPhoto(src).catch(() => undefined)
  return new ImageResponse(
    <div style={{display: 'flex', ...cardSize}}>
      <img alt="" src={`data:image/jpeg;base64,${background.toString('base64')}`} {...cardSize} />
      {photo && (
        <div style={{
          display: 'flex', position: 'absolute', left: 584, top: 34,
          border: '8px solid #100C2D', background: '#FFF7E7', padding: 10,
          boxShadow: '0 10px #DC0B25, 0 16px #100C2D',
        }}>
          <img alt="" src={photo} width={520} height={520} style={{objectFit: 'contain'}} />
        </div>
      )}
    </div>,
    {
      ...cardSize,
      headers: {'Cache-Control': 'public, max-age=300, s-maxage=300, stale-while-revalidate=3600'},
    },
  )
}
