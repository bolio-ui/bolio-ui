import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import {
  BolioUIProvider,
  BolioUIThemes,
  Button,
  ButtonProps,
  SegmentedControl,
  Snippet,
  Text,
  Themes,
  useClickAway,
  useClipboard,
  useTheme,
  useToasts
} from 'core'
import { TABS, Tab } from 'src/components/ThemeGallery/Examples'
import {
  BASES,
  FONTS,
  neutralsFor,
  OptionSelect,
  RADII
} from 'src/components/ThemeGallery/options'
import { track } from 'src/utils/gtag'
import {
  buildShades,
  buildTokens,
  hexToRgb,
  LINKS,
  rgbToHex,
  SHADOWS,
  shadowsFor,
  toCss,
  toJson,
  toTypeScript
} from './theme-utils'
import type { LinkLevel, ShadowLevel, ThemeConfig } from './theme-utils'
import styles from './ThemeGenerator.module.css'

const HEX_PATTERN = /^#[0-9a-fA-F]{6}$/

// Picks black or white text for a given background, so labels stay readable
// across the whole lightness range instead of relying on a blend mode.
const getReadableTextColor = (hex: string) => {
  const { r, g, b } = hexToRgb(hex)
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255
  return luminance > 0.6 ? '#000' : '#fff'
}

const clamp01 = (value: number) => Math.min(1, Math.max(0, value))

type Hsv = { h: number; s: number; v: number }

const rgbToHsv = (r: number, g: number, b: number): Hsv => {
  const [rr, gg, bb] = [r / 255, g / 255, b / 255]
  const max = Math.max(rr, gg, bb)
  const min = Math.min(rr, gg, bb)
  const d = max - min

  let h = 0
  if (d !== 0) {
    if (max === rr) h = 60 * (((gg - bb) / d) % 6)
    else if (max === gg) h = 60 * ((bb - rr) / d + 2)
    else h = 60 * ((rr - gg) / d + 4)
  }
  if (h < 0) h += 360

  return { h, s: max === 0 ? 0 : d / max, v: max }
}

const hsvToRgb = ({ h, s, v }: Hsv) => {
  const c = v * s
  const x = c * (1 - Math.abs(((h / 60) % 2) - 1))
  const m = v - c
  const [r1, g1, b1] =
    h < 60
      ? [c, x, 0]
      : h < 120
        ? [x, c, 0]
        : h < 180
          ? [0, c, x]
          : h < 240
            ? [0, x, c]
            : h < 300
              ? [x, 0, c]
              : [c, 0, x]

  return { r: (r1 + m) * 255, g: (g1 + m) * 255, b: (b1 + m) * 255 }
}

const hexToHsv = (hex: string): Hsv => {
  const { r, g, b } = hexToRgb(hex)
  return rgbToHsv(r, g, b)
}

const hsvToHex = (hsv: Hsv) => {
  const { r, g, b } = hsvToRgb(hsv)
  return rgbToHex(r, g, b)
}

const TOKEN_LABEL_BY_INDEX: Record<number, string> = {
  1: 'Light',
  3: 'Lighter',
  6: 'Base',
  9: 'Dark'
}

type PresetPair = { name: string; primary: string; secondary: string }

// Whole looks: each sets the colors and every control at once, using only
// values the controls offer, so the result can still be tuned by hand.
type StylePreset = PresetPair & {
  base: keyof typeof BASES
  font: keyof typeof FONTS
  radius: keyof typeof RADII
  shadow: ShadowLevel
  links: LinkLevel
}

const STYLES: Array<StylePreset> = [
  {
    name: 'Bolio',
    primary: '#60A5FA',
    secondary: '#A78BFA',
    base: 'default',
    font: 'inter',
    radius: 'medium',
    shadow: 'none',
    links: 'plain'
  },
  {
    name: 'Brutalist',
    primary: '#111111',
    secondary: '#F5A525',
    base: 'default',
    font: 'mono',
    radius: 'none',
    shadow: 'strong',
    links: 'underlined'
  },
  {
    name: 'Soft',
    primary: '#7828C9',
    secondary: '#F31261',
    base: 'rose',
    font: 'system',
    radius: 'full',
    shadow: 'soft',
    links: 'on hover'
  },
  {
    name: 'Editorial',
    primary: '#E63946',
    secondary: '#264653',
    base: 'warm',
    font: 'serif',
    radius: 'small',
    shadow: 'none',
    links: 'underlined'
  },
  {
    name: 'Corporate',
    primary: '#0072F6',
    secondary: '#06B7DC',
    base: 'slate',
    font: 'system',
    radius: 'small',
    shadow: 'default',
    links: 'on hover'
  },
  {
    name: 'Calm',
    primary: '#2EC4B6',
    secondary: '#0072F6',
    base: 'ocean',
    font: 'inter',
    radius: 'large',
    shadow: 'soft',
    links: 'plain'
  }
]

