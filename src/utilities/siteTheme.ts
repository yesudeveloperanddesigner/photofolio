export type SitePaletteKey = 'blush' | 'ivory' | 'linen' | 'mist' | 'paper' | 'sage'

export type ThemeColors = {
  accent: string
  accentForeground: string
  background: string
  border: string
  footerBackground: string
  footerForeground: string
  foreground: string
  headerBackground: string
  headerForeground: string
  mutedForeground: string
  surface: string
}

export type SitePalette = {
  colors: ThemeColors
  label: string
  swatches: string[]
}

type AppearanceSettings =
  | {
      accentColor?: null | string
      borderColor?: null | string
      fontColor?: null | string
      footerBackground?: null | string
      footerText?: null | string
      headerBackground?: null | string
      headerText?: null | string
      mutedColor?: null | string
      pageBackground?: null | string
      palette?: null | string
      surfaceColor?: null | string
    }
  | null
  | undefined

export const defaultPalette: SitePaletteKey = 'ivory'

export const sitePalettes: Record<SitePaletteKey, SitePalette> = {
  ivory: {
    label: 'Ivory (warm gallery)',
    swatches: ['#FAF8F4', '#1F1D1A', '#8A5A3B', '#F1ECE3'],
    colors: {
      background: '#FAF8F4',
      foreground: '#1F1D1A',
      mutedForeground: '#6B645A',
      accent: '#8A5A3B',
      accentForeground: '#FFFFFF',
      surface: '#F2EEE7',
      border: '#E4DED4',
      headerBackground: '#FAF8F4',
      headerForeground: '#1F1D1A',
      footerBackground: '#F1ECE3',
      footerForeground: '#1F1D1A',
    },
  },
  paper: {
    label: 'Paper (clean white)',
    swatches: ['#FFFFFF', '#111111', '#1A1A1A', '#F5F5F4'],
    colors: {
      background: '#FFFFFF',
      foreground: '#111111',
      mutedForeground: '#6B6B6B',
      accent: '#1A1A1A',
      accentForeground: '#FFFFFF',
      surface: '#F5F5F4',
      border: '#E5E5E3',
      headerBackground: '#FFFFFF',
      headerForeground: '#111111',
      footerBackground: '#F5F5F4',
      footerForeground: '#111111',
    },
  },
  linen: {
    label: 'Linen (earthy sand)',
    swatches: ['#F7F1E8', '#2B2118', '#A45A2A', '#EFE4D4'],
    colors: {
      background: '#F7F1E8',
      foreground: '#2B2118',
      mutedForeground: '#7A6855',
      accent: '#A45A2A',
      accentForeground: '#FFFFFF',
      surface: '#FFFBF5',
      border: '#E7DAC9',
      headerBackground: '#FFFBF5',
      headerForeground: '#2B2118',
      footerBackground: '#EFE4D4',
      footerForeground: '#2B2118',
    },
  },
  sage: {
    label: 'Sage (soft botanical)',
    swatches: ['#F4F6F2', '#1E2A22', '#3F6B4F', '#E8EEE5'],
    colors: {
      background: '#F4F6F2',
      foreground: '#1E2A22',
      mutedForeground: '#5F6F64',
      accent: '#3F6B4F',
      accentForeground: '#FFFFFF',
      surface: '#FFFFFF',
      border: '#DCE4DA',
      headerBackground: '#FFFFFF',
      headerForeground: '#1E2A22',
      footerBackground: '#E8EEE5',
      footerForeground: '#1E2A22',
    },
  },
  blush: {
    label: 'Blush (dusty rose)',
    swatches: ['#FBF5F4', '#2A2022', '#A35668', '#F5E9E8'],
    colors: {
      background: '#FBF5F4',
      foreground: '#2A2022',
      mutedForeground: '#7A6268',
      accent: '#A35668',
      accentForeground: '#FFFFFF',
      surface: '#FFFFFF',
      border: '#EEDFE0',
      headerBackground: '#FFFFFF',
      headerForeground: '#2A2022',
      footerBackground: '#F5E9E8',
      footerForeground: '#2A2022',
    },
  },
  mist: {
    label: 'Mist (cool blue-grey)',
    swatches: ['#F5F7FA', '#17202A', '#2D5D8C', '#E9EEF5'],
    colors: {
      background: '#F5F7FA',
      foreground: '#17202A',
      mutedForeground: '#5B6776',
      accent: '#2D5D8C',
      accentForeground: '#FFFFFF',
      surface: '#FFFFFF',
      border: '#DCE3EB',
      headerBackground: '#FFFFFF',
      headerForeground: '#17202A',
      footerBackground: '#E9EEF5',
      footerForeground: '#17202A',
    },
  },
}

