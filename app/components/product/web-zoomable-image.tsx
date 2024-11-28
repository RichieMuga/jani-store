'use client'

import React, { useState, useRef, useCallback, useEffect } from 'react'
import Image, { StaticImageData } from 'next/image'

interface ZoomableImageProps {
  src: string | StaticImageData
  alt: string
  width: number
  height: number
}

export default function ZoomableImage({ src, alt, width, height }: ZoomableImageProps) {
  const [isZoomed, setIsZoomed] = useState(false)
  const [zoomPosition, setZoomPosition] = useState({ x: 0, y: 0 })
  const [imageSrc, setImageSrc] = useState<string>('')
  const imageRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    setImageSrc(typeof src === 'string' ? src : src.src)
  }, [src])

  const handleMouseMove = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    if (!imageRef.current) return

    const { left, top, width, height } = imageRef.current.getBoundingClientRect()
    const x = ((e.clientX - left) / width) * 100
    const y = ((e.clientY - top) / height) * 100

    setZoomPosition({ x, y })
  }, [])

  const handleMouseEnter = () => setIsZoomed(true)
  const handleMouseLeave = () => setIsZoomed(false)

  return (
    <div 
      ref={imageRef}
      className="relative overflow-hidden rounded-lg cursor-zoom-in"
      style={{ width, height }}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      onMouseMove={handleMouseMove}
    >
      <Image
        src={src}
        alt={alt}
        width={width}
        height={height}
        className="object-cover"
      />
      {isZoomed && imageSrc && (
        <div 
          className="absolute inset-0 pointer-events-none"
          style={{
            backgroundImage: `url(${imageSrc})`,
            backgroundPosition: `${zoomPosition.x}% ${zoomPosition.y}%`,
            backgroundSize: '250%',
            backgroundRepeat: 'no-repeat',
          }}
          aria-hidden="true"
        />
      )}
    </div>
  )
}
