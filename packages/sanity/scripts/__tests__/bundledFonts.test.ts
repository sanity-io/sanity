// @vitest-environment node
import {describe, expect, test} from 'vitest'

import {bundledFonts, collectThemeFonts} from '../bundledFonts'

const FAMILIES = ['Inter Variable', 'IBM Plex Mono']

function fontFileOf(css: string): string[] {
  return [...css.matchAll(/url\(\.\/fonts\/([^)]+)\)/g)].map(([, name]) => name)
}

describe('bundledFonts', () => {
  test('reads the Inter and IBM Plex Mono faces of the theme, woff2 only', () => {
    const {fontFaces, fonts} = collectThemeFonts()

    for (const family of FAMILIES) expect(fontFaces).toContain(`font-family: '${family}'`)
    expect(fonts.size).toBeGreaterThan(0)
    expect(new Set(fontFileOf(fontFaces))).toEqual(new Set(fonts.keys()))
    expect([...fonts.keys()].every((name) => name.endsWith('.woff2'))).toBe(true)
    expect(fontFaces).not.toMatch(/\.woff[^2]/)
  })

  test('prepends the faces to the stylesheet it is given and emits the files they reference', () => {
    const plugin = bundledFonts('index.css')
    const emitted: {fileName: string}[] = []
    const bundle = {'index.css': {type: 'asset', source: '.a{color:red}'}}
    const context = {
      emitFile: (file: {fileName: string}) => emitted.push(file),
      error: (message: string) => {
        throw new Error(message)
      },
    }
    // oxlint-disable-next-line typescript/no-explicit-any -- a plugin context with the two functions the hook uses
    const hooks = plugin as any
    hooks.buildStart.call(context)
    hooks.generateBundle.call(context, {}, bundle)

    const source = String(bundle['index.css'].source)
    expect(source.endsWith('.a{color:red}')).toBe(true)
    for (const family of FAMILIES) expect(source).toContain(`font-family: '${family}'`)
    expect(new Set(emitted.map(({fileName}) => fileName))).toEqual(
      new Set(fontFileOf(source).map((name) => `fonts/${name}`)),
    )
    expect(() => hooks.generateBundle.call(context, {}, {})).toThrow(
      /index\.css is not in the bundle/,
    )
  })
})
