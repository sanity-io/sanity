import {readdirSync, readFileSync} from 'node:fs'
import {dirname, join, relative, resolve} from 'node:path'

import {transformSync} from 'oxc-transform-react'
import {type ReactNode, useId, useState} from 'react'
import {parseSync} from 'vite'

type AstNode = {
  type: string
  [key: string]: unknown
}

function isAstNode(value: unknown): value is AstNode {
  return (
    typeof value === 'object' &&
    value !== null &&
    'type' in value &&
    typeof (value as {type?: unknown}).type === 'string'
  )
}

const RENDER_CALLBACK_PROP_RE =
  /^(?:destinationR|r)ender(?:Default|Field|Input|Item|Preview|Block|InlineBlock|Annotation)$/
const HOOK_CALL_RE = /^use[A-Z0-9]/
const MEMO_CACHE_CALL_RE = /\b_?c\)?\(\d+\)/

/**
 * Verifies that a fixture component was transformed by React Compiler into memo-cached code
 * containing `useMemoCache` (`c(N)` / `_c(N)`) and cache slot reads (`$[`), so tests cannot
 * silently pass if compilation bails out or is disabled.
 */
export function assertReactCompilerMemoized(
  component: (...args: never[]) => unknown,
  expectedCallSnippet?: string,
): void {
  const source = Function.prototype.toString.call(component)
  if (!MEMO_CACHE_CALL_RE.test(source) || !source.includes('$[')) {
    throw new Error(
      `Expected ${component.name || 'component'} to be compiled by React Compiler (c(N) / $[ missing):\n${source}`,
    )
  }
  if (expectedCallSnippet && !source.includes(expectedCallSnippet)) {
    throw new Error(
      `Expected compiled ${component.name || 'component'} to contain "${expectedCallSnippet}":\n${source}`,
    )
  }
}

/**
 * Small React Compiler-compiled hook with a distinctive memo cache size (7 slots).
 * Calling this hook *after* `props.renderDefault(props)` / `render(renderProps)` exposes even
 * hook-free PascalCase components that only invoke React Compiler's own `useMemoCache` (`_c(N)`):
 * when the render callback is skipped on re-render, this hook lands on the skipped callback's
 * `memoCache.data[index]` slot and triggers React's `useMemoCache` size-mismatch error.
 */
function useTrailingCompiledHook(a: number, b: number, c: number) {
  const id = useId()
  return {id, a, b, c, sum: a + b + c}
}

/**
 * Custom component fixture compiled by React Compiler.
 *
 * Clicking the rerender button updates local state while `props` stays referentially unchanged,
 * causing React Compiler to skip `props.renderDefault(props)` and return its memoized slot `$[k]`.
 * If `renderDefault` executes any React hook (explicit hooks or compiler-injected `_c()`),
 * React either throws a Rules of Hooks violation or logs a `useMemoCache` size mismatch error.
 */
export function CompiledRenderDefaultWrapper<
  P extends {renderDefault: (props: P) => React.JSX.Element},
>(props: P): React.JSX.Element {
  const [rerenderCount, setRerenderCount] = useState(0)
  const defaultElement = props.renderDefault(props)
  const trailing = useTrailingCompiledHook(rerenderCount, rerenderCount + 1, rerenderCount + 2)

  return (
    <div
      data-rerender-count={rerenderCount}
      data-testid="compiler-wrapper"
      data-trailing-sum={trailing.sum}
    >
      <button
        data-testid="compiler-rerender"
        onClick={() => setRerenderCount((c) => c + 1)}
        type="button"
      >
        rerender:{rerenderCount}
      </button>
      {defaultElement}
    </div>
  )
}

/**
 * Custom component fixture compiled by React Compiler that conditionally invokes
 * `props.renderDefault(props)`. Toggling visibility exercises mounting and unmounting the
 * default render output without changing the wrapper's own hook sequence.
 */
export function CompiledConditionalRenderDefaultWrapper<
  P extends {renderDefault: (props: P) => React.JSX.Element},
>(props: P): React.JSX.Element {
  const [visible, setVisible] = useState(true)
  const defaultElement = visible ? props.renderDefault(props) : null
  const trailing = useTrailingCompiledHook(visible ? 1 : 0, 2, 3)

  return (
    <div
      data-testid="compiler-conditional-wrapper"
      data-trailing-sum={trailing.sum}
      data-visible={String(visible)}
    >
      <button data-testid="compiler-toggle" onClick={() => setVisible((v) => !v)} type="button">
        toggle:{String(visible)}
      </button>
      {defaultElement}
    </div>
  )
}

/**
 * Compiled fixture that invokes an arbitrary render callback (`renderField`, `renderInput`,
 * `renderItem`, `renderPreview`, `renderBlock`, `renderInlineBlock`, `renderAnnotation`, etc.)
 * alongside local state. Re-rendering via the button skips `render(renderProps)` via React
 * Compiler's memo cache.
 */