export const paletteOptions = (Object.keys(sitePalettes) as SitePaletteKey[]).map((value) => ({
  label: sitePalettes[value].label,
  value,
}))

const hexColorPattern = /^#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/

export const isHexColor = (value: null | string | undefined): value is string =>
  typeof value === 'string' && hexColorPattern.test(value.trim())

export const normalizeHexColor = (value: null | string | undefined): string | undefined => {
  if (!isHexColor(value)) return undefined

  const hex = value.trim()
  if (hex.length === 4) {
    return `#${hex[1]}${hex[1]}${hex[2]}${hex[2]}${hex[3]}${hex[3]}`.toUpperCase()
  }

  return hex.toUpperCase()
}

const hexToRgb = (hex: string): [number, number, number] => {
  const normalized = normalizeHexColor(hex) || '#000000'
  return [
    parseInt(normalized.slice(1, 3), 16),
    parseInt(normalized.slice(3, 5), 16),
    parseInt(normalized.slice(5, 7), 16),
  ]
}

/** Picks a readable text colour (dark or white) for a given background. */
export const getContrastText = (background: string): string => {
  const [red, green, blue] = hexToRgb(background).map((channel) => {
    const value = channel / 255
    return value <= 0.03928 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4
  })

  const luminance = 0.2126 * red + 0.7152 * green + 0.0722 * blue

  return luminance > 0.4 ? '#1F1D1A' : '#FFFFFF'
}

const isPaletteKey = (value: null | string | undefined): value is SitePaletteKey =>
  typeof value === 'string' && value in sitePalettes

export const resolveThemeColors = (appearance?: AppearanceSettings): ThemeColors => {
  const paletteKey = isPaletteKey(appearance?.palette) ? appearance.palette : defaultPalette
  const base = sitePalettes[paletteKey].colors

  const background = normalizeHexColor(appearance?.pageBackground) || base.background
  const foreground = normalizeHexColor(appearance?.fontColor) || base.foreground
  const mutedForeground = normalizeHexColor(appearance?.mutedColor) || base.mutedForeground
  const accent = normalizeHexColor(appearance?.accentColor) || base.accent
  const surface = normalizeHexColor(appearance?.surfaceColor) || base.surface
  const border = normalizeHexColor(appearance?.borderColor) || base.border

  // The navbar is transparent, so its text colour no longer derives from a
  // navbar background — only from an explicit override or the palette default.
  const headerBackground =
    normalizeHexColor(appearance?.headerBackground) || base.headerBackground
  const headerForeground =
    normalizeHexColor(appearance?.headerText) || base.headerForeground

  const footerBackground =
    normalizeHexColor(appearance?.footerBackground) || base.footerBackground
  const footerForeground =
    normalizeHexColor(appearance?.footerText) ||
    (appearance?.footerBackground ? getContrastText(footerBackground) : base.footerForeground)

  return {
    accent,
    accentForeground: getContrastText(accent),
    background,
    border,
    footerBackground,
    footerForeground,
    foreground,
    headerBackground,
    headerForeground,
    mutedForeground,
    surface,
  }
}

/**
 * Maps the resolved palette to the CSS custom properties consumed by Tailwind
 * and the frontend components. Applied inline on <html> so admin changes win
 * over the stylesheet defaults on the very first paint.
 */
export const getThemeCssVariables = (colors: ThemeColors): Record<string, string> => ({
  '--background': colors.background,
  '--foreground': colors.foreground,
  '--text': colors.foreground,
  '--card': colors.surface,
  '--card-foreground': colors.foreground,
  '--popover': colors.surface,
  '--popover-foreground': colors.foreground,
  '--primary': colors.accent,
  '--primary-foreground': colors.accentForeground,
  '--secondary': colors.surface,
  '--secondary-foreground': colors.foreground,
  '--muted': colors.surface,
  '--muted-foreground': colors.mutedForeground,
  '--accent': colors.surface,
  '--accent-foreground': colors.foreground,
  '--border': colors.border,
  '--input': colors.border,
  '--ring': colors.accent,
  '--sidebar': colors.surface,
  '--sidebar-foreground': colors.foreground,
  '--sidebar-primary': colors.accent,
  '--sidebar-primary-foreground': colors.accentForeground,
  '--sidebar-accent': colors.background,
  '--sidebar-accent-foreground': colors.foreground,
  '--sidebar-border': colors.border,
  '--sidebar-ring': colors.accent,
  '--header-background': colors.headerBackground,
  '--header-foreground': colors.headerForeground,
  '--footer-background': colors.footerBackground,
  '--footer-foreground': colors.footerForeground,
})
