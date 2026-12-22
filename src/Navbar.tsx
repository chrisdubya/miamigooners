'use client'
import {useRef, useState} from 'react'
import {Badge, Drawer, IconButton} from '@mui/material'
import {Close, Menu} from '@mui/icons-material'
import Link from 'next/link'
import {usePathname} from 'next/navigation'
import {useCart} from './context/CartContext'
import {SocialLinks, Wordmark} from './ClubBrand'
import styles from './Chrome.module.css'

const navLinks = [
  {label: 'Matches', href: '/#matches', path: '/'},
  {label: 'Photos', href: '/matchday-photos', path: '/matchday-photos'},
  {label: 'Shop', href: '/shop', path: '/shop'},
]

export function Navbar() {
  const pathname = usePathname()
  const {state} = useCart()
  const [drawerOpen, setDrawerOpen] = useState(false)
  const drawerTarget = useRef<string | null>(null)
  const links = navLinks.map(({href, label, path}) => (
    <Link
      key={href}
      href={href}
      prefetch={path === '/matchday-photos' ? false : undefined}
      onClick={() => {
        if (!drawerOpen) return
        drawerTarget.current = href === '/#matches' ? 'matches' : 'main'
        setDrawerOpen(false)
      }}
      aria-current={pathname === path || pathname.startsWith(path + '/') ? 'page' : undefined}
    >
      {label}
    </Link>
  ))

  return (
    <>
      <header className={styles.header}>
        <div className={`mg-wrap ${styles.bar}`}>
          <Wordmark />
          <div className={styles.desktop}>
            <nav aria-label="Main">{links}</nav>
            <SocialLinks />
          </div>
          {(pathname.startsWith('/shop') || state.totalQuantity > 0) && (
            <IconButton
              component={Link}
              href="/shop/cart"
              aria-label={`Shopping cart, ${state.totalQuantity} items`}
            >
              <Badge badgeContent={state.totalQuantity} color="primary" max={99}>
                <svg viewBox="0 0 20 20" width="22" height="22" aria-hidden="true">
                  <path
                    fill="currentColor"
                    fillRule="evenodd"
                    d="M2 5H6V2H7V1H13V2H14V5H18V19H2ZM4 7V17H16V7H14V10H12V7H8V10H6V7ZM8 3V5H12V3Z"
                  />
                </svg>
              </Badge>
            </IconButton>
          )}
          <div className={styles.mobile}>
            <IconButton
              onClick={() => setDrawerOpen(true)}
              aria-label="Open menu"
              aria-expanded={drawerOpen}
            >
              <Menu />
            </IconButton>
          </div>
        </div>
      </header>
      <Drawer
        anchor="right"
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        slotProps={{
          paper: {className: styles.drawer, 'aria-label': 'Main menu'},
          transition: {
            onExited: () => {
              const target = drawerTarget.current
              if (target) document.getElementById(target)?.focus({preventScroll: true})
              drawerTarget.current = null
            },
          },
        }}
      >
        <IconButton onClick={() => setDrawerOpen(false)} aria-label="Close menu" sx={{alignSelf: 'end'}}>
          <Close />
        </IconButton>
        <div onClick={() => setDrawerOpen(false)}>
          <Wordmark large />
        </div>
        <nav aria-label="Main">{links}</nav>
        <SocialLinks />
      </Drawer>
    </>
  )
}