export function CompiledRenderCallbackHost<P>(props: {
  render: (renderProps: P) => ReactNode
  renderProps: P
}): React.JSX.Element {
  const {render, renderProps} = props
  const [rerenderCount, setRerenderCount] = useState(0)
  const rendered = render(renderProps)
  const trailing = useTrailingCompiledHook(rerenderCount, rerenderCount + 1, rerenderCount + 2)

  return (
    <div
      data-rerender-count={rerenderCount}
      data-testid="compiler-callback-host"
      data-trailing-sum={trailing.sum}
    >
      <button
        data-testid="compiler-rerender"
        onClick={() => setRerenderCount((c) => c + 1)}
        type="button"
      >
        rerender:{rerenderCount}
      </button>
      {rendered}
    </div>
  )
}

export interface RenderCallbackViolation {
  file: string
  propName: string
  fnName: string
  hooks: string[]
}

function walkAst(node: unknown, visit: (node: AstNode) => void): void {
  if (!node || typeof node !== 'object') return
  if (Array.isArray(node)) {
    for (const item of node) {
      walkAst(item, visit)
    }
    return
  }
  const astNode = node as AstNode
  if (typeof astNode.type === 'string') {
    visit(astNode)
  }
  for (const key of Object.keys(astNode)) {
    if (key === 'type' || key === 'start' || key === 'end') continue
    walkAst(astNode[key], visit)
  }
}

function isFunctionNode(node: AstNode | null | undefined): boolean {
  return (
    node?.type === 'FunctionDeclaration' ||
    node?.type === 'FunctionExpression' ||
    node?.type === 'ArrowFunctionExpression'
  )
}

function collectDirectHookCalls(fnNode: AstNode): string[] {
  const hooks = new Set<string>()
  const body = fnNode.body
  if (!body) return []

  function scan(node: unknown): void {
    if (!node || typeof node !== 'object') return
    if (Array.isArray(node)) {
      for (const item of node) scan(item)
      return
    }
    const astNode = node as AstNode
    if (isFunctionNode(astNode)) return

    if (astNode.type === 'CallExpression') {
      const callee = astNode.callee as AstNode | undefined
      if (callee?.type === 'Identifier' && typeof callee.name === 'string') {
        if (callee.name === '_c' || HOOK_CALL_RE.test(callee.name)) {
          hooks.add(callee.name)
        }
      } else if (
        callee?.type === 'MemberExpression' &&
        !callee.computed &&
        (callee.property as AstNode | undefined)?.type === 'Identifier'
      ) {
        const propName = (callee.property as AstNode).name as string
        if (HOOK_CALL_RE.test(propName)) {
          hooks.add(propName)
        }
      }
    }

    for (const key of Object.keys(astNode)) {
      if (key === 'type' || key === 'start' || key === 'end') continue
      scan(astNode[key])
    }
  }

  scan(body)
  return [...hooks].toSorted()
}

function extractCandidateIdentifiers(expr: AstNode | null | undefined): string[] {
  if (!expr) return []
  switch (expr.type) {
    case 'Identifier':
      return typeof expr.name === 'string' ? [expr.name] : []
    case 'LogicalExpression':
      return [
        ...extractCandidateIdentifiers(expr.left as AstNode),
        ...extractCandidateIdentifiers(expr.right as AstNode),
      ]
    case 'ConditionalExpression':
      return [
        ...extractCandidateIdentifiers(expr.consequent as AstNode),
        ...extractCandidateIdentifiers(expr.alternate as AstNode),
      ]
    case 'ParenthesizedExpression':
    case 'TSAsExpression':
    case 'TSSatisfiesExpression':
    case 'TSNonNullExpression':
      return extractCandidateIdentifiers(expr.expression as AstNode)
    default:
      return []
  }
}

function getPropertyKeyName(key: AstNode | null | undefined, computed?: boolean): string | null {
  if (!key || computed) return null
  if (key.type === 'Identifier' && typeof key.name === 'string') return key.name
  if (key.type === 'Literal' && typeof key.value === 'string') return key.value
  return null
}

function unwrapReactWrapper(expr: AstNode | null | undefined): AstNode | null {
  if (!expr) return null
  if (isFunctionNode(expr)) return expr
  if (expr.type === 'CallExpression') {
    const callee = expr.callee as AstNode | undefined
    const calleeName =
      callee?.type === 'Identifier'
        ? (callee.name as string)
        : callee?.type === 'MemberExpression' &&
            !callee.computed &&
            (callee.property as AstNode | undefined)?.type === 'Identifier'
          ? ((callee.property as AstNode).name as string)
          : null
    if (calleeName === 'memo' || calleeName === 'forwardRef') {
      const firstArg = (expr.arguments as AstNode[] | undefined)?.[0]
      return unwrapReactWrapper(firstArg)
    }
  }
  return null
}