// Curated pairs, not a hue wheel: each one is a primary/secondary duo that
// already works together, so picking a preset never leaves you with a clash.
const PRESETS: Array<PresetPair> = [
  { name: 'Bolio Blue', primary: '#60A5FA', secondary: '#A78BFA' },
  { name: 'Sunset', primary: '#F5A525', secondary: '#F31261' },
  { name: 'Forest', primary: '#17C965', secondary: '#0072F6' },
  { name: 'Berry', primary: '#7828C9', secondary: '#F31261' },
  { name: 'Ocean', primary: '#06B7DC', secondary: '#0072F6' },
  { name: 'Ember', primary: '#F31261', secondary: '#F5A525' },
  { name: 'Grape', primary: '#7828C9', secondary: '#06B7DC' },
  { name: 'Mint', primary: '#17C965', secondary: '#06B7DC' },
  { name: 'Slate', primary: '#444444', secondary: '#0072F6' },
  { name: 'Rose', primary: '#F31261', secondary: '#7828C9' },
  { name: 'Lagoon', primary: '#4ECDC4', secondary: '#0072F6' },
  { name: 'Plum', primary: '#7828C9', secondary: '#F5A525' },
  { name: 'Coral', primary: '#FF6B6B', secondary: '#06B7DC' },
  { name: 'Citrus', primary: '#F5A525', secondary: '#17C965' },
  { name: 'Midnight', primary: '#111111', secondary: '#0072F6' },
  { name: 'Jade Sky', primary: '#0072F6', secondary: '#2EC4B6' },
  { name: 'Wine', primary: '#F31261', secondary: '#444444' },
  { name: 'Lime', primary: '#17C965', secondary: '#FFD166' },
  { name: 'Indigo', primary: '#9013FE', secondary: '#0072F6' },
  { name: 'Amber', primary: '#F5A525', secondary: '#264653' },
  { name: 'Teal', primary: '#2EC4B6', secondary: '#7828C9' },
  { name: 'Cherry', primary: '#E63946', secondary: '#17C965' },
  { name: 'Steel', primary: '#444444', secondary: '#06B7DC' },
  { name: 'Violet', primary: '#9013FE', secondary: '#F31261' },
  { name: 'Gold', primary: '#FF8C42', secondary: '#7828C9' }
]

const ShadeStrip: React.FC<{ hex: string; compact?: boolean }> = ({
  hex,
  compact = false
}) => {
  const theme = useTheme()
  const shades = useMemo(() => buildShades(hex), [hex])

  return (
    <div
      className={`${styles.strip} ${compact ? styles.compact : ''}`}
      style={
        {
          '--tg-radius': theme.layout.radius,
          '--tg-border': theme.palette.border
        } as React.CSSProperties
      }
    >
      {shades.map((shade, index) => {
        const label = TOKEN_LABEL_BY_INDEX[index]
        const isBase = index === 6
        const textColor = getReadableTextColor(shade)
        return (
          <div
            key={`${shade}-${index}`}
            className={`${styles.tile} ${isBase ? styles.active : ''}`}
            style={{ background: shade, color: textColor }}
            title={`${label ? `${label} · ` : ''}${shade}`}
          >
            <span className={styles.index}>{index}</span>
            {!compact && label && <span className={styles.label}>{label}</span>}
          </div>
        )
      })}
    </div>
  )
}

const SectionHeading: React.FC<React.PropsWithChildren<unknown>> = ({
  children
}) => {
  const theme = useTheme()
  return (
    <Text small style={{ color: theme.palette.accents_5 }}>
      {children}
    </Text>
  )
}

