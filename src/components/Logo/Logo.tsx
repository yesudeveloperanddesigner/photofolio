import type { Media } from '@/payload-types'

import clsx from 'clsx'
import React from 'react'

import { getMediaUrl } from '@/utilities/getMediaUrl'

interface Props {
  className?: string
  loading?: 'lazy' | 'eager'
  logo?: Media | number | null | string
  logoDark?: Media | number | null | string
  logoText?: null | string
  priority?: 'auto' | 'high' | 'low'
  siteName?: null | string
}

const resolveUrl = (logo?: Media | number | null | string): string | null => {
  if (!logo || typeof logo !== 'object') return null

  return getMediaUrl(logo.url) || null
}

const resolveAlt = (logo: Media | number | null | string | undefined, fallback: string) => {
  if (logo && typeof logo === 'object' && logo.alt) return logo.alt

  return fallback
}

export const Logo = (props: Props) => {
  const {
    loading: loadingFromProps,
    priority: priorityFromProps,
    className,
    logo,
    logoDark,
    logoText,
    siteName,
  } = props

  const loading = loadingFromProps || 'lazy'
  const priority = priorityFromProps || 'low'
  const label = siteName || ''

  // Light theme only: use the primary logo, falling back to the legacy dark
  // logo asset when no primary logo has been uploaded.
  const logoUrl = resolveUrl(logo) || resolveUrl(logoDark)
  const logoResource = resolveUrl(logo) ? logo : logoDark

  const imageClassName = clsx('h-8 w-auto max-w-[11rem] object-contain', className)

  if (logoUrl) {
    return (
      /* eslint-disable-next-line @next/next/no-img-element */
      <img
        alt={resolveAlt(logoResource, label || 'Logo')}
        className={imageClassName}
        decoding="async"
        fetchPriority={priority}
        loading={loading}
        src={logoUrl}
      />
    )
  }

  const text = logoText || siteName

  if (!text) return null

  return (
    <span
      className={clsx('text-lg font-medium tracking-[-0.02em] text-current', className)}
    >
      {text}
    </span>
  )
}
