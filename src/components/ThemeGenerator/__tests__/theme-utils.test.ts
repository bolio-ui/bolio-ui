import { Themes } from 'core'
import {
  buildTokens,
  LINKS,
  shadowsFor,
  toCss,
  toJson,
  toTypeScript
} from '../theme-utils'
import type { ThemeConfig } from '../theme-utils'

describe('tokens', () => {
  it('keeps the typed color and names the shades', () => {
    const tokens = buildTokens('primary', '#60a5fa')
    expect(Object.keys(tokens)).toEqual([
      'primary',
      'primaryLighter',
      'primaryLight',
      'primaryDark'
    ])
    expect(tokens.primary).toBe('#60A5FA')
  })
})

describe('shadows', () => {
  it('scales only the opacity and removes them with none', () => {
    expect(shadowsFor('default', false).shadowMedium).toBe(
      '0 8px 30px rgba(0, 0, 0, 0.12)'
    )
    expect(shadowsFor('strong', false).shadowMedium).toBe(
      '0 8px 30px rgba(0, 0, 0, 0.21)'
    )
    expect(shadowsFor('none', true).shadowLarge).toBe('none')
  })
})

describe('export', () => {
  const config: ThemeConfig = {
    type: 'my-theme',
    palette: { primary: '#112233', primaryLight: '#AABBCC', accents_1: '#EEE' },
    font: { sans: 'Georgia, "Times New Roman", serif' },
    layout: { radius: '10px' },
    expressiveness: { ...LINKS.underlined, ...shadowsFor('soft', false) }
  }

  it('writes TypeScript that creates a theme', () => {
    const code = toTypeScript(config)
    expect(code).toContain('const myTheme = Themes.createFromLight({')
    expect(code).toContain("primary: '#112233'")
    expect(code).toContain("accents_1: '#EEE'")
    expect(code).toContain('themeType="my-theme"')
    const body = code.slice(code.indexOf('({') + 1, code.indexOf('})') + 1)
    const parsed = new Function(`return ${body}`)()
    expect(parsed).toEqual(config)
  })

  it('writes JSON that Themes accepts', () => {
    const parsed = JSON.parse(toJson({ ...config, type: 'json-export-theme' }))
    const theme = Themes.createFromLight(parsed)
    expect(theme.palette.primary).toBe('#112233')
    expect(theme.expressiveness.linkStyle).toBe('underline')
    expect(theme.layout.radius).toBe('10px')
  })

  it('writes CSS variables with kebab names', () => {
    const css = toCss(config)
    expect(css).toContain('--color-primary: #112233;')
    expect(css).toContain('--color-primary-light: #AABBCC;')
    expect(css).toContain('--color-accents-1: #EEE;')
    expect(css).toContain('--radius: 10px;')
    expect(css).toContain('--shadow-medium: ')
    expect(css).toContain('--link-style: underline;')
    expect(css.startsWith('/* For your own styles')).toBe(true)
  })
})