function resolveRelativeSourceFile(fromFile: string, specifier: string): string | null {
  if (!specifier.startsWith('.')) return null
  const base = resolve(dirname(fromFile), specifier)
  const candidates = [
    base,
    `${base}.tsx`,
    `${base}.ts`,
    join(base, 'index.tsx'),
    join(base, 'index.ts'),
  ]
  for (const candidate of candidates) {
    try {
      readFileSync(candidate)
      return candidate
    } catch {
      // Try next candidate
    }
  }
  return null
}

interface CompiledModuleInfo {
  ast: AstNode
  hookFunctions: Map<string, string[]>
  exportedHookFunctions: Map<string, string[]>
  imports: Map<string, {source: string; imported: string}>
  localAliases: Map<string, Set<string>>
}

function compileAndAnalyze(
  filePath: string,
  cache: Map<string, CompiledModuleInfo>,
): CompiledModuleInfo {
  const existing = cache.get(filePath)
  if (existing) return existing

  const raw = readFileSync(filePath, 'utf8')
  const {code} = transformSync(filePath, raw, {
    jsx: {runtime: 'automatic'},
    reactCompiler: {target: '19'},
  })
  const parsed: unknown = parseSync(filePath, code).program
  const ast: AstNode = isAstNode(parsed) ? parsed : {type: 'Program', body: []}

  const hookFunctions = new Map<string, string[]>()
  const exportedHookFunctions = new Map<string, string[]>()
  const imports = new Map<string, {source: string; imported: string}>()
  const localAliases = new Map<string, Set<string>>()

  const body = (ast.body as AstNode[]) ?? []
  for (const stmt of body) {
    if (stmt.type === 'ImportDeclaration') {
      const sourceNode = stmt.source as AstNode | undefined
      const source = typeof sourceNode?.value === 'string' ? sourceNode.value : null
      if (!source) continue
      for (const spec of (stmt.specifiers as AstNode[]) ?? []) {
        const localName = (spec.local as AstNode | undefined)?.name as string | undefined
        if (!localName) continue
        if (spec.type === 'ImportSpecifier') {
          const importedName = (spec.imported as AstNode | undefined)?.name as string | undefined
          if (importedName) imports.set(localName, {source, imported: importedName})
        } else if (spec.type === 'ImportDefaultSpecifier') {
          imports.set(localName, {source, imported: 'default'})
        }
      }
      continue
    }

    const decl =
      stmt.type === 'ExportNamedDeclaration' || stmt.type === 'ExportDefaultDeclaration'
        ? (stmt.declaration as AstNode | null)
        : stmt
    const isExported =
      stmt.type === 'ExportNamedDeclaration' || stmt.type === 'ExportDefaultDeclaration'

    if (!decl) continue

    if (decl.type === 'FunctionDeclaration') {
      const name = (decl.id as AstNode | undefined)?.name as string | undefined
      const hooks = collectDirectHookCalls(decl)
      if (hooks.length > 0) {
        if (name) hookFunctions.set(name, hooks)
        if (isExported) {
          const exportName = stmt.type === 'ExportDefaultDeclaration' ? 'default' : name
          if (exportName) exportedHookFunctions.set(exportName, hooks)
        }
      }
    } else if (decl.type === 'VariableDeclaration') {
      for (const d of (decl.declarations as AstNode[]) ?? []) {
        const id = d.id as AstNode | undefined
        if (id?.type !== 'Identifier' || typeof id.name !== 'string') continue
        const fnNode = unwrapReactWrapper(d.init as AstNode | undefined)
        if (!fnNode) continue
        const hooks = collectDirectHookCalls(fnNode)
        if (hooks.length > 0) {
          hookFunctions.set(id.name, hooks)
          if (isExported) exportedHookFunctions.set(id.name, hooks)
        }
      }
    }
  }

  // Track compiler-hoisted temporaries (e.g. `const t1 = props.renderAnnotation || NullRender`)
  walkAst(ast, (node) => {
    if (node.type === 'VariableDeclarator') {
      const id = node.id as AstNode | undefined
      if (id?.type !== 'Identifier' || typeof id.name !== 'string') return
      const candidates = extractCandidateIdentifiers(node.init as AstNode | undefined)
      if (candidates.length === 0) return
      let set = localAliases.get(id.name)
      if (!set) {
        set = new Set<string>()
        localAliases.set(id.name, set)
      }
      for (const c of candidates) {
        if (c !== id.name) set.add(c)
      }
    } else if (node.type === 'AssignmentExpression' && node.operator === '=') {
      const left = node.left as AstNode | undefined
      if (left?.type !== 'Identifier' || typeof left.name !== 'string') return
      const candidates = extractCandidateIdentifiers(node.right as AstNode | undefined)
      if (candidates.length === 0) return
      let set = localAliases.get(left.name)
      if (!set) {
        set = new Set<string>()
        localAliases.set(left.name, set)
      }
      for (const c of candidates) {
        if (c !== left.name) set.add(c)
      }
    }
  })

  const info: CompiledModuleInfo = {
    ast,
    hookFunctions,
    exportedHookFunctions,
    imports,
    localAliases,
  }
  cache.set(filePath, info)
  return info
}

