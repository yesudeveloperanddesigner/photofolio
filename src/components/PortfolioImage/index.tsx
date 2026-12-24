'use client'

import NextImage from 'next/image'
import React from 'react'

import type { Media, Photo } from '@/payload-types'

import { getMediaUrl } from '@/utilities/getMediaUrl'
import { cn } from '@/utilities/ui'

export type PortfolioImageDoc = Media | Photo

/**
 * An image can be provided in three shapes:
 * - an `imageSource` group `{ media, url, alt }` (inline upload or external URL),
 * - a `Media`/`Photo` document (from an upload collection), or
 * - `null`/`undefined`.
 */
export type PortfolioImageValue =
  | {
      alt?: string | null
      media?: Media | number | string | null
      url?: string | null
    }
  | PortfolioImageDoc
  | null
  | undefined

type Props = {
  fill?: boolean
  image?: PortfolioImageValue
  imgClassName?: string
  loading?: 'eager' | 'lazy'
  priority?: boolean
  sizes?: string
  width?: number
  height?: number
}

const isDoc = (value: unknown): value is PortfolioImageDoc => {
  return Boolean(value && typeof value === 'object' && 'url' in (value as object) && !('media' in (value as object)))
}

type ResponsiveSource = { url: string; width: number }

/**
 * Payload already generates responsive derivatives (300/600/900/1400/1920px)
 * at upload time on the UploadThing CDN. Serving those directly avoids the
 * slow server-side optimization of multi-megabyte originals on first request,
 * which is what makes About/gallery images take seconds to appear on mobile.
 */
const getResponsiveSources = (doc?: PortfolioImageDoc | null): ResponsiveSource[] => {
  const sizes = doc?.sizes
  if (!sizes) return []

  const definitions: { key: keyof NonNullable<PortfolioImageDoc['sizes']>; width: number }[] = [
    { key: 'thumbnail', width: 300 },
    { key: 'small', width: 600 },
    { key: 'medium', width: 900 },
    { key: 'large', width: 1400 },
    { key: 'xlarge', width: 1920 },
  ]

  const sources: ResponsiveSource[] = []
  for (const { key, width } of definitions) {
    const size = sizes[key] as { _key?: string | null; url?: string | null; width?: number | null } | undefined
    const url = size?.url || (size?._key ? `https://utfs.io/f/${size._key}` : '')
    if (!url) continue
    // Skip duplicate/absurd entries so srcSet stays small.
    const actualWidth = size?.width || width
    if (sources.some((s) => s.url === url || s.width === actualWidth)) continue
    sources.push({ url, width: actualWidth })
  }

  return sources.sort((a, b) => a.width - b.width)
}

/**
 * Renders an image that may come from the media library, the photos library or
 * an external URL. When `fill` is used the parent must be positioned (`relative`)
 * and clipped.
 */
export const PortfolioImage: React.FC<Props> = ({
  fill,
  image,
  imgClassName,
  loading,
  priority,
  sizes,
  width,
  height,
}) => {
  if (!image) return null

  let src = ''
  let alt = ''
  let resolvedWidth = width
  let resolvedHeight = height
  let doc: PortfolioImageDoc | undefined

  if (isDoc(image)) {
    doc = image
    src = getMediaUrl(image.url)
    if (image.width) resolvedWidth = resolvedWidth ?? image.width
    if (image.height) resolvedHeight = resolvedHeight ?? image.height
    if (image.alt) alt = image.alt
  } else {
    alt = image.alt || ''

    if (image.media && typeof image.media === 'object') {
      const media = image.media as Media
      doc = media
      src = getMediaUrl(media.url)
      if (media.width) resolvedWidth = resolvedWidth ?? media.width
      if (media.height) resolvedHeight = resolvedHeight ?? media.height
      if (media.alt) alt = media.alt
    } else if (image.url) {
      src = image.url
    }
  }

  if (!src) return null

  const responsive = getResponsiveSources(doc)

  // Pre-generated CDN derivatives: no server-side resize, fast decode on mobile.
  if (responsive.length > 0) {
    const fallback = responsive[Math.min(1, responsive.length - 1)]
    const srcSet = responsive.map((s) => `${s.url} ${s.width}w`).join(', ')

    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        alt={alt}
        className={cn(fill ? 'h-full w-full object-cover' : '', imgClassName)}
        decoding="async"
        fetchPriority={priority ? 'high' : undefined}
        height={fill ? undefined : (resolvedHeight ?? 1200)}
        loading={priority ? undefined : (loading ?? 'lazy')}
        sizes={sizes ?? (fill ? '100vw' : undefined)}
        src={fallback.url}
        srcSet={srcSet}
        width={fill ? undefined : (resolvedWidth ?? 1600)}
      />
    )
  }

  // Docs without generated sizes (or external URLs) still go through Next's optimizer.
  const quality = 78

  if (fill) {
    return (
      <NextImage
        alt={alt}
        className={cn('h-full w-full object-cover', imgClassName)}
        fill
        loading={loading}
        priority={priority}
        quality={quality}
        sizes={sizes ?? '100vw'}
        src={src}
      />
    )
  }

  return (
    <NextImage
      alt={alt}
      className={cn(imgClassName)}
      height={resolvedHeight ?? 1200}
      loading={loading}
      priority={priority}
      quality={quality}
      sizes={sizes}
      src={src}
      width={resolvedWidth ?? 1600}
    />
  )
}
