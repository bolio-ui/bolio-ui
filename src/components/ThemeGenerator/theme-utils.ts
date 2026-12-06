const clamp = (value: number) => Math.min(255, Math.max(0, Math.round(value)))

export const hexToRgb = (hex: string) => {
  const normalized = hex.replace('#', '')
  const bigint = parseInt(normalized, 16)
  return { r: (bigint >> 16) & 255, g: (bigint >> 8) & 255, b: bigint & 255 }
}

export const rgbToHex = (r: number, g: number, b: number) => {
  const toHex = (value: number) => clamp(value).toString(16).padStart(2, '0')
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`.toUpperCase()
}

// Mixes a color towards white (target 255) or black (target 0), keeping the hue.
export const mix = (hex: string, target: number, ratio: number) => {
  const { r, g, b } = hexToRgb(hex)
  return rgbToHex(
    r + (target - r) * ratio,
    g + (target - g) * ratio,
    b + (target - b) * ratio
  )
}

// Same idea as Mantine's shade scale: 10 stops from near white (0) to near
// black (9), with the color the user typed sitting untouched at index 6.
const SHADE_RATIOS = [0.92, 0.8, 0.68, 0.55, 0.4, 0.22, 0, 0.28, 0.55, 0.8]

export const buildShades = (hex: string): Array<string> =>
  SHADE_RATIOS.map((ratio, index) => {
    if (index === 6) return hex.toUpperCase()
    return index < 6 ? mix(hex, 255, ratio) : mix(hex, 0, ratio)
  })

// The only 4 stops Bolio UI themes actually use.
const TOKEN_SHADE_INDEX = { light: 1, lighter: 3, base: 6, dark: 9 } as const

// "primary" gives primary, primaryLighter, primaryLight and primaryDark.
export const buildTokens = (name: string, hex: string) => {
  const shades = buildShades(hex)
  return {
    [name]: shades[TOKEN_SHADE_INDEX.base],
    [`${name}Lighter`]: shades[TOKEN_SHADE_INDEX.lighter],
    [`${name}Light`]: shades[TOKEN_SHADE_INDEX.light],
    [`${name}Dark`]: shades[TOKEN_SHADE_INDEX.dark]
  }
}

// Shadows keep the geometry of the preset and scale only the opacity.
export const SHADOWS = {
  none: 0,
  soft: 0.5,
  default: 1,
  strong: 1.75
} as const
export type ShadowLevel = keyof typeof SHADOWS

export const shadowsFor = (level: ShadowLevel, dark: boolean) => {
  const alphas = dark ? [0.3, 0.35, 0.45] : [0.12, 0.12, 0.12]
  const geometry = ['0 5px 10px', '0 8px 30px', '0 30px 60px']
  const [shadowSmall, shadowMedium, shadowLarge] = geometry.map(
    (shape, index) =>
      SHADOWS[level] === 0
        ? 'none'
        : `${shape} rgba(0, 0, 0, ${Math.min(0.9, +(alphas[index] * SHADOWS[level]).toFixed(2))})`
  )
  return { shadowSmall, shadowMedium, shadowLarge }
}

export const LINKS = {
  plain: { linkStyle: 'none', linkHoverStyle: 'none' },
  underlined: { linkStyle: 'underline', linkHoverStyle: 'underline' },
  'on hover': { linkStyle: 'none', linkHoverStyle: 'underline' }
} as const
export type LinkLevel = keyof typeof LINKS

export type ThemeConfig = {
  type: string
  palette: Record<string, string>
  font?: { sans: string }
  layout: { radius: string }
  expressiveness?: Record<string, string>
}

const isIdentifier = (key: string) => /^[A-Za-z_$][\w$]*$/.test(key)

// A plain object as TypeScript source: single quotes, keys without quotes.
const toSource = (value: unknown, indent = ''): string => {
  if (typeof value === 'string') return `'${value.replace(/'/g, "\\'")}'`
  const entries = Object.entries(value as Record<string, unknown>)
  const inner = `${indent}  `
  return `{\n${entries
    .map(
      ([key, item]) =>
        `${inner}${isIdentifier(key) ? key : `'${key}'`}: ${toSource(item, inner)}`
    )
    .join(',\n')}\n${indent}}`
}

export const toTypeScript = (config: ThemeConfig) =>
  [
    "import { BolioUIProvider, Themes } from '@bolio-ui/core'",
    '',
    `const myTheme = Themes.createFromLight(${toSource(config)})`,
    '',
    `<BolioUIProvider themes={[myTheme]} themeType="${config.type}">`,
    '  <App />',
    '</BolioUIProvider>'
  ].join('\n')

export const toJson = (config: ThemeConfig) => JSON.stringify(config, null, 2)

const kebab = (name: string) =>
  name
    .replace(/([a-z])([A-Z0-9])/g, '$1-$2')
    .replace(/_/g, '-')
    .toLowerCase()

// Variables for your own styles. The Bolio UI components read the theme from
// BolioUIProvider, not from these.
export const toCss = (config: ThemeConfig) =>
  [
    '/* For your own styles. Bolio UI components read the theme from BolioUIProvider. */',
    ':root {',
    ...Object.entries(config.palette).map(
      ([token, value]) => `  --color-${kebab(token)}: ${value};`
    ),
    ...(config.font ? [`  --font-sans: ${config.font.sans};`] : []),
    `  --radius: ${config.layout.radius};`,
    ...Object.entries(config.expressiveness ?? {}).map(
      ([token, value]) => `  --${kebab(token)}: ${value};`
    ),
    '}'
  ].join('\n')
