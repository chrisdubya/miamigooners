'use client'
import {useState} from 'react'
import {Card, CardMedia, IconButton} from '@mui/material'
import {ArrowBack, ArrowForward} from '@mui/icons-material'

interface ProductImage {
  url: string
  altText?: string
}

interface ProductImageGalleryProps {
  images: ProductImage[]
  productTitle: string
}

export const ProductImageGallery = ({images, productTitle}: ProductImageGalleryProps) => {
  const [currentImageIndex, setCurrentImageIndex] = useState(0)

  if (!images || images.length === 0) {
    return (
      <Card>
        <CardMedia
          component="img"
          image="/images/placeholder-tshirt.svg"
          alt={productTitle}
          style={{width: '100%', height: 'auto', maxHeight: 600, objectFit: 'contain'}}
        />
      </Card>
    )
  }

  const currentImage = images[currentImageIndex]
  const hasMultipleImages = images.length > 1

  const goToPrevious = () => {
    setCurrentImageIndex((prev) => (prev === 0 ? images.length - 1 : prev - 1))
  }

  const goToNext = () => {
    setCurrentImageIndex((prev) => (prev === images.length - 1 ? 0 : prev + 1))
  }

  const goToImage = (index: number) => {
    setCurrentImageIndex(index)
  }

  return (
    <div>
      {/* Main Image */}
      <Card style={{position: 'relative', marginBottom: 16}}>
        <CardMedia
          component="img"
          image={currentImage.url}
          alt={currentImage.altText || productTitle}
          style={{width: '100%', height: 'auto', maxHeight: 600, objectFit: 'contain'}}
        />

        {/* Navigation Arrows */}
        {hasMultipleImages && (
          <>
            <IconButton
              aria-label="Previous image"
              onClick={goToPrevious}
              sx={{
                position: 'absolute',
                left: 8,
                top: '50%',
                transform: 'translateY(-50%)',
                backgroundColor: 'var(--mg-ink)',
                color: 'white',
                '&:hover': {
                  backgroundColor: 'var(--mg-panel)',
                },
              }}
            >
              <ArrowBack />
            </IconButton>

            <IconButton
              aria-label="Next image"
              onClick={goToNext}
              sx={{
                position: 'absolute',
                right: 8,
                top: '50%',
                transform: 'translateY(-50%)',
                backgroundColor: 'var(--mg-ink)',
                color: 'white',
                '&:hover': {
                  backgroundColor: 'var(--mg-panel)',
                },
              }}
            >
              <ArrowForward />
            </IconButton>

            {/* Image Counter */}
            <div
              style={{
                position: 'absolute',
                bottom: 8,
                right: 8,
                backgroundColor: 'var(--mg-panel)',
                color: 'white',
                padding: '4px 8px',
                fontFamily: 'var(--mg-mono)',
                fontSize: '0.8rem',
              }}
            >
              {currentImageIndex + 1} / {images.length}
            </div>
          </>
        )}
      </Card>

      {/* Thumbnail Navigation */}
      {hasMultipleImages && (
        <div style={{display: 'flex', gap: 8, overflowX: 'auto', paddingBottom: 8}}>
          {images.map((image, index) => (
            <Card
              component="button"
              aria-pressed={currentImageIndex === index}
              key={index}
              onClick={() => goToImage(index)}
              sx={{
                minWidth: 80,
                height: 80,
                cursor: 'pointer',
                border: currentImageIndex === index ? '2px solid' : '2px solid transparent',
                borderColor: currentImageIndex === index ? 'secondary.main' : 'transparent',
                '&:hover': {
                  border: '2px solid',
                  borderColor: 'secondary.main',
                },
              }}
            >
              <CardMedia
                component="img"
                image={image.url}
                alt={image.altText || `${productTitle} ${index + 1}`}
                style={{
                  width: '100%',
                  height: '100%',
                  objectFit: 'cover',
                }}
              />
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}
