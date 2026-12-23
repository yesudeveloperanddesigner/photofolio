import React from 'react'

import { ScrollBannerView } from '@/blocks/ScrollBanner/Component'
import { getCachedGlobal } from '@/utilities/getGlobals'

/**
 * The main banner in the first section of the landing page. Its content and
 * image are owned by the Settings global so editors can change it without
 * touching the page layout.
 */
export async function LandingBanner() {
  const settings = await getCachedGlobal('settings', 1)()
  const banner = settings?.homeBanner

  const image = banner?.image && typeof banner.image === 'object' ? banner.image : undefined
  const title = banner?.title || ''
  const subtitle = banner?.subtitle || ''
  const eyebrow = banner?.eyebrow || ''
  const location = banner?.location || ''
  const overlay = typeof banner?.overlay === 'number' ? banner.overlay : 45

  // Don't show a fake/demo banner. Add your banner in Admin > Site Settings > Home banner.
  if (!image && !title && !subtitle && !eyebrow && !location) return null

  return (
    <ScrollBannerView
      eyebrow={eyebrow}
      image={image}
      location={location}
      overlay={overlay}
      subtitle={subtitle}
      title={title}
    />
  )
}
