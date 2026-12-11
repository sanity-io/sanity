import {readdirSync, readFileSync} from 'node:fs'
import {join, relative} from 'node:path'

import {describe, expect, it} from 'vitest'

/**
 * Custom components call `props.renderDefault(props)` as a plain function, and a compiled custom
 * component may skip that call on renders where its props are unchanged. A `renderDefault` that
 * calls a component, or calls hooks itself, runs those hooks as the caller's: they vanish on the
 * skipped renders and their effects re-mount without cleaning up. This includes defaults with no
 * hooks in their source, because the React Compiler gives every compiled component a memo cache
 * hook. So every `renderDefault` the package hands out must return an element and nothing more.
 *
 * This walks the package source, finds each value handed out as `renderDefault`, and checks that
 * it is built with `createRenderDefault` at module scope, unless it is listed in `HAND_BUILT`.
 */

const SRC_ROOT = join(import.meta.dirname, '../../../..')

/**
 * Sites that build an element-returning `renderDefault` by hand: the Components API middleware
 * chain, whose `renderDefault` renders the next layer; the schema-level default resolver, which
 * strips `components` from the schema type before it resolves the default; the Presentation
 * header, whose default takes no studio context; and the media library island, which renders
 * the island bundle's own default input. Adding a site here is a decision, not a default.
 */
const HAND_BUILT = [
  'core/config/components/useMiddlewareComponents.tsx emptyRender',
  'core/config/components/useMiddlewareComponents.tsx renderDefault',
  'core/form/form-components-hooks/useResolveDefaultComponent.tsx renderDefault',
  'media-library/island-runtime/islandRuntime.tsx islandRenderDefault',
  'presentation/preview/PreviewHeader.tsx renderDefault',
]

interface Site {
  file: string
  value: string
  line: number
}

function sourceFiles(): string[] {
  return readdirSync(SRC_ROOT, {recursive: true, withFileTypes: true})
    .filter((entry) => entry.isFile() && /\.tsx?$/.test(entry.name))
    .map((entry) => join(entry.parentPath, entry.name))
    .filter((file) => !/\.(test|stories|test-d)\.tsx?$/.test(file) && !file.includes('__tests__'))
}

function blankOutPreservingLines(text: string) {
  return text.replace(/[^\n]/g, ' ')
}

/** Source with comments blanked out, so `renderDefault: X` in prose is not a site. */
function read(file: string) {
  return readFileSync(file, 'utf8')
    .replace(/\/\*[\s\S]*?\*\//g, blankOutPreservingLines)
    .replace(/\/\/.*$/gm, blankOutPreservingLines)
}

/**
 * `renderDefault: value` in an object literal and `renderDefault={value}` in JSX. Type
 * annotations (`renderDefault: (props: P) => …`) start with a parenthesis and do not match.
 */
const HANDOFF = /\brenderDefault(?:\s*:\s*|=\{\s*)([A-Za-z_$][\w$]*)/g

function renderDefaultSites(files: string[]): Site[] {
  return files.flatMap((file) => {
    const source = read(file)
    return [...source.matchAll(HANDOFF)].map((match) => ({
      file: relative(SRC_ROOT, file),
      value: match[1],
      line: source.slice(0, match.index).split('\n').length,
    }))
  })
}

function builtAtModuleScope(site: Site) {
  const source = read(join(SRC_ROOT, site.file))
  return new RegExp(`^const ${site.value} = createRenderDefault\\(`, 'm').test(source)
}

const label = (site: Site) => `${site.file} ${site.value}`

describe('renderDefault sites', () => {
  const sites = renderDefaultSites(sourceFiles())

  it('finds the values the package hands out as renderDefault', () => {
    expect(sites.map(label)).toEqual(
      expect.arrayContaining([
        'core/form/inputs/PortableText/object/Annotation.tsx renderDefaultAnnotation',
        'core/form/inputs/PortableText/text/Decorator.tsx renderDefaultDecorator',
        'presentation/preview/PreviewHeader.tsx renderDefault',
      ]),
    )
  })

  it('never hands out a component as renderDefault', () => {
    // A PascalCase function is compiled as a component, so calling it runs its memo cache hook.
    const components = sites
      .filter((site) => /^[A-Z]/.test(site.value))
      .map((site) => `${site.file}:${site.line} ${site.value}`)

    expect(components).toEqual([])
  })

  it('builds every renderDefault with createRenderDefault at module scope unless it is hand-built', () => {
    const handBuilt = [...new Set(sites.filter((site) => !builtAtModuleScope(site)).map(label))]

    // Exact match both ways: a new hand-built site must be added here on purpose, and a site that
    // moves to createRenderDefault must be removed so the list stays true.
    expect(handBuilt.toSorted()).toEqual(HAND_BUILT)
  })
})
