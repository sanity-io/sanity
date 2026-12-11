import {readdirSync, readFileSync} from 'node:fs'
import {join, relative} from 'node:path'

import {describe, expect, it} from 'vitest'

/**
 * A custom component compiled by the React Compiler caches `props.renderDefault(props)` and skips
 * the call on renders where `props` is unchanged. A `renderDefault` that runs the default
 * component's hooks inline, which is what handing over the default component itself does, loses
 * those hooks on such renders, and their effects mount again without cleaning up. Every
 * `renderDefault` Studio makes therefore comes from `composeComponents` or `createRenderDefault`,
 * which return an element and keep their identity. This walks the package source and checks each
 * place a `renderDefault` value is made or handed over.
 */

const SRC_ROOT = join(import.meta.dirname, '../../../..')
const PRIMITIVE_FILE = 'core/config/components/composeComponents.tsx'
const CREATORS = ['composeComponents', 'createRenderDefault']

/**
 * Files that make a `renderDefault` without the primitive. `useResolveDefaultComponent` picks the
 * default component from the parent schema type of the props it renders, so there is no fixed
 * default to compose ahead of time; its `renderDefault` is memoized with `useCallback` and returns
 * an element. The island runtime is its own entry, and importing the primitive would split it
 * into a chunk of its own that the `sanity` entry then loads too; its `renderDefault` is a
 * module-level function that returns an element. Adding a file here is a decision, not a default.
 */
const OWN_RENDER_DEFAULT = [
  'core/form/form-components-hooks/useResolveDefaultComponent.tsx',
  'media-library/island-runtime/islandRuntime.tsx',
]

interface RenderDefaultSite {
  file: string
  /** The source that makes or hands over the `renderDefault`, as written. */
  code: string
  value: string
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

/** Blanks the body of every `interface`, where `renderDefault:` declares a type, not a value. */
function blankInterfaceBodies(source: string) {
  let result = source
  for (const match of source.matchAll(/\binterface\s+\w+[^{]*\{/g)) {
    let depth = 0
    const start = match.index + match[0].length - 1
    for (let index = start; index < source.length; index++) {
      if (source[index] === '{') depth++
      if (source[index] === '}') depth--
      if (depth === 0) {
        result =
          result.slice(0, start) +
          blankOutPreservingLines(source.slice(start, index + 1)) +
          result.slice(index + 1)
        break
      }
    }
  }
  return result
}

/** Source with comments and interface bodies blanked out. */
function read(file: string) {
  return blankInterfaceBodies(
    readFileSync(file, 'utf8')
      .replace(/\/\*[\s\S]*?\*\//g, blankOutPreservingLines)
      .replace(/\/\/.*$/gm, blankOutPreservingLines),
  )
}

const SITE_PATTERNS = [
  /\brenderDefault=\{\s*(?<value>[\w.]+\(?)/g,
  /(?<![.\w])renderDefault\??:\s*(?<value>[\w.]+\(?)/g,
  /\.renderDefault\s*=(?!=)\s*(?<value>[\w.]+\(?)/g,
  /\b(?:const|let|var)\s+renderDefault\b[^=]*=\s*(?<value>[\w.]+\(?)/g,
  /\bfunction\s+renderDefault\b(?<value>)/g,
]

function renderDefaultSites(files: string[]): RenderDefaultSite[] {
  const sites: RenderDefaultSite[] = []
  for (const file of files) {
    const source = read(file)
    if (!source.includes('renderDefault')) continue
    for (const pattern of SITE_PATTERNS) {
      for (const match of source.matchAll(pattern)) {
        sites.push({
          file: relative(SRC_ROOT, file),
          code: match[0].replace(/\s+/g, ' '),
          value: match.groups?.value ?? '',
        })
      }
    }
  }
  return sites
}

function isCreatorCall(value: string) {
  return CREATORS.some((creator) => value === `${creator}(`)
}

/**
 * A `renderDefault` is made by the primitive when it calls it directly, names a constant the file
 * initialises with such a call, or forwards a `renderDefault` the code was handed.
 */
function madeByPrimitive(site: RenderDefaultSite) {
  if (isCreatorCall(site.value) || site.value.endsWith('.renderDefault')) return true
  if (!/^\w+$/.test(site.value)) return false
  const declaration = new RegExp(
    `\\bconst\\s+${site.value}\\b[^=]*=\\s*(?:${CREATORS.join('|')})\\(`,
  )
  return declaration.test(read(join(SRC_ROOT, site.file)))
}

describe('renderDefault sites', () => {
  const sites = renderDefaultSites(sourceFiles()).filter((site) => site.file !== PRIMITIVE_FILE)

  it('finds the sites that make a renderDefault', () => {
    expect(sites).toEqual(
      expect.arrayContaining([
        {
          file: 'core/form/inputs/PortableText/object/BlockObject.tsx',
          code: 'renderDefault: createRenderDefault(',
          value: 'createRenderDefault(',
        },
        {
          file: 'media-library/island-runtime/islandRuntime.tsx',
          code: 'renderDefault: islandRenderDefault',
          value: 'islandRenderDefault',
        },
        {
          file: 'core/form/form-components-hooks/useResolveDefaultComponent.tsx',
          code: 'const renderDefault = useCallback(',
          value: 'useCallback(',
        },
      ]),
    )
  })

  it('makes every renderDefault with composeComponents unless the file resolves its own default', () => {
    const elsewhere = sites.filter((site) => !madeByPrimitive(site))

    // Exact match both ways: a new site must be added here on purpose, and a file that moves to
    // the primitive must be removed so the list stays true.
    expect([...new Set(elsewhere.map((site) => site.file))].toSorted()).toEqual(OWN_RENDER_DEFAULT)
  })

  it('composes the components that portable text and the components API render', () => {
    const composing = sourceFiles()
      .filter((file) => read(file).includes('composeComponents('))
      .map((file) => relative(SRC_ROOT, file))

    expect(composing.toSorted()).toEqual(
      [
        PRIMITIVE_FILE,
        'core/config/components/useMiddlewareComponents.tsx',
        'core/form/inputs/PortableText/object/Annotation.tsx',
        'core/form/inputs/PortableText/object/Plugins.tsx',
        'core/form/inputs/PortableText/text/Decorator.tsx',
        'core/form/inputs/PortableText/text/ListItem.tsx',
        'core/form/inputs/PortableText/text/Style.tsx',
        'presentation/preview/PreviewHeader.tsx',
      ].toSorted(),
    )
  })
})
