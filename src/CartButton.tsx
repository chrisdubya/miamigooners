'use client'
import {Button, Badge} from '@mui/material'
import {ShoppingCart} from '@mui/icons-material'
import Link from 'next/link'
import {useCart} from './context/CartContext'

export function CartButton() {
  const {state} = useCart()
  return (
    <Button
      component={Link}
      href="/shop/cart"
      variant="outlined"
      startIcon={
        <Badge badgeContent={state.totalQuantity} color="primary" max={99}>
          <ShoppingCart />
        </Badge>
      }
    >
      Cart
    </Button>
  )
}