// A saturation/value square plus a hue bar, dragged with native Pointer
// Events (setPointerCapture keeps the drag going outside the element bounds).
const ColorPickerPanel: React.FC<{
  value: string
  onChange: (hex: string) => void
}> = ({ value, onChange }) => {
  const theme = useTheme()
  const svRef = useRef<HTMLDivElement>(null)
  const hueRef = useRef<HTMLDivElement>(null)
  const hsv = useMemo(() => hexToHsv(value), [value])

  const updateFromSV = (clientX: number, clientY: number) => {
    const el = svRef.current
    if (!el) return
    const rect = el.getBoundingClientRect()
    const s = clamp01((clientX - rect.left) / rect.width)
    const v = 1 - clamp01((clientY - rect.top) / rect.height)
    onChange(hsvToHex({ h: hsv.h, s, v }))
  }

  const updateFromHue = (clientX: number) => {
    const el = hueRef.current
    if (!el) return
    const rect = el.getBoundingClientRect()
    const h = clamp01((clientX - rect.left) / rect.width) * 360
    onChange(hsvToHex({ h, s: hsv.s, v: hsv.v }))
  }

  const svPointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    event.currentTarget.setPointerCapture(event.pointerId)
    updateFromSV(event.clientX, event.clientY)
  }
  const svPointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    if (event.buttons !== 1) return
    updateFromSV(event.clientX, event.clientY)
  }
  const huePointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    event.currentTarget.setPointerCapture(event.pointerId)
    updateFromHue(event.clientX)
  }
  const huePointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    if (event.buttons !== 1) return
    updateFromHue(event.clientX)
  }

  return (
    <div
      className={styles.pickerPanel}
      style={{ '--tg-radius': theme.layout.radius } as React.CSSProperties}
    >
      <div
        ref={svRef}
        className={styles.sv}
        style={{
          background: `linear-gradient(to top, #000, transparent), linear-gradient(to right, #fff, transparent), hsl(${hsv.h}, 100%, 50%)`
        }}
        onPointerDown={svPointerDown}
        onPointerMove={svPointerMove}
      >
        <span
          className={styles.handle}
          style={{ left: `${hsv.s * 100}%`, top: `${(1 - hsv.v) * 100}%` }}
        />
      </div>
      <div
        ref={hueRef}
        className={styles.hue}
        onPointerDown={huePointerDown}
        onPointerMove={huePointerMove}
      >
        <span
          className={styles.handle}
          style={{ left: `${(hsv.h / 360) * 100}%`, top: '50%' }}
        />
      </div>
    </div>
  )
}

const ColorField: React.FC<{
  label: string
  value: string
  onChange: (hex: string) => void
}> = ({ label, value, onChange }) => {
  const theme = useTheme()
  const containerRef = useRef<HTMLDivElement>(null)
  const [open, setOpen] = useState(false)
  const [draft, setDraft] = useState(value)

  useClickAway(containerRef, () => setOpen(false))

  useEffect(() => {
    setDraft(value)
  }, [value])

  const commitDraft = () => {
    if (HEX_PATTERN.test(draft)) onChange(draft.toUpperCase())
    else setDraft(value)
  }

  return (
    <div
      className={styles.field}
      ref={containerRef}
      style={
        {
          '--tg-border': theme.palette.border,
          '--tg-radius': theme.layout.radius,
          '--tg-foreground': theme.palette.foreground,
          '--tg-background': theme.palette.background,
          '--tg-shadow': theme.expressiveness.shadowMedium
        } as React.CSSProperties
      }
    >
      <button
        type="button"
        className={styles.fieldSwatch}
        style={{ background: value }}
        onClick={() => setOpen((prev) => !prev)}
        aria-label={`Pick the ${label} color`}
      />
      <div className={styles.info}>
        <Text small style={{ color: theme.palette.accents_5 }}>
          {label}
        </Text>
        <input
          className={styles.hexInput}
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          onBlur={commitDraft}
          onKeyDown={(event) => event.key === 'Enter' && commitDraft()}
          aria-label={`${label} hex color`}
        />
      </div>
      {open && (
        <div className={styles.popover}>
          <ColorPickerPanel value={value} onChange={onChange} />
        </div>
      )}
    </div>
  )
}

// Shared box that carries the current theme's background/foreground/border,
// so nested previews read correctly no matter what page theme sits behind them.
const ThemeBox: React.FC<React.PropsWithChildren<unknown>> = ({ children }) => {
  const theme = useTheme()

  return (
    <div
      className={styles.themeBox}
      style={{
        background: theme.palette.background,
        color: theme.palette.foreground,
        borderColor: theme.palette.border,
        fontFamily: theme.font.sans
      }}
    >
      {children}
    </div>
  )
}

