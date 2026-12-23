import type { Metadata } from 'next'

export type OpenGraphDefaults = {
  description?: string
  imageUrl?: string
  siteName?: string
  title?: string
}

export const mergeOpenGraph = (
  og?: Metadata['openGraph'],
  defaults?: OpenGraphDefaults,
): Metadata['openGraph'] => {
  const siteName = defaults?.siteName || 'Photography Portfolio'
  const defaultImage = defaults?.imageUrl

  const base: Metadata['openGraph'] = {
    type: 'website',
    description: defaults?.description || '',
    images: defaultImage ? [{ url: defaultImage }] : undefined,
    siteName,
    title: defaults?.title || siteName,
  }

  return {
    ...base,
    ...og,
    images: og?.images ? og.images : base.images,
  }
}
