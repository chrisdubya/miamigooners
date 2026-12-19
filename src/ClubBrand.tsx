'use client'
import Image from 'next/image'
import Link from 'next/link'
import {IconButton} from '@mui/material'
import {Instagram, X, Mail} from '@mui/icons-material'

export function Wordmark({large = false}: {large?: boolean}) {
  return (
    <Link href="/" aria-label="Miami Gooners home" style={{display: 'inline-block'}}>
      <Image
        src="/images/hero/miami-gooners.png"
        alt="Miami Gooners"
        width={large ? 154 : 77}
        height={large ? 60 : 30}
        className="mg-pixel"
        unoptimized
      />
    </Link>
  )
}

export function SocialLinks() {
  return (
    <div style={{display: 'flex'}}>
      <IconButton
        component="a"
        href="https://www.instagram.com/miamigooners"
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Instagram"
      >
        <Instagram fontSize="small" />
      </IconButton>
      <IconButton
        component="a"
        href="https://twitter.com/miamigooners"
        target="_blank"
        rel="noopener noreferrer"
        aria-label="X/Twitter"
      >
        <X fontSize="small" />
      </IconButton>
      <IconButton component="a" href="mailto:info@miamigooners.com" aria-label="Email us">
        <Mail fontSize="small" />
      </IconButton>
    </div>
  )
}