/**
 * Compiles every non-test `.ts`/`.tsx` file under `srcRoot` with `oxc-transform-react`
 * (`reactCompiler: {target: '19'}`), parses the compiled output into an AST, and reports any
 * assignment to a `renderDefault` or `renderField`/`renderInput`/`renderItem`/`renderPreview`/
 * `renderBlock`/`renderInlineBlock`/`renderAnnotation` callback whose value is a function that
 * calls React hooks (including compiler-injected `_c()` `useMemoCache`).
 */
export function auditStudioRenderCallbacks(srcRoot: string): RenderCallbackViolation[] {
  const files = readdirSync(srcRoot, {recursive: true, withFileTypes: true})
    .filter((entry) => entry.isFile() && /\.tsx?$/.test(entry.name))
    .map((entry) => join(entry.parentPath, entry.name))
    .filter(
      (file) =>
        !/\.(test|stories|test-d)\.tsx?$/.test(file) &&
        !file.includes('__tests__') &&
        !file.includes('__mocks__'),
    )

  const cache = new Map<string, CompiledModuleInfo>()
  const seenKeys = new Set<string>()
  const violations: RenderCallbackViolation[] = []

  const addViolation = (v: RenderCallbackViolation) => {
    const key = `${v.file}:${v.propName}:${v.fnName}`
    if (seenKeys.has(key)) return
    seenKeys.add(key)
    violations.push(v)
  }

  for (const file of files) {
    const raw = readFileSync(file, 'utf8')
    if (
      !/(?:destinationR|r)ender(?:Default|Field|Input|Item|Preview|Block|InlineBlock|Annotation)/.test(
        raw,
      )
    ) {
      continue
    }

    const info = compileAndAnalyze(file, cache)

    const resolveHooks = (
      identName: string,
      visited = new Set<string>(),
    ): Array<{fnName: string; hooks: string[]}> => {
      if (visited.has(identName)) return []
      visited.add(identName)

      const local = info.hookFunctions.get(identName)
      if (local) return [{fnName: identName, hooks: local}]

      const imp = info.imports.get(identName)
      if (imp) {
        const resolvedFile = resolveRelativeSourceFile(file, imp.source)
        if (resolvedFile) {
          const targetInfo = compileAndAnalyze(resolvedFile, cache)
          const exported = targetInfo.exportedHookFunctions.get(imp.imported)
          if (exported) return [{fnName: identName, hooks: exported}]
        }
      }

      const aliases = info.localAliases.get(identName)
      if (!aliases) return []
      const results: Array<{fnName: string; hooks: string[]}> = []
      for (const target of aliases) {
        results.push(...resolveHooks(target, visited))
      }
      return results
    }

    const checkValue = (propName: string, valueNode: AstNode | null | undefined) => {
      if (!valueNode) return
      if (isFunctionNode(valueNode)) {
        const hooks = collectDirectHookCalls(valueNode)
        if (hooks.length > 0) {
          addViolation({
            file: relative(srcRoot, file),
            propName,
            fnName: '<inline>',
            hooks,
          })
        }
        return
      }
      for (const ident of extractCandidateIdentifiers(valueNode)) {
        for (const match of resolveHooks(ident)) {
          addViolation({
            file: relative(srcRoot, file),
            propName,
            fnName: match.fnName,
            hooks: match.hooks,
          })
        }
      }
    }

    walkAst(info.ast, (node) => {
      if (node.type === 'Property') {
        const propName = getPropertyKeyName(node.key as AstNode, Boolean(node.computed))
        if (!propName || !RENDER_CALLBACK_PROP_RE.test(propName)) return
        checkValue(propName, node.value as AstNode)
      } else if (node.type === 'AssignmentPattern') {
        const left = node.left as AstNode | undefined
        const propName =
          left?.type === 'Identifier' && typeof left.name === 'string' ? left.name : null
        if (!propName || !RENDER_CALLBACK_PROP_RE.test(propName)) return
        checkValue(propName, node.right as AstNode)
      }
    })
  }

  return violations.toSorted((a, b) =>
    `${a.file}:${a.propName}:${a.fnName}`.localeCompare(`${b.file}:${b.propName}:${b.fnName}`),
  )
}
