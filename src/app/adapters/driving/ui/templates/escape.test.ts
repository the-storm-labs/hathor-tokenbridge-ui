import { describe, expect, it } from 'vitest'
import { escapeHtml, safeUrl } from './escape'

describe('escapeHtml', () => {
  it('turns every character that can open markup or close an attribute into text', () => {
    expect(escapeHtml(`<img src=x onerror="a('b')">&\``)).toBe(
      '&lt;img src=x onerror=&quot;a(&#39;b&#39;)&quot;&gt;&amp;&#96;',
    )
  })

  it('leaves ordinary values as they are', () => {
    expect(escapeHtml('HEdGWy3vQbAY6aEhZBGzwFLPAh4jbpEnTP')).toBe(
      'HEdGWy3vQbAY6aEhZBGzwFLPAh4jbpEnTP',
    )
    expect(escapeHtml('1,234.56')).toBe('1,234.56')
  })

  it('renders a missing value as nothing', () => {
    expect(escapeHtml(null)).toBe('')
    expect(escapeHtml(undefined)).toBe('')
  })

  it('takes values that are not strings', () => {
    expect(escapeHtml(42)).toBe('42')
  })
})

describe('safeUrl', () => {
  it('keeps a web address, escaped for the attribute it goes in', () => {
    expect(safeUrl('https://explorer.example/tx/0xabc?a=1&b=2')).toBe(
      'https://explorer.example/tx/0xabc?a=1&amp;b=2',
    )
    expect(safeUrl('http://localhost:8080/x"y')).toBe('http://localhost:8080/x&quot;y')
  })

  it.each([
    'javascript:alert(1)',
    ' JavaScript:alert(1)',
    'data:text/html,<script>alert(1)</script>',
    'vbscript:x',
    '//example.org/x',
    '',
  ])('replaces %j with an inert target', (url) => {
    expect(safeUrl(url)).toBe('#')
  })

  it('allows an inline image only where one is expected', () => {
    const icon = 'data:image/svg+xml;base64,PHN2Zz48L3N2Zz4='
    expect(safeUrl(icon)).toBe('#')
    expect(safeUrl(icon, { allowImageData: true })).toBe(icon)
    expect(safeUrl('data:text/html;base64,PHNjcmlwdD4=', { allowImageData: true })).toBe('#')
  })

  it('treats a missing url as inert', () => {
    expect(safeUrl(null)).toBe('#')
  })
})
