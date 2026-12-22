'use client'
import {useEffect, useRef, useState} from 'react'
import {Box, Button, Typography} from '@mui/material'
import {PolicyModal} from './PolicyModal'
import {PrivacyPolicy} from './policies/PrivacyPolicy'
import {
  CONSENT_OPEN_EVENT,
  ConsentValue,
  readConsent,
  updateGtagConsent,
  writeConsent,
} from './utils/consent'
import {bodyFont} from './font'

export const CookieConsentBanner = () => {
  const [visible, setVisible] = useState(false)
  const [privacyPolicyOpen, setPrivacyPolicyOpen] = useState(false)
  const bannerRef = useRef<HTMLDivElement>(null)
  const opener = useRef<HTMLElement | null>(null)

  // The banner is fixed to the bottom, so without this it sits on top of the
  // footer's policy links and swallows clicks on them until a choice is made.
  useEffect(() => {
    const banner = bannerRef.current
    if (!visible || !banner) return
    const root = document.documentElement
    const apply = () => {
      root.style.setProperty('--cookie-banner-height', `${banner.offsetHeight}px`)
    }
    apply()
    delete document.body.dataset.cookiePending
    if (opener.current) banner.focus()
    const observer = new ResizeObserver(apply)
    observer.observe(banner)
    return () => {
      observer.disconnect()
      root.style.removeProperty('--cookie-banner-height')
    }
  }, [visible])

  // Start hidden and reveal in an effect — the server can't know localStorage,
  // so rendering the banner during SSR would cause a hydration mismatch.
  //
  // A Global Privacy Control signal is itself an opt-out, which our Privacy
  // Policy commits to honoring, so we don't ask. Consent already defaults to
  // denied; the footer link still lets those visitors opt in deliberately.
  useEffect(() => {
    if (readConsent() !== null) return
    if (navigator.globalPrivacyControl === true) return
    setVisible(true)
  }, [])

  // Lets the footer's "Cookie Preferences" link reopen the banner after a choice.
  useEffect(() => {
    const handler = () => {
      opener.current = document.activeElement as HTMLElement
      if (bannerRef.current) bannerRef.current.focus()
      else setVisible(true)
    }
    window.addEventListener(CONSENT_OPEN_EVENT, handler)
    return () => window.removeEventListener(CONSENT_OPEN_EVENT, handler)
  }, [])

  const choose = (value: ConsentValue) => {
    writeConsent(value)
    updateGtagConsent(value)
    setVisible(false)
    opener.current?.focus()
    opener.current = null
  }

  if (!visible) return null

  return (
    <>
      <Box
        ref={bannerRef}
        tabIndex={-1}
        role="region"
        aria-label="Cookie consent"
        sx={{
          position: 'fixed',
          bottom: 0,
          maxHeight: '50dvh',
          overflowY: 'auto',
          '&:focus-visible': {outlineOffset: -4},
          left: 0,
          right: 0,
          zIndex: 1200,
          backgroundColor: 'var(--mg-panel)',
          borderTop: '2px solid var(--mg-edge)',
          boxShadow: '0 -4px var(--mg-ink)',
          px: {xs: 2, md: 4},
          py: {xs: 2, md: 2.5},
          display: 'flex',
          flexDirection: {xs: 'column', md: 'row'},
          alignItems: {xs: 'stretch', md: 'center'},
          justifyContent: {xs: 'flex-start', md: 'center'},
          gap: {xs: 1.5, md: 3},
          fontFamily: bodyFont.style.fontFamily,
          animation: 'fadeSlideUp 0.3s ease-out',
        }}
      >
        <Typography
          sx={{
            fontFamily: bodyFont.style.fontFamily,
            fontSize: {xs: '0.8125rem', md: '0.875rem'},
            color: 'var(--mg-muted)',
            lineHeight: 1.5,
            maxWidth: 640,
          }}
        >
          We use cookies to measure how the site is used. Analytics cookies are
          only set if you accept. Rejecting keeps everything working.{' '}
          <Box
            component="button"
            onClick={() => setPrivacyPolicyOpen(true)}
            sx={{
              background: 'none',
              border: 'none',
              padding: 0,
              color: 'var(--mg-gold)',
              fontFamily: 'inherit',
              fontSize: 'inherit',
              cursor: 'pointer',
              textDecoration: 'underline',
              textUnderlineOffset: 3,
            }}
          >
            Privacy Policy
          </Box>
        </Typography>

        {/* Equal prominence for both choices — rejecting must be as easy as accepting. */}
        <Box
          sx={{
            display: 'flex',
            gap: 1.5,
            flexShrink: 0,
            '& > *': {flex: {xs: 1, md: '0 0 auto'}},
          }}
        >
          <Button
            onClick={() => choose('denied')}
            variant="outlined"
            color="primary"
            sx={{minWidth: {md: 120}}}
          >
            Reject
          </Button>
          <Button
            onClick={() => choose('granted')}
            variant="contained"
            color="primary"
            sx={{minWidth: {md: 120}}}
          >
            Accept
          </Button>
        </Box>
      </Box>

      <PolicyModal
        open={privacyPolicyOpen}
        onClose={() => setPrivacyPolicyOpen(false)}
        title="Privacy Policy"
      >
        <PrivacyPolicy />
      </PolicyModal>
    </>
  )
}
