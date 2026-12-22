'use client'
import {
  Box,
  Card,
  CardContent,
  Typography,
  Button,
  Container,
  IconButton,
  TextField,
  Divider,
} from '@mui/material'
import Link from 'next/link'
import Image from 'next/image'
import {Supporter} from '../../../src/SectionBanner'
import {
  ArrowBack,
  Delete,
  ShoppingCart,
  Remove,
  Add,
  LocalShipping,
  CheckCircle,
} from '@mui/icons-material'
import {useCart, type CartItem} from '../../../src/context/CartContext'
import {formatPrice, createCartWithMultipleItems} from '../../../src/utils/shopify'
import {FREE_SHIPPING_THRESHOLD} from '../../../src/constants/shipping'
import {useRef, useState} from 'react'

function itemName(item: CartItem) {
  return item.variantTitle === 'Default Title' ? item.productTitle : `${item.productTitle}, ${item.variantTitle}`
}

export default function Cart() {
  const {state, removeItem, updateQuantity, clearCart} = useCart()
  const [isLoading, setIsLoading] = useState(false)
  const [editingEmpty, setEditingEmpty] = useState<string | null>(null)
  const heading = useRef<HTMLHeadingElement>(null)

  const removeFromCart = (variantId?: string) => {
    if (variantId) removeItem(variantId)
    else clearCart()
    // The focused control disappears with its row.
    requestAnimationFrame(() => heading.current?.focus())
  }

  const handleCheckout = async () => {
    if (state.items.length === 0) {
      alert('Your cart is empty')
      return
    }

    setIsLoading(true)

    try {
      const cartItems = state.items.map((item) => ({
        merchandiseId: item.variantId,
        quantity: item.quantity,
      }))

      const cart = await createCartWithMultipleItems(cartItems)
      setIsLoading(false)

      if (cart) {
        window.location.href = cart.checkoutUrl
      } else {
        alert('Error creating cart. Please try again.')
      }
    } catch (error) {
      setIsLoading(false)
      console.error('Checkout error:', error)
      alert('Error during checkout. Please try again.')
    }
  }

  const handleQuantityChange = (variantId: string, newQuantity: number) => {
    if (newQuantity < 1) {
      removeFromCart(variantId)
    } else {
      updateQuantity(variantId, newQuantity)
    }
  }

  const subtotal = state.items.reduce((total, item) => {
    return total + parseFloat(item.price.amount) * item.quantity
  }, 0)

  const currencyCode = state.items[0]?.price.currencyCode || 'USD'
  const qualifiesForFreeShipping = subtotal >= FREE_SHIPPING_THRESHOLD
  const amountToFreeShipping = FREE_SHIPPING_THRESHOLD - subtotal

  if (state.items.length === 0) {
    return (
      <>
        <Container
          maxWidth="lg"
          sx={{pt: 'calc(var(--header-height) + 32px)', pb: 8, minHeight: '60vh'}}
        >
          <Box component="div" sx={{marginBottom: 3}}>
            <Button component={Link} href="/shop" startIcon={<ArrowBack />} variant="outlined">
              Back to shop
            </Button>
          </Box>

          <Box component="div" sx={{textAlign: 'center', paddingY: 8}}>
            <Supporter row={2} />
            <Typography variant="h2" component="h1" gutterBottom ref={heading} tabIndex={-1}>
              Your cart is empty
            </Typography>
            <Button component={Link} href="/shop" variant="contained" color="primary" size="large">
              Continue Shopping
            </Button>
          </Box>
        </Container>
        <span className="sr-only" role="status">Your cart is empty</span>
      </>
    )
  }

  return (
    <>
      <Container maxWidth="lg" sx={{pt: 'calc(var(--header-height) + 32px)', pb: 8}}>
        <Box component="div" sx={{marginBottom: 3}}>
          <Button component={Link} href="/shop" startIcon={<ArrowBack />} variant="outlined">
            Back to shop
          </Button>
        </Box>

        <Typography variant="h2" component="h1" gutterBottom ref={heading} tabIndex={-1}>
          Shopping Cart ({state.totalQuantity})
        </Typography>

        <Box
          component="div"
          sx={{
            display: 'flex',
            gap: 4,
            flexDirection: {xs: 'column', md: 'row'},
          }}
        >
          <Box component="div" sx={{flex: 1, minWidth: 0}}>
            {state.items.map((item) => (
              <Card key={item.variantId} sx={{marginBottom: 2}}>
                <CardContent>
                  <Box
                    component="div"
                    sx={{
                      display: 'grid',
                      gridTemplateColumns: {xs: '72px 1fr', sm: '100px 1fr auto'},
                      gap: 2,
                    }}
                  >
                    {item.image && (
                      <Image
                        width={100}
                        height={100}
                        style={{
                          width: '100%',
                          height: 'auto',
                          aspectRatio: '1',
                          objectFit: 'cover',
                        }}
                        src={item.image.url}
                        alt={item.image.altText === item.productTitle ? '' : item.image.altText}
                      />
                    )}

                    <Box component="div" sx={{gridColumn: 2, minWidth: 0}}>
                      <Typography variant="h6" component="h2" gutterBottom>
                        {item.productTitle}
                      </Typography>

                      {item.variantTitle !== 'Default Title' && (
                        <Typography variant="body2" color="text.secondary" gutterBottom>
                          {item.variantTitle}
                        </Typography>
                      )}

                      <Typography
                        variant="body1"
                        color="secondary"
                        sx={{fontFamily: 'var(--mg-mono)', fontWeight: 700}}
                        gutterBottom
                      >
                        {formatPrice(item.price.amount, item.price.currencyCode)}
                      </Typography>

                      {!item.availableForSale && (
                        <Typography variant="body2" color="error" gutterBottom>
                          Out of stock
                        </Typography>
                      )}
                    </Box>
                    <Box
                      component="div"
                      sx={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: {xs: 0, sm: 1},
                        flexWrap: 'wrap',
                        gridColumn: {xs: '1 / -1', sm: '2 / -1'},
                      }}
                    >
                      <IconButton
                        aria-label={`Decrease quantity of ${itemName(item)}`}
                        size="small"
                        onClick={() => handleQuantityChange(item.variantId, item.quantity - 1)}
                      >
                        <Remove />
                      </IconButton>

                      <TextField
                        type="number"
                        value={editingEmpty === item.variantId ? '' : item.quantity}
                        onBlur={() => setEditingEmpty(null)}
                        onChange={(e) => {
                          // Clearing the field to type a new value must not delete the item.
                          const value = e.target.value
                          setEditingEmpty(value === '' ? item.variantId : null)
                          const quantity = Number(value)
                          if (value && Number.isSafeInteger(quantity) && quantity >= 0) {
                            handleQuantityChange(item.variantId, quantity)
                          }
                        }}
                        slotProps={{
                          htmlInput: {
                            min: 0,
                            'aria-label': `Quantity of ${itemName(item)}`,
                            style: {textAlign: 'center'},
                          },
                        }}
                        sx={{width: 80}}
                        size="small"
                      />

                      <IconButton
                        aria-label={`Increase quantity of ${itemName(item)}`}
                        size="small"
                        onClick={() => handleQuantityChange(item.variantId, item.quantity + 1)}
                      >
                        <Add />
                      </IconButton>

                      <IconButton
                        aria-label={`Remove ${itemName(item)} from cart`}
                        onClick={() => removeFromCart(item.variantId)}
                        sx={{ml: 1, color: 'error.main'}}
                      >
                        <Delete />
                      </IconButton>
                    </Box>

                    <Box
                      component="div"
                      sx={{textAlign: 'right', gridRow: {sm: 1}, gridColumn: {xs: '1 / -1', sm: 3}}}
                    >
                      <Typography variant="h6" component="p" sx={{fontWeight: 'bold'}}>
                        {formatPrice(
                          (parseFloat(item.price.amount) * item.quantity).toString(),
                          item.price.currencyCode
                        )}
                      </Typography>
                    </Box>
                  </Box>
                </CardContent>
              </Card>
            ))}
          </Box>

          <Box component="div" sx={{width: {xs: '100%', md: 344}}}>
            <Card>
              <CardContent>
                <Typography variant="h5" component="h2" gutterBottom>
                  Order Summary
                </Typography>

                <Box
                  component="div"
                  sx={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    marginBottom: 1,
                  }}
                >
                  <Typography variant="body1">
                    Subtotal ({state.totalQuantity} {state.totalQuantity === 1 ? 'item' : 'items'})
                  </Typography>
                  <Typography variant="body1" sx={{fontWeight: 'bold'}}>
                    {formatPrice(subtotal.toString(), state.items[0]?.price.currencyCode || 'USD')}
                  </Typography>
                </Box>

                <Box
                  component="div"
                  sx={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 1,
                    marginBottom: 1,
                    color: qualifiesForFreeShipping ? 'success.main' : 'secondary.main',
                  }}
                >
                  {qualifiesForFreeShipping ? (
                    <CheckCircle sx={{fontSize: 18}} />
                  ) : (
                    <LocalShipping sx={{fontSize: 18}} />
                  )}
                  <Typography variant="body2" sx={{fontWeight: 600}}>
                    {qualifiesForFreeShipping
                      ? 'Your order qualifies for free shipping!'
                      : `Add ${formatPrice(
                          amountToFreeShipping.toString(),
                          currencyCode
                        )} more for free shipping`}
                  </Typography>
                </Box>

                <Typography variant="body2" color="text.secondary" sx={{mb: 2}}>
                  Shipping and taxes calculated at checkout
                </Typography>

                <Divider sx={{marginY: 2}} />

                <Box
                  component="div"
                  sx={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    marginBottom: 3,
                  }}
                >
                  <Typography variant="h6" component="p" sx={{fontWeight: 'bold'}}>
                    Total
                  </Typography>
                  <Typography variant="h6" component="p" sx={{fontWeight: 'bold'}}>
                    {formatPrice(subtotal.toString(), state.items[0]?.price.currencyCode || 'USD')}
                  </Typography>
                </Box>

                <Button
                  variant="contained"
                  color="primary"
                  size="large"
                  fullWidth
                  startIcon={<ShoppingCart />}
                  onClick={handleCheckout}
                  disabled={isLoading || state.items.some((item) => !item.availableForSale)}
                  sx={{marginBottom: 2}}
                >
                  {isLoading ? 'Processing...' : 'Proceed to Checkout'}
                </Button>

                <Button variant="outlined" size="small" fullWidth onClick={() => removeFromCart()}>
                  Clear Cart
                </Button>
              </CardContent>
            </Card>
          </Box>
        </Box>
      </Container>
      <span className="sr-only" role="status">
        {state.totalQuantity} {state.totalQuantity === 1 ? 'item' : 'items'} in cart. Total {formatPrice(String(subtotal), currencyCode)}.
      </span>
    </>
  )
}
