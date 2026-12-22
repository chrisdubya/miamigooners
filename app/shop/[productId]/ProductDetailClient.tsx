'use client'
import {Box, Typography, Button, Container} from '@mui/material'
import Link from 'next/link'
import styles from '../Shop.module.css'
import {ProductImageGallery} from '../../../src/ProductImageGallery'
import {CartButton} from '../../../src/CartButton'
import Grid from '@mui/material/Grid'
import {ArrowBack, ShoppingCart, LocalShipping} from '@mui/icons-material'
import {ShopifyProduct, formatPrice} from '../../../src/utils/shopify'
import {FREE_SHIPPING_MESSAGE} from '../../../src/constants/shipping'
import {useEffect, useState} from 'react'
import {useCart} from '../../../src/context/CartContext'

export default function ProductDetailClient({product}: {product: ShopifyProduct}) {
  const {addItem} = useCart()

  const getFirstAvailableVariant = () => {
    const availableVariant = product.variants.edges.find(({node}) => node.availableForSale)?.node
    return availableVariant || product.variants.edges[0]?.node
  }

  const [selectedVariant, setSelectedVariant] = useState(getFirstAvailableVariant)
  const [added, setAdded] = useState('')

  useEffect(() => {
    if (!added) return
    const timer = setTimeout(() => setAdded(''), 2000)
    return () => clearTimeout(timer)
  }, [added])

  const handleAddToCart = () => {
    if (!selectedVariant?.availableForSale || added) return

    const productImage = product.images.edges[0]?.node

    const cartItem = {
      variantId: selectedVariant.id,
      productId: product.id,
      productTitle: product.title,
      variantTitle: selectedVariant.title,
      price: selectedVariant.price,
      image: productImage
        ? {
            url: productImage.url,
            altText: productImage.altText || product.title,
          }
        : undefined,
      availableForSale: selectedVariant.availableForSale,
    }

    addItem(cartItem)
    setAdded(`${product.title}, ${selectedVariant.title} added to cart.`)
  }

  const productImages = product.images.edges.map((edge) => edge.node)
  const price = selectedVariant?.price || product.priceRange.minVariantPrice

  return (
    <>
      <Container maxWidth="lg" className={styles.details}>
        <Box
          component="div"
          sx={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: 3,
          }}
        >
          <Button component={Link} href="/shop" startIcon={<ArrowBack />} variant="outlined">
            Back to shop
          </Button>
          <CartButton />
        </Box>

        <Grid container spacing={4}>
          <Grid size={{xs: 12, md: 6}}>
            <ProductImageGallery images={productImages} productTitle={product.title} />
          </Grid>

          <Grid size={{xs: 12, md: 6}}>
            <Box component="div" sx={{paddingLeft: {md: 2}}}>
              <Typography variant="h2" component="h1" gutterBottom>
                {product.title}
              </Typography>

              <Box
                component="div"
                sx={{
                  display: 'flex',
                  alignItems: 'baseline',
                  gap: 1,
                  marginBottom: 3,
                }}
              >
                <Typography color="secondary" sx={{font: '700 1.5rem var(--mg-mono)'}}>
                  {formatPrice(price.amount, price.currencyCode)}
                </Typography>
                {!product.tags.includes('local-pickup') && (
                  <Typography variant="body1" color="text.secondary">
                    + shipping
                  </Typography>
                )}
              </Box>

              {!product.tags.includes('local-pickup') && (
                <Box
                  component="div"
                  sx={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 1,
                    marginBottom: 3,
                    color: 'secondary.main',
                  }}
                >
                  <LocalShipping sx={{fontSize: 18}} />
                  <Typography variant="body2" sx={{fontWeight: 600}}>
                    {FREE_SHIPPING_MESSAGE}
                  </Typography>
                </Box>
              )}

              <Typography
                variant="body1"
                sx={{mb: 2}}
                component="div"
                dangerouslySetInnerHTML={{__html: product.descriptionHtml}}
              />

              {product.variants.edges.length > 1 && (
                <fieldset>
                  <legend className="mg-label">Size</legend>
                  {product.variants.edges.map(({node: variant}) => (
                    <button
                      key={variant.id}
                      className="mg-choice"
                      aria-pressed={selectedVariant?.id === variant.id}
                      disabled={!variant.availableForSale}
                      aria-label={`${variant.title}, ${formatPrice(variant.price.amount, variant.price.currencyCode)}${variant.availableForSale ? '' : ', out of stock'}`}
                      onClick={() => setSelectedVariant(variant)}
                    >
                      {variant.title}
                    </button>
                  ))}
                </fieldset>
              )}

              {selectedVariant && !selectedVariant.availableForSale && (
                <Box component="div" sx={{marginBottom: 2}}>
                  <Typography variant="body2" color="error">
                    This variant is currently out of stock
                  </Typography>
                </Box>
              )}

              <Button
                variant="contained"
                color={added ? 'success' : 'primary'}
                size="large"
                startIcon={<ShoppingCart />}
                onClick={handleAddToCart}
                disabled={!selectedVariant?.availableForSale}
                aria-disabled={!!added || !selectedVariant?.availableForSale}
                sx={{mt: 2, minWidth: 220}}
              >
                {added ? 'Added!' : 'Add to Cart'}
              </Button>
            </Box>
          </Grid>
        </Grid>
      </Container>
      <span className="sr-only" role="status">{added}</span>
    </>
  )
}
