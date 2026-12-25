'use client'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import React from 'react'

import type { Header, Setting } from '@/payload-types'

import { Logo } from '@/components/Logo/Logo'
import { cn } from '@/utilities/ui'
import { HeaderNav } from './Nav'

interface HeaderClientProps {
  data: Header
  settings?: Setting | null
}

export const HeaderClient: React.FC<HeaderClientProps> = ({ data, settings }) => {
  const pathname = usePathname()
  const banner = settings?.homeBanner

  const hasHomeBanner = Boolean(
    banner?.image || banner?.title || banner?.subtitle || banner?.eyebrow || banner?.location,
  )
  const isHome = pathname === '/'
  const isPostDetail = pathname ? /^\/posts\/[^/]+$/.test(pathname) : false
  const isOverHero = (isHome && hasHomeBanner) || isPostDetail

  // An explicit "Navbar text" colour in Site Settings wins everywhere.
  // Otherwise use white over hero photography and the palette's text colour
  // on regular pages, where the floating header sits on the page background.
  const hasCustomHeaderText = Boolean(settings?.appearance?.headerText)
  const toneClass = hasCustomHeaderText
    ? 'text-header-foreground'
    : isOverHero
      ? 'text-white [text-shadow:0_1px_18px_rgba(0,0,0,0.35)]'
      : 'text-header-foreground'

  return (
    <header className={cn('absolute inset-x-0 top-0 z-40 bg-transparent', toneClass)}>
      <div className="container flex items-center justify-between py-8">
        <Link aria-label={settings?.siteName || 'Home'} className="text-current" href="/">
          <Logo
            loading="eager"
            priority="high"
            siteName={settings?.siteName}
            logo={settings?.logo}
            logoText={settings?.logoText}
            className="h-8"
          />
        </Link>
        <HeaderNav
          data={data}
          cta={settings?.header?.cta}
          showSearch={settings?.header?.showSearch ?? true}
        />
      </div>
    </header>
  )
}