const VARIANT_ROWS: Array<{
  label: string
  type: 'primary' | 'secondary'
}> = [
  { label: 'Primary', type: 'primary' },
  { label: 'Secondary', type: 'secondary' }
]

const VariantsPreview: React.FC = () => {
  const theme = useTheme()

  return (
    <div
      className={styles.variants}
      style={{ '--tg-muted': theme.palette.accents_5 } as React.CSSProperties}
    >
      <div className={styles.variantsHeader}>
        <span />
        <span>Filled</span>
        <span>Light</span>
        <span>Outline</span>
        <span>Subtle</span>
      </div>
      {VARIANT_ROWS.map((row) => (
        <div className={styles.variantsRow} key={row.type}>
          <Text small style={{ color: theme.palette.accents_5 }}>
            {row.label}
          </Text>
          <Button type={row.type} auto scale={0.7}>
            Button
          </Button>
          <Button
            type={`${row.type}-light` as ButtonProps['type']}
            auto
            scale={0.7}
          >
            Button
          </Button>
          <Button type={row.type} ghost auto scale={0.7}>
            Button
          </Button>
          <Button type={row.type} subtle auto scale={0.7}>
            Button
          </Button>
        </div>
      ))}
    </div>
  )
}

// One preview box with its own Light/Dark toggle, starting on the theme the
// site is showing, so each section switches mode on its own.
const ModePreview: React.FC<
  React.PropsWithChildren<{
    heading: string
    lightTheme: BolioUIThemes
    darkTheme: BolioUIThemes
    extra?: React.ReactNode
  }>
> = ({ heading, lightTheme, darkTheme, extra, children }) => {
  const theme = useTheme()
  const [mode, setMode] = useState<'light' | 'dark'>(
    theme.type === 'dark' ? 'dark' : 'light'
  )

  return (
    <div className={styles.section}>
      <div className={styles.codeHeader}>
        <SectionHeading>{heading}</SectionHeading>
        <SegmentedControl
          value={mode}
          onChange={(value) => setMode(value as 'light' | 'dark')}
          aria-label="Preview mode"
        >
          <SegmentedControl.Item value="light">Light</SegmentedControl.Item>
          <SegmentedControl.Item value="dark">Dark</SegmentedControl.Item>
        </SegmentedControl>
      </div>
      {extra}
      <div className={styles.variantsPreview}>
        <BolioUIProvider
          themes={[mode === 'dark' ? darkTheme : lightTheme]}
          themeType={`theme-generator-preview-${mode}`}
        >
          <ThemeBox>{children}</ThemeBox>
        </BolioUIProvider>
      </div>
    </div>
  )
}

interface ThemeGeneratorProps {
  // Trims the heavier sections (variants preview, usage code) and shrinks the
  // shade strips, for embedding inline in a docs page instead of a full one.
  compact?: boolean
}

