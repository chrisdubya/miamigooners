'use client'
import {useState, useEffect, useCallback} from 'react'
import Image from 'next/image'
import {Box, Modal, Typography} from '@mui/material'
import {jetbrainsMono} from './font'
import {OpponentTitle} from './OpponentTitle'
import type {PhotoItem, MatchFolder} from './types/photos'

function MetaRow({label, value}: {label: string; value: string}) {
  return (
    <Box>
      <Typography
        sx={{
          color: 'var(--mg-muted)',
          fontSize: 11,
          letterSpacing: '0.15em',
          textTransform: 'uppercase',
          mb: '3px',
          fontFamily: jetbrainsMono.style.fontFamily,
        }}
      >
        {label}
      </Typography>
      <Typography
        sx={{
          color: 'var(--mg-cream)',
          fontSize: 12,
          letterSpacing: '0.03em',
          fontFamily: jetbrainsMono.style.fontFamily,
        }}
      >
        {value}
      </Typography>
    </Box>
  )
}

interface PhotoLightboxProps {
  photo: PhotoItem | null
  photos: PhotoItem[]
  matches: MatchFolder[]
  onClose: () => void
  onNavigate: (photo: PhotoItem) => void
}

export const PhotoLightbox = ({photo, photos, matches, onClose, onNavigate}: PhotoLightboxProps) => {
  const [videoPlaying, setVideoPlaying] = useState(false)
  const idx = photo ? photos.findIndex((p) => p.id === photo.id) : -1
  const match = photo ? matches.find((m) => m.id === photo.matchId) : null

  const prev = useCallback(() => {
    if (!photo || photos.length === 0) return
    setVideoPlaying(false)
    onNavigate(photos[(idx - 1 + photos.length) % photos.length])
  }, [photo, photos, idx, onNavigate])

  const next = useCallback(() => {
    if (!photo || photos.length === 0) return
    setVideoPlaying(false)
    onNavigate(photos[(idx + 1) % photos.length])
  }, [photo, photos, idx, onNavigate])

  useEffect(() => {
    if (!photo) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft') prev()
      if (e.key === 'ArrowRight') next()
    }
    window.addEventListener('keydown', onKey)
    return () => {
      window.removeEventListener('keydown', onKey)
    }
  }, [photo, prev, next])

  if (!photo || !match) return null

  const isVideo = photo.mimeType?.startsWith('video/')

  const durationSec =
    isVideo && photo.videoMediaMetadata
      ? Math.round(parseInt(photo.videoMediaMetadata.durationMillis, 10) / 1000)
      : 0
  const fmtDur = `${Math.floor(durationSec / 60)}:${String(durationSec % 60).padStart(2, '0')}`

  const downloadUrl =
    photo.originalUrl ??
    (isVideo
      ? `https://drive.google.com/uc?export=download&id=${photo.id}`
      : `https://storage.googleapis.com/miami-gooners-photos/thumbnails/${photo.id}_w1600.jpg`)

  return (
    <Modal open hideBackdrop onClose={onClose}>
      <Box
        role="dialog"
        aria-modal="true"
        aria-label={match.label}
        onClick={onClose}
        sx={{
          position: 'fixed',
          inset: 0,
          zIndex: 1300,
          background: 'rgba(16,12,45,0.94)',
          backdropFilter: 'blur(8px)',
          WebkitBackdropFilter: 'blur(8px)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          px: {xs: 1.5, md: 3},
          pt: {xs: '76px', md: 3},
          pb: {xs: '16px', md: 3},
          animation: 'fadeIn 0.2s ease',
        }}
      >
        {/* Close button */}
        <Box
          component="button"
          onClick={(e: React.MouseEvent) => {
            e.stopPropagation()
            onClose()
          }}
          autoFocus
          aria-label="Close"
          sx={{
            position: 'fixed',
            top: {xs: 14, md: 20},
            right: {xs: 12, md: 20},
            zIndex: 1302,
            width: 44,
            height: 44,
            borderRadius: 0,
            background: 'var(--mg-panel)',
            border: '1px solid var(--mg-rule)',
            color: 'var(--mg-cream)',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            '&:hover': {background: 'var(--mg-raised)', borderColor: 'var(--mg-edge)'},
          }}
        >
          <svg
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <line x1="18" y1="6" x2="6" y2="18" />
            <line x1="6" y1="6" x2="18" y2="18" />
          </svg>
        </Box>

        {/* Counter */}
        <Box
          sx={{
            position: 'fixed',
            top: 28,
            left: {xs: 12, md: 32},
            zIndex: 1302,
            fontFamily: jetbrainsMono.style.fontFamily,
            fontSize: 12,
            color: 'var(--mg-muted)',
            letterSpacing: '0.1em',
          }}
        >
          {String(idx + 1).padStart(2, '0')}{' '}
          <Box component="span" sx={{color: 'var(--mg-muted)'}}>
            /
          </Box>{' '}
          {String(photos.length).padStart(2, '0')}
        </Box>

        {/* Prev arrow */}
        <NavArrow
          dir="left"
          onClick={(e) => {
            e.stopPropagation()
            prev()
          }}
        />
        {/* Next arrow */}
        <NavArrow
          dir="right"
          onClick={(e) => {
            e.stopPropagation()
            next()
          }}
        />

        {/* Content card */}
        <Box
          onClick={(e: React.MouseEvent) => e.stopPropagation()}
          sx={{
            display: 'grid',
            gridTemplateColumns: {xs: '1fr', md: 'minmax(0, 1fr) 320px'},
            gap: 0,
            maxWidth: 1200,
            width: '100%',
            maxHeight: {xs: 'calc(100dvh - 92px)', md: '90vh'},
            background: 'var(--mg-panel)',
            border: '2px solid var(--mg-edge)',
            overflow: 'auto',
            boxShadow: '6px 6px var(--mg-ink)',
          }}
        >
          {/* Image side */}
          <Box
            sx={{
              position: 'relative',
              background: 'var(--mg-ink)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              minHeight: {xs: 250, md: 400},
              maxHeight: '90vh',
              overflow: 'hidden',
            }}
          >
            {/* Team color band */}
            <Box
              sx={{
                position: 'absolute',
                top: 0,
                left: 0,
                right: 0,
                height: 3,
                background: match.teamColor,
                zIndex: 2,
              }}
            />

            {isVideo ? (
              <Box
                sx={{
                  width: '100%',
                  aspectRatio: photo.aspect || 1.5,
                  background: 'var(--mg-ink)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  position: 'relative',
                  maxHeight: '90vh',
                  minHeight: 300,
                }}
              >
                {videoPlaying ? (
                  <Box
                    component="iframe"
                    src={`https://drive.google.com/file/d/${photo.id}/preview`}
                    title={`Watch party video – ${match.label}`}
                    allow="autoplay"
                    allowFullScreen
                    sx={{
                      width: '100%',
                      height: '100%',
                      position: 'absolute',
                      inset: 0,
                      border: 'none',
                    }}
                  />
                ) : (
                  <>
                    <Box
                      sx={{
                        position: 'absolute',
                        inset: 0,
                        backgroundImage: `url(${photo.thumbnailLink})`,
                        backgroundSize: 'cover',
                        backgroundPosition: 'center',
                      }}
                    />
                    <Box
                      sx={{
                        position: 'absolute',
                        inset: 0,
                        background: 'linear-gradient(180deg, rgba(16,12,45,0.2), rgba(16,12,45,0.6))',
                      }}
                    />
                    <Box
                      component="button"
                      aria-label="Play video"
                      onClick={() => setVideoPlaying(true)}
                      sx={{
                        position: 'relative',
                        zIndex: 2,
                        width: 72,
                        height: 72,
                        borderRadius: 0,
                        border: '1px solid rgba(255,255,255,0.2)',
                        background: 'rgba(220,11,37,0.9)',
                        color: '#fff',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        cursor: 'pointer',
                        boxShadow: '0 4px var(--mg-base)',
                      }}
                    >
                      <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
                        <polygon points="6 4 20 12 6 20 6 4" />
                      </svg>
                    </Box>
                  </>
                )}
              </Box>
            ) : (
              <Box
                sx={{
                  position: 'relative',
                  width: '100%',
                  height: '100%',
                  minHeight: {xs: 250, md: 400},
                  maxHeight: '90vh',
                }}
              >
                <Image
                  src={`https://storage.googleapis.com/miami-gooners-photos/thumbnails/${photo.id}_w1600.jpg`}
                  alt={photo.description || `Miami Gooners watch party photo – ${match.label}`}
                  fill
                  sizes="(max-width: 900px) 100vw, 60vw"
                  unoptimized
                  priority
                  style={{
                    objectFit: 'contain',
                  }}
                />
              </Box>
            )}
          </Box>

          {/* Meta sidebar */}
          <Box
            component="aside"
            sx={{
              display: 'flex',
              flexDirection: 'column',
              borderLeft: {xs: 'none', md: '1px solid var(--mg-rule)'},
              borderTop: {xs: '1px solid var(--mg-rule)', md: 'none'},
              background: 'var(--mg-panel)',
              minHeight: {xs: 'auto', md: 400},
              maxHeight: {xs: 'none', md: '90vh'},
            }}
          >
            {/* Header */}
            <Box sx={{padding: '20px 24px 16px', borderBottom: '1px solid var(--mg-rule)'}}>
              <Box sx={{display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap'}}>
                {match.competition && (
                  <Box
                    component="span"
                    sx={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '6px',
                      padding: '4px 8px',
                      borderRadius: 0,
                      background: 'rgba(255, 207, 87, 0.1)',
                      fontFamily: jetbrainsMono.style.fontFamily,
                      fontSize: 10,
                      fontWeight: 600,
                      letterSpacing: '0.08em',
                      textTransform: 'uppercase',
                      color: 'var(--mg-gold)',
                    }}
                  >
                    {match.competition}
                  </Box>
                )}
                <Box
                  component="span"
                  sx={{
                    fontFamily: jetbrainsMono.style.fontFamily,
                    fontSize: 14,
                    fontWeight: 700,
                    letterSpacing: '0.05em',
                  }}
                >
                  <OpponentTitle opponent={match.opponent} label={match.label} fallbackColor={match.teamColor} />
                </Box>
                {isVideo && (
                  <Box
                    component="span"
                    sx={{
                      fontFamily: jetbrainsMono.style.fontFamily,
                      fontSize: 10,
                      fontWeight: 600,
                      padding: '3px 6px',
                      borderRadius: 0,
                      background: 'var(--mg-raised)',
                      border: '1px solid var(--mg-rule)',
                      color: 'var(--mg-muted)',
                      letterSpacing: '0.08em',
                    }}
                  >
                    VIDEO
                  </Box>
                )}
              </Box>
            </Box>

            {/* File metadata */}
            <Box sx={{padding: '20px 24px', flex: 1, overflow: 'auto'}}>
              <Box
                sx={{
                  display: 'grid',
                  gridTemplateColumns: '1fr 1fr',
                  gap: '10px 16px',
                }}
              >
                <MetaRow
                  label="CREATED"
                  value={new Date(photo.createdTime)
                    .toLocaleDateString('en-US', {
                      month: 'short',
                      day: 'numeric',
                      year: 'numeric',
                    })
                    .toUpperCase()}
                />
                <MetaRow
                  label="TIME"
                  value={new Date(photo.createdTime)
                    .toLocaleTimeString('en-US', {hour: 'numeric', minute: '2-digit'})
                    .toUpperCase()}
                />
                {photo.imageMediaMetadata && (
                  <MetaRow
                    label="DIMENSIONS"
                    value={`${photo.imageMediaMetadata.width}\u00D7${photo.imageMediaMetadata.height}`}
                  />
                )}
                {photo.videoMediaMetadata && <MetaRow label="DURATION" value={fmtDur} />}
                <MetaRow
                  label="SIZE"
                  value={`${(parseInt(photo.size, 10) / (1024 * 1024)).toFixed(1)} MB`}
                />
                <MetaRow label="TYPE" value={photo.mimeType.split('/')[1]?.toUpperCase() || 'UNKNOWN'} />
              </Box>
            </Box>

            {/* Actions */}
            <Box
              sx={{
                padding: '16px 24px',
                borderTop: '1px solid var(--mg-rule)',
                display: 'flex',
                alignItems: 'center',
                gap: '12px',
              }}
            >
              <Box sx={{flex: 1}} />
              <Box
                component="a"
                href={downloadUrl}
                download={photo.name}
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  padding: '8px 14px',
                  borderRadius: 0,
                  background: 'var(--mg-red)',
                  border: '3px solid var(--mg-highlight)',
                  minHeight: 44,
                  boxShadow: '0 4px var(--mg-base)',
                  color: '#fff',
                  fontFamily: jetbrainsMono.style.fontFamily,
                  fontSize: 11,
                  fontWeight: 600,
                  letterSpacing: '0.08em',
                  textTransform: 'uppercase',
                  textDecoration: 'none',
                  transition: 'background 0.2s',
                  '&:hover': {
                    background: 'var(--mg-hover)',
                  },
                }}
              >
                <svg
                  width="14"
                  height="14"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                  <polyline points="7 10 12 15 17 10" />
                  <line x1="12" y1="15" x2="12" y2="3" />
                </svg>
                Download
              </Box>
            </Box>
          </Box>
        </Box>
      </Box>
    </Modal>
  )
}

function NavArrow({dir, onClick}: {dir: 'left' | 'right'; onClick: (e: React.MouseEvent) => void}) {
  const isLeft = dir === 'left'
  return (
    <Box
      component="button"
      onClick={onClick}
      aria-label={isLeft ? 'Previous' : 'Next'}
      sx={{
        position: 'fixed',
        top: {xs: 12, md: '50%'},
        transform: {md: 'translateY(-50%)'},
        ...(isLeft
          ? {left: {xs: 'calc(50% - 52px)', md: 20}}
          : {right: {xs: 'calc(50% - 52px)', md: 20}}),
        zIndex: 1302,
        width: 48,
        height: 48,
        borderRadius: 0,
        background: 'var(--mg-panel)',
        border: '1px solid var(--mg-rule)',
        color: 'var(--mg-cream)',
        cursor: 'pointer',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        transition: 'background 0.2s, border-color 0.2s',
        '&:hover': {
          background: 'var(--mg-raised)',
          borderColor: 'var(--mg-edge)',
        },
      }}
    >
      <svg
        width="18"
        height="18"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        {isLeft ? <polyline points="15 18 9 12 15 6" /> : <polyline points="9 18 15 12 9 6" />}
      </svg>
    </Box>
  )
}
