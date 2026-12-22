'use client'
import Link from 'next/link'
import Image from 'next/image'
import {ArrowForward, LocalShipping} from '@mui/icons-material'
import {ShopHero} from '../../src/ShopHero'
import {ShopifyProduct, formatPrice} from '../../src/utils/shopify'
import {FREE_SHIPPING_MESSAGE} from '../../src/constants/shipping'
import styles from './Shop.module.css'

export default function ShopContent({products}: {products: ShopifyProduct[]}) {
  return (
    <>
      <ShopHero />
      <div className={`mg-label ${styles.shipping}`}>
        <LocalShipping fontSize="small" /> {FREE_SHIPPING_MESSAGE}
      </div>
      <div className={`mg-wrap ${styles.catalog}`}>
        {!products.length && (
          <div>
            <h2 className="mg-heading">No items available</h2>
            <p>Check back soon for new merchandise!</p>
          </div>
        )}
        {products.map((product, index) => {
          const image = product.images.edges[0]?.node
          const price = product.priceRange.minVariantPrice
          return (
            <Link key={product.id} href={`/shop/${product.handle}`} className={styles.product}>
              <Image
                src={image?.url || '/images/placeholder-tshirt.svg'}
                width={image?.width || 800}
                height={image?.height || 600}
                sizes="(max-width: 739px) 100vw, (max-width: 1200px) 50vw, 560px"
                loading={index === 0 ? 'eager' : 'lazy'}
                fetchPriority={index === 0 ? 'high' : 'auto'}
                alt={image?.altText || ''}
              />
              <div className={styles.title}>
                <h2>{product.title}</h2>
                <span>{formatPrice(price.amount, price.currencyCode)}</span>
              </div>
              <p>{product.description}</p>
              <span className="mg-label">
                View details <ArrowForward fontSize="small" />
              </span>
            </Link>
          )
        })}
      </div>
    </>
  )
}