const ThemeGenerator: React.FC<ThemeGeneratorProps> = ({ compact = false }) => {
  const theme = useTheme()
  const { copy } = useClipboard()
  const { setToast } = useToasts()

  const [primary, setPrimary] = useState(theme.palette.primary)
  const [secondary, setSecondary] = useState(theme.palette.secondary)
  const [base, setBase] = useState('default')
  const [font, setFont] = useState('inter')
  const [radius, setRadius] = useState('medium')
  const [shadow, setShadow] = useState<ShadowLevel>('none')
  const [links, setLinks] = useState<LinkLevel>('plain')
  const [format, setFormat] = useState<'typescript' | 'css' | 'json'>(
    'typescript'
  )
  // the colors the site starts with, which Reset goes back to
  const initial = useRef({
    primary: theme.palette.primary,
    secondary: theme.palette.secondary
  }).current
  const [tab, setTab] = useState<Tab>('components')

  // A preset or a shared link can set both colors at once, so state updates
  // don't race the query-string sync effect below.
  useEffect(() => {
    const query = new URLSearchParams(window.location.search)
    const queryPrimary = query.get('primary')
    const querySecondary = query.get('secondary')
    if (typeof queryPrimary === 'string' && HEX_PATTERN.test(queryPrimary)) {
      setPrimary(queryPrimary.toUpperCase())
    }
    if (
      typeof querySecondary === 'string' &&
      HEX_PATTERN.test(querySecondary)
    ) {
      setSecondary(querySecondary.toUpperCase())
    }
    const pick = (name: string, options: Record<string, unknown>) => {
      const value = query.get(name)
      return value && value in options ? value : undefined
    }
    setBase((prev) => pick('base', BASES) ?? prev)
    setFont((prev) => pick('font', FONTS) ?? prev)
    setRadius((prev) => pick('radius', RADII) ?? prev)
    setShadow((prev) => (pick('shadow', SHADOWS) as ShadowLevel) ?? prev)
    setLinks((prev) => (pick('links', LINKS) as LinkLevel) ?? prev)
    // Only read the query string once, when the page lands with one.
  }, [])

  const applyPreset = (preset: PresetPair) => {
    setPrimary(preset.primary)
    setSecondary(preset.secondary)
  }

  const applyStyle = (style: StylePreset) => {
    applyPreset(style)
    setBase(style.base)
    setFont(style.font)
    setRadius(style.radius)
    setShadow(style.shadow)
    setLinks(style.links)
  }

  const reset = () => {
    setPrimary(initial.primary)
    setSecondary(initial.secondary)
    setBase('default')
    setFont('inter')
    setRadius('medium')
    setShadow('none')
    setLinks('plain')
  }

  const palette = useMemo(
    () => ({
      ...buildTokens('primary', primary),
      ...buildTokens('secondary', secondary)
    }),
    [primary, secondary]
  )

  const expressivenessFor = useCallback(
    (dark: boolean) => ({
      ...(shadow === 'default' ? {} : shadowsFor(shadow, dark)),
      ...(links === 'plain' ? {} : LINKS[links])
    }),
    [shadow, links]
  )

  const options = useMemo(
    () => ({
      font: FONTS[font] ? { sans: FONTS[font] } : undefined,
      layout: { radius: `${RADII[radius]}px` }
    }),
    [font, radius]
  )

  const lightPreviewTheme = useMemo<BolioUIThemes>(
    () =>
      Themes.createFromLight({
        type: 'theme-generator-preview-light',
        palette: {
          ...neutralsFor(BASES[base], false),
          ...palette
        },
        expressiveness: expressivenessFor(false),
        ...options
      }),
    [palette, base, options, expressivenessFor]
  )

  const darkPreviewTheme = useMemo<BolioUIThemes>(
    () =>
      Themes.createFromDark({
        type: 'theme-generator-preview-dark',
        palette: {
          ...neutralsFor(BASES[base], true),
          ...palette
        },
        expressiveness: expressivenessFor(true),
        ...options
      }),
    [palette, base, options, expressivenessFor]
  )

  const Content = TABS[tab][1]

  const config = useMemo<ThemeConfig>(
    () => ({
      type: 'my-theme',
      palette: {
        ...palette,
        ...neutralsFor(BASES[base], false)
      },
      ...(FONTS[font] ? { font: { sans: FONTS[font] } } : {}),
      layout: { radius: `${RADII[radius]}px` },
      ...(Object.keys(expressivenessFor(false)).length
        ? { expressiveness: expressivenessFor(false) }
        : {})
    }),
    [palette, base, font, radius, expressivenessFor]
  )

  const code = useMemo(
    () =>
      (format === 'css'
        ? toCss(config)
        : format === 'json'
          ? toJson(config)
          : toTypeScript(config)
      ).split('\n'),
    [config, format]
  )

  const copyUrl = () => {
    const url = new URL(window.location.href)
    url.searchParams.set('primary', primary)
    url.searchParams.set('secondary', secondary)
    url.searchParams.set('base', base)
    url.searchParams.set('font', font)
    url.searchParams.set('radius', radius)
    url.searchParams.set('shadow', shadow)
    url.searchParams.set('links', links)
    copy(url.toString())
    track('copy_theme', { kind: 'url' })
    setToast({ text: 'Link copied!', type: 'success' })
  }

  const copyCode = () => {
    copy(code.join('\n'))
    track('copy_theme', { kind: format === 'typescript' ? 'code' : format })
    setToast({ text: 'Code copied!', type: 'success' })
  }

  return (
    <div
      style={
        {
          '--tg-section-gap': `calc(${theme.layout.gap} * ${compact ? 1 : 2})`,
          '--tg-gap-half': theme.layout.gapHalf,
          '--tg-border': theme.palette.border,
          '--tg-foreground': theme.palette.foreground,
          '--tg-hover-border': theme.palette.accents_4
        } as React.CSSProperties
      }
    >
      <div className={`${styles.section} ${styles.stack}`}>
        <div className={styles.fields}>
          <ColorField label="Primary" value={primary} onChange={setPrimary} />
          <ColorField
            label="Secondary"
            value={secondary}
            onChange={setSecondary}
          />
        </div>
        {!compact && (
          <div className={styles.options}>
            {(
              [
                ['Base', base, BASES, setBase],
                ['Font family', font, FONTS, setFont],
                ['Radius', radius, RADII, setRadius],
                [
                  'Shadow',
                  shadow,
                  SHADOWS,
                  (value: string) => setShadow(value as ShadowLevel)
                ],
                [
                  'Links',
                  links,
                  LINKS,
                  (value: string) => setLinks(value as LinkLevel)
                ]
              ] as const
            ).map(([label, value, source, set]) => (
              <div key={label} className={styles.option}>
                <Text small my={0} style={{ color: theme.palette.accents_5 }}>
                  {label}
                </Text>
                <OptionSelect
                  value={value}
                  options={Object.keys(source)}
                  onChange={set}
                />
              </div>
            ))}
          </div>
        )}
        {!compact && (
          <div className={styles.fields}>
            <Button auto scale={0.75} onClick={copyUrl}>
              Copy URL
            </Button>
            <Button auto scale={0.75} type="abort" onClick={reset}>
              Reset
            </Button>
          </div>
        )}
      </div>

      <div className={styles.section}>
        <SectionHeading>Styles</SectionHeading>
        <div className={styles.presets}>
          {STYLES.map((style) => (
            <button
              key={style.name}
              className={styles.preset}
              onClick={() => applyStyle(style)}
              aria-label={`Use the ${style.name} style`}
            >
              <span
                className={styles.presetSwatch}
                style={{
                  background: `linear-gradient(135deg, ${style.primary} 50%, ${style.secondary} 50%)`,
                  borderRadius: RADII[style.radius] === 0 ? 0 : undefined
                }}
              />
              {style.name}
            </button>
          ))}
        </div>
      </div>

      <div className={styles.section}>
        <SectionHeading>Presets</SectionHeading>
        <div className={styles.presets}>
          {PRESETS.map((preset) => (
            <button
              key={preset.name}
              className={styles.preset}
              onClick={() => applyPreset(preset)}
              aria-label={`Use the ${preset.name} preset`}
            >
              <span
                className={styles.presetSwatch}
                style={{
                  background: `linear-gradient(135deg, ${preset.primary} 50%, ${preset.secondary} 50%)`
                }}
              />
              {preset.name}
            </button>
          ))}
        </div>
      </div>

      {!compact && (
        <ModePreview
          heading="Examples"
          lightTheme={lightPreviewTheme}
          darkTheme={darkPreviewTheme}
          extra={
            <SegmentedControl
              value={tab}
              onChange={(value) => setTab(value as Tab)}
              aria-label="Example"
            >
              {(Object.keys(TABS) as Array<Tab>).map((key) => (
                <SegmentedControl.Item key={key} value={key}>
                  {TABS[key][0]}
                </SegmentedControl.Item>
              ))}
            </SegmentedControl>
          }
        >
          <Content />
        </ModePreview>
      )}

      <div className={styles.section}>
        <SectionHeading>Shades</SectionHeading>
        <div className={styles.shadeStrips}>
          <ShadeStrip hex={primary} compact={compact} />
          <ShadeStrip hex={secondary} compact={compact} />
        </div>
      </div>

      {!compact && (
        <ModePreview
          heading="Variants preview"
          lightTheme={lightPreviewTheme}
          darkTheme={darkPreviewTheme}
        >
          <VariantsPreview />
        </ModePreview>
      )}

      {!compact && (
        <div className={styles.section}>
          <div className={styles.codeHeader}>
            <SectionHeading>
              {format === 'typescript'
                ? 'Usage with BolioUIProvider'
                : format === 'css'
                  ? 'CSS variables'
                  : 'Theme as JSON'}
            </SectionHeading>
            <SegmentedControl
              value={format}
              onChange={(value) => setFormat(value as typeof format)}
              aria-label="Export format"
            >
              <SegmentedControl.Item value="typescript">
                TypeScript
              </SegmentedControl.Item>
              <SegmentedControl.Item value="css">CSS</SegmentedControl.Item>
              <SegmentedControl.Item value="json">JSON</SegmentedControl.Item>
            </SegmentedControl>
            <Button auto scale={0.6} type="abort" onClick={copyCode}>
              Copy
            </Button>
          </div>
          <Snippet text={code} symbol="" width="100%" />
        </div>
      )}
    </div>
  )
}

export default ThemeGenerator
