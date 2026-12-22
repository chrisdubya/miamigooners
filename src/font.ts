import {Jersey_10, JetBrains_Mono, Space_Grotesk} from 'next/font/google'

export const bodyFont = Space_Grotesk({
  subsets: ['latin'],
  display: 'swap',
  variable: '--mg-body',
})

export const displayFont = Jersey_10({
  weight: '400',
  subsets: ['latin'],
  display: 'swap',
  variable: '--mg-display',
})

export const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  preload: false,
  display: 'swap',
  variable: '--mg-mono',
})
