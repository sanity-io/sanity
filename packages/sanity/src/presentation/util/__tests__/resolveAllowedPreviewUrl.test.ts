import {describe, expect, test} from 'vitest'

import {resolveAllowedPreviewUrl} from '../resolveAllowedPreviewUrl'

const baseOrigin = 'https://example.com'
const defaultAllowOrigins = [new URLPattern('https://example.com')]

describe('resolveAllowedPreviewUrl', () => {
  test.each([
    ['/about', 'https://example.com/about'],
    ['/blog?draft=true#section', 'https://example.com/blog?draft=true#section'],
    ['https://example.com/products', 'https://example.com/products'],
  ])('accepts allowed preview URL %s', (input, expected) => {
    const resolved = resolveAllowedPreviewUrl(input, baseOrigin, defaultAllowOrigins)
    expect(resolved?.toString()).toBe(expected)
  })

  test('accepts http and https origins matching wildcard allowOrigins patterns', () => {
    const allowOrigins = [
      new URLPattern('http://localhost:*'),
      new URLPattern('https://*.example.com'),
    ]

    expect(
      resolveAllowedPreviewUrl(
        'http://localhost:3333/preview',
        baseOrigin,
        allowOrigins,
      )?.toString(),
    ).toBe('http://localhost:3333/preview')
    expect(
      resolveAllowedPreviewUrl(
        'https://sub.example.com/page',
        baseOrigin,
        allowOrigins,
      )?.toString(),
    ).toBe('https://sub.example.com/page')
  })

  test.each([
    'https://evil.com',
    'https://evil.com/path',
    'http://example.com/downgrade',
    '//evil.com/protocol-relative',
    '\\\\evil.com\\backslash',
    'https://example.com@evil.com/userinfo',
    'https://example.com.evil.com/suffix',
  ])('rejects disallowed origin %s', (input) => {
    expect(resolveAllowedPreviewUrl(input, baseOrigin, defaultAllowOrigins)).toBeNull()
  })

  test.each([
    'javascript:alert(1)',
    'JAVASCRIPT:alert(1)',
    '  javascript:alert(1)',
    'java\tscript:alert(1)',
    'data:text/html,<script>alert(1)</script>',
    'blob:https://example.com/550e8400-e29b-41d4-a716-446655440000',
    'file:///etc/passwd',
    'about:blank',
    'vbscript:msgbox(1)',
  ])('rejects non-http(s) protocol %s', (input) => {
    expect(resolveAllowedPreviewUrl(input, baseOrigin, defaultAllowOrigins)).toBeNull()
  })

  test('returns null for malformed URLs', () => {
    expect(resolveAllowedPreviewUrl('http://[invalid', baseOrigin, defaultAllowOrigins)).toBeNull()
  })

  test('returns null when allowOrigins is empty', () => {
    expect(resolveAllowedPreviewUrl('/about', baseOrigin, [])).toBeNull()
  })
})
