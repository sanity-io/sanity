import {existsSync, readdirSync, readFileSync} from 'node:fs'
import {dirname, join, relative} from 'node:path'

import {describe, expect, it} from 'vitest'

/**
 * Custom components call the `renderDefault` they receive as a plain function, so whatever runs in
 * that call runs as part of the custom component's render. A hook there becomes a hook of the
 * custom component, and React drops it without running its cleanup when the React Compiler reuses
 * the element from an earlier call, or when the custom component calls `renderDefault` only on
 * some renders. This walks the package source, finds every value handed out as `renderDefault`,
 * and checks that it is named like a plain function, since the React Compiler gives a
 * component-named function a memo cache hook and the rules of hooks allow hooks in one, and that
 * neither it nor a function it calls from the same file calls a hook or calls a component as a
 * function. Hooks belong to the component that hands `renderDefault` out.
 */

const SRC_ROOT = join(import.meta.dirname, '../../../..')

const IDENTIFIER = '[A-Za-z_$][\\w$]*'
const HOOK_CALL = /(?:^|[^\w$])(use(?:[A-Z][\w$]*)?)\s*\(/g
const COMPONENT_CALL = /(?<![\w$.])(?<!new\s+)([A-Z][\w$]*)\s*\(/g
const LOCAL_CALL = /(?<![\w$.])([a-z_$][\w$]*)\s*\(/g
const BUILTIN_CALLS = new Set(['Array', 'BigInt', 'Boolean', 'Error', 'Number', 'Object', 'String'])
const KEYWORDS = new Set(['catch', 'for', 'function', 'if', 'return', 'switch', 'typeof', 'while'])

interface Handout {
  file: string
  line: number
  value: string
}

interface Definition {
  file: string
  line: number
  name: string
  text: string
}

type Resolution = Definition[] | 'type' | 'unresolved'

function sourceFiles(): string[] {
  return readdirSync(SRC_ROOT, {recursive: true, withFileTypes: true})
    .filter((entry) => entry.isFile() && /\.tsx?$/.test(entry.name))
    .map((entry) => join(entry.parentPath, entry.name))
    .filter((file) => !/\.(test|stories|test-d)\.tsx?$/.test(file) && !file.includes('__tests__'))
}

function blankOutPreservingLines(text: string) {
  return text.replace(/[^\n]/g, ' ')
}

function stripComments(source: string) {
  return source
    .replace(/\/\*[\s\S]*?\*\//g, blankOutPreservingLines)
    .replace(/\/\/.*$/gm, blankOutPreservingLines)
}

function lineAt(source: string, index: number) {
  return source.slice(0, index).split('\n').length
}

const CONTINUES_LINE = /(?:=>|[=?:(,[{+\-*/|&]|\?\?)\s*$/
const CONTINUES_FROM_LINE = /^\s*(?:[.?:+\-*/|&]|\?\?)/

/** Index just past the expression starting at `start`, tracking brackets but not strings. */
function expressionEnd(source: string, start: number) {
  let depth = 0
  for (let i = start; i < source.length; i++) {
    const char = source[i]
    if (char === '(' || char === '[' || char === '{') {
      depth++
    } else if (char === ')' || char === ']' || char === '}') {
      if (depth === 0) return i
      depth--
    } else if (depth === 0 && (char === ',' || char === ';')) {
      return i
    } else if (depth === 0 && char === '\n') {
      const lineStart = source.lastIndexOf('\n', i - 1) + 1
      const nextLineEnd = source.indexOf('\n', i + 1)
      const nextLine = source.slice(i + 1, nextLineEnd === -1 ? undefined : nextLineEnd)
      if (!CONTINUES_LINE.test(source.slice(lineStart, i)) && !CONTINUES_FROM_LINE.test(nextLine)) {
        return i
      }
    }
  }
  return source.length
}

/** Index of the bracket that closes the one at `open`. */
function closingBracket(source: string, open: number) {
  let depth = 0
  for (let i = open; i < source.length; i++) {
    if ('([{'.includes(source[i])) depth++
    if (')]}'.includes(source[i]) && --depth === 0) return i
  }
  return source.length
}

/** Index just past the body of the function whose parameter list opens at `paramsOpen`. */
function functionEnd(source: string, paramsOpen: number) {
  return closingBracket(source, source.indexOf('{', closingBracket(source, paramsOpen))) + 1
}

/** The first argument of the call whose opening parenthesis is at `open`. */
function firstArgument(source: string, open: number) {
  return source.slice(open + 1, expressionEnd(source, open + 1)).trim()
}

function createChecker(read: (file: string) => string | undefined) {
  function importTarget(file: string, specifier: string) {
    const base = join(dirname(file), specifier)
    return [`${base}.tsx`, `${base}.ts`, join(base, 'index.tsx'), join(base, 'index.ts')].find(
      (candidate) => read(candidate) !== undefined,
    )
  }

  function resolve(file: string, name: string): Resolution {
    const source = read(file)
    if (source === undefined) return 'unresolved'

    const definitions: Definition[] = []
    const fn = new RegExp(`(?:^|[^\\w$.])function\\s+${name}\\s*[<(]`).exec(source)
    if (fn) {
      definitions.push({
        file,
        line: lineAt(source, fn.index + fn[0].indexOf('function')),
        name,
        text: source.slice(fn.index, functionEnd(source, source.indexOf('(', fn.index))),
      })
    }
    const declaration = new RegExp(`(?:const|let|var)\\s+${name}\\s*(?::[^=]+)?=(?![=>])\\s*`, 'g')
    const assignment = new RegExp(`^[ \\t]*${name}\\s*=(?![=>{])\\s*`, 'gm')
    for (const match of [...source.matchAll(declaration), ...source.matchAll(assignment)]) {
      const start = match.index + match[0].length
      definitions.push({
        file,
        line: lineAt(source, match.index + match[0].search(/\S/)),
        name,
        text: source.slice(start, expressionEnd(source, start)).trim(),
      })
    }
    if (definitions.length > 0) return definitions

    if (new RegExp(`\\b(?:type|interface)\\s+${name}\\b`).test(source)) return 'type'
    for (const match of source.matchAll(/import\s*(type\s+)?\{([^}]*)\}\s*from\s*'([^']+)'/g)) {
      for (const specifier of match[2].split(',').map((part) => part.trim())) {
        const [imported, local = imported] = specifier.replace(/^type\s+/, '').split(/\s+as\s+/)
        if (local !== name) continue
        if (match[1] || specifier.startsWith('type ')) return 'type'
        const target = match[3].startsWith('.') ? importTarget(file, match[3]) : undefined
        return target ? resolve(target, imported) : 'unresolved'
      }
    }
    return 'unresolved'
  }

  function handouts(file: string): Handout[] {
    const source = read(file) ?? ''
    const found: Handout[] = []
    const add = (index: number, value: string) =>
      found.push({file, line: lineAt(source, index), value})

    for (const match of source.matchAll(
      new RegExp(`\\brenderDefault(?:\\s*:\\s*|=\\{\\s*)(${IDENTIFIER})\\s*(?=[,}\\n])`, 'g'),
    )) {
      add(match.index, match[1])
    }
    for (const match of source.matchAll(
      /\brenderDefault\??(?:\s*:\s*|=\{\s*)(?=\(|async\b|function\b)/g,
    )) {
      const start = match.index + match[0].length
      add(match.index, source.slice(start, expressionEnd(source, start)).trim())
    }
    const declaresLocal = new RegExp(
      `(?:(?:const|let|var)\\s+renderDefault\\s*(?::[^=]+)?=|function\\s+renderDefault\\b)`,
    ).test(source)
    if (declaresLocal) {
      for (const match of source.matchAll(/[{,]\s*renderDefault\s*(?=[,}])/g)) {
        add(match.index + match[0].indexOf('renderDefault'), 'renderDefault')
      }
    }
    return found.toSorted((a, b) => a.line - b.line)
  }

  function violationsOf(definition: Definition, visited: Set<string>): string[] {
    const key = `${definition.file}#${definition.name}#${definition.line}`
    if (visited.has(key)) return []
    visited.add(key)

    const label = `${relative(SRC_ROOT, definition.file)}:${definition.line} ${definition.name}`
    const violations: string[] = []
    if (/^[A-Z]/.test(definition.name)) {
      violations.push(`${label} is named like a component`)
    }
    if (/^use[A-Z0-9]/.test(definition.name)) {
      violations.push(`${label} is named like a hook`)
    }

    let body = definition.text
    const wrapper = /^use(?:Callback|Memo)\s*(?:<[^(]*>)?\(/.exec(body)
    if (wrapper) {
      body = firstArgument(body, wrapper[0].length - 1)
    }
    if (new RegExp(`^${IDENTIFIER}$`).test(body)) {
      return violations.concat(followName(definition.file, body, visited))
    }

    for (const match of body.matchAll(HOOK_CALL)) {
      violations.push(`${label} calls the hook ${match[1]}()`)
    }
    for (const match of body.matchAll(COMPONENT_CALL)) {
      if (!BUILTIN_CALLS.has(match[1])) {
        violations.push(`${label} calls ${match[1]}() as a function`)
      }
    }
    for (const match of body.matchAll(LOCAL_CALL)) {
      if (KEYWORDS.has(match[1]) || match[1] === definition.name) continue
      const resolution = resolve(definition.file, match[1])
      if (Array.isArray(resolution)) {
        for (const callee of resolution.filter((d) => d.file === definition.file)) {
          violations.push(...violationsOf(callee, visited))
        }
      }
    }
    return violations
  }

  function followName(file: string, name: string, visited: Set<string>): string[] {
    const resolution = resolve(file, name)
    if (resolution === 'type') return []
    if (resolution === 'unresolved') {
      return /^[A-Z]/.test(name)
        ? [`${relative(SRC_ROOT, file)} ${name} is named like a component`]
        : []
    }
    return resolution.flatMap((definition) => violationsOf(definition, visited))
  }

  function violationsIn(handout: Handout): string[] {
    const visited = new Set<string>()
    if (new RegExp(`^${IDENTIFIER}$`).test(handout.value)) {
      return followName(handout.file, handout.value, visited)
    }
    return violationsOf(
      {file: handout.file, line: handout.line, name: 'renderDefault', text: handout.value},
      visited,
    )
  }

  return {handouts, violationsIn}
}

function checkSources(files: Record<string, string>) {
  const checker = createChecker((file) => files[file])
  return Object.keys(files)
    .flatMap((file) => checker.handouts(file))
    .flatMap((handout) => checker.violationsIn(handout))
}

describe('renderDefault hand-out sites', () => {
  const cache = new Map<string, string | undefined>()
  const checker = createChecker((file) => {
    if (!cache.has(file)) {
      cache.set(file, existsSync(file) ? stripComments(readFileSync(file, 'utf8')) : undefined)
    }
    return cache.get(file)
  })
  const handouts = sourceFiles().flatMap((file) => checker.handouts(file))

  it('finds the values handed out as renderDefault', () => {
    expect(
      handouts.map((handout) => `${relative(SRC_ROOT, handout.file)} ${handout.value}`),
    ).toEqual(
      expect.arrayContaining([
        'core/config/components/useMiddlewareComponents.tsx emptyRender',
        'core/config/components/useMiddlewareComponents.tsx renderDefault',
        'core/form/form-components-hooks/useResolveDefaultComponent.tsx renderDefault',
        'core/form/inputs/PortableText/object/Annotation.tsx renderDefault',
        'core/form/inputs/PortableText/object/Plugins.tsx renderDefault',
        'core/form/inputs/PortableText/text/ListItem.tsx renderDefaultListItem',
        'media-library/island-runtime/islandRuntime.tsx islandRenderDefault',
        'presentation/preview/PreviewHeader.tsx renderDefault',
      ]),
    )
  })

  it('hands out renderDefault functions that call no hooks and no components', () => {
    expect(handouts.flatMap((handout) => checker.violationsIn(handout))).toEqual([])
  })
})

describe('the renderDefault check', () => {
  const file = join(SRC_ROOT, 'fixture.tsx')

  it('accepts lowercase functions, hook-free callbacks and aliases', () => {
    expect(
      checkSources({
        [file]: [
          `function renderDefaultThing(props: Props, label: string) {`,
          `  return <Root aria-label={label}>{props.children}</Root>`,
          `}`,
          `export function Owner(props: Props) {`,
          `  const label = useLabel()`,
          `  const renderDefault = useCallback(`,
          `    (defaultProps: Props) => renderDefaultThing(defaultProps, label),`,
          `    [label],`,
          `  )`,
          `  let next = (p: Props) => <Default {...p} />`,
          `  const renderNext = next`,
          `  next = (p) => <Middleware {...p} renderDefault={renderNext} />`,
          `  return <Custom {...props} renderDefault={renderDefault} other={{renderDefault: (p) => <Default {...p} />}} />`,
          `}`,
        ].join('\n'),
      }),
    ).toEqual([])
  })

  it('rejects a component-named function, which the React Compiler gives a hook', () => {
    expect(
      checkSources({
        [file]: [
          `const DefaultComponent = (props: Props) => <>{props.children}</>`,
          `export function Owner(props: Props) {`,
          `  return <Custom {...props} renderDefault={DefaultComponent} />`,
          `}`,
        ].join('\n'),
      }),
    ).toEqual(['fixture.tsx:1 DefaultComponent is named like a component'])
  })

  it('rejects hooks, also in a same-file function the default calls, and components called as functions', () => {
    expect(
      checkSources({
        [file]: [
          `function renderDefaultThing({children}: Props, label: string) {`,
          `  const {t} = useTranslation()`,
          `  return <Root aria-label={t(label)}>{children}</Root>`,
          `}`,
          `export function Owner(props: Props) {`,
          `  const renderDefault = useCallback((p: Props) => renderDefaultThing(p, 'label'), [])`,
          `  const componentProps = {...props, renderDefault}`,
          `  return <Custom {...componentProps} renderOther={DefaultOther} />`,
          `}`,
          `const handedOut = {renderDefault: (p: Props) => DefaultOther(p)}`,
        ].join('\n'),
      }),
    ).toEqual([
      'fixture.tsx:1 renderDefaultThing calls the hook useTranslation()',
      'fixture.tsx:10 renderDefault calls DefaultOther() as a function',
    ])
  })
})
