import {type ArrowFunctionExpression, type Function as OxcFunction, type Node} from 'oxc-parser'

import {getChildNodes, getMemberName, isFunctionNode} from './astNodes'
import {findCurrentUserMention} from './currentUserMention'
import {getThisContexts, type ReadImportedModule, ValueResolver} from './resolveValue'
import {
  analyzeModuleScope,
  extractPatternBindingNodes,
  getExportName,
  getStaticStringKey,
  type LexicalScope,
  type ModuleScopeAnalysis,
  resolveBinding,
  type ScopeBinding,
  unwrapExpression,
} from './scope'

export type ContextIssueKind = 'currentUser-read' | 'context-escape'

export interface ContextCurrentUserIssue {
  kind: ContextIssueKind
  node: Node
  bindingName: string
  /** Completes a phrase like "Validation callback 'x' ..." or "Hidden callback 'x' cannot run ... because it ...". */
  reason: string
}

/**
 * Tracks whether an expression or binding holds the validation/hidden `context` object itself
 * (`direct`) or a container (object, array, rest-args, `arguments`) holding it (`container`).
 */
type ContextTaint =
  | {
      kind: 'direct'
      /** Set for `{...context, nested: context}`: the other properties that hold context. */
      keys?: Map<string, ContextTaint> | null
    }
  | {
      kind: 'container'
      /** Known keys/indices holding context; `null` means an unknown slot holds context. */
      keys: Map<string, ContextTaint> | null
    }

interface ResolvedFunction {
  analysis: ModuleScopeAnalysis
  fn: ArrowFunctionExpression | OxcFunction
  /** Human-readable origin when resolved across an import (e.g. `'check' in './auth'`). */
  originLabel?: string
}

interface AnalyzerOptions {
  readImportedModule?: ReadImportedModule
  contextLabel: 'validation context' | 'hidden context'
}

const DIRECT_TAINT: ContextTaint = {kind: 'direct'}
const UNKNOWN_CONTAINER_TAINT: ContextTaint = {kind: 'container', keys: null}

const OPAQUE_OBJECT_METHODS = new Set([
  'entries',
  'getOwnPropertyDescriptors',
  'getOwnPropertyNames',
  'keys',
  'values',
])

const ARRAY_ITERATION_METHODS = new Set([
  'every',
  'filter',
  'find',
  'findIndex',
  'findLast',
  'findLastIndex',
  'flatMap',
  'forEach',
  'map',
  'reduce',
  'reduceRight',
  'some',
])

/** Array methods that return one of the items. */
const ARRAY_ITEM_METHODS = new Set(['at', 'find', 'findLast', 'pop', 'shift'])

/** Array methods that return a new or the same list of the items. */
const ARRAY_COPY_METHODS = new Set([
  'concat',
  'entries',
  'filter',
  'flat',
  'reverse',
  'slice',
  'sort',
  'splice',
  'toReversed',
  'toSorted',
  'toSpliced',
  'values',
  'with',
])

const SAFE_GLOBAL_CALLS = new Set(['Boolean'])

function getStaticMemberKey(node: Extract<Node, {type: 'MemberExpression'}>): string | null {
  const named = getMemberName(node)
  if (named !== null) return named
  if (node.computed) {
    const prop = unwrapExpression(node.property)
    if (prop.type === 'Literal' && typeof prop.value === 'number') {
      return String(prop.value)
    }
  }
  return null
}

function getPatternPropertyKey(prop: Extract<Node, {type: 'Property'}>): string | null {
  if (!prop.computed && prop.key.type === 'Identifier') {
    return prop.key.name
  }
  const strKey = getStaticStringKey(prop.key)
  if (strKey !== null) return strKey
  const keyNode = unwrapExpression(prop.key)
  if (keyNode.type === 'Literal' && typeof keyNode.value === 'number') {
    return String(keyNode.value)
  }
  return null
}

export function getStaticStringFromExpr(
  expr: Node,
  analysis: ModuleScopeAnalysis,
  scope: LexicalScope,
): string | null {
  const direct = getStaticStringKey(expr)
  if (direct !== null) return direct
  const unwrapped = unwrapExpression(expr)
  if (unwrapped.type === 'Identifier') {
    const binding = resolveBinding(scope, unwrapped.name)
    if (
      binding &&
      !binding.mutated &&
      binding.declNode.type === 'VariableDeclarator' &&
      binding.declNode.init
    ) {
      return getStaticStringKey(binding.declNode.init)
    }
  }
  return null
}

function mergeTaint(a: ContextTaint | null, b: ContextTaint | null): ContextTaint | null {
  if (!a) return b
  if (!b) return a
  const keys = mergeTaintKeys(a.keys, b.keys)
  if (a.kind === 'direct' || b.kind === 'direct') {
    return keys === undefined ? DIRECT_TAINT : {kind: 'direct', keys}
  }
  return {kind: 'container', keys: keys ?? null}
}

function mergeTaintKeys(a: ContextTaint['keys'], b: ContextTaint['keys']): ContextTaint['keys'] {
  if (a === undefined) return b
  if (b === undefined) return a
  if (a === null || b === null) return null
  const merged = new Map<string, ContextTaint>(a)
  for (const [key, taint] of b) merged.set(key, mergeTaint(merged.get(key) ?? null, taint)!)
  return merged
}

function taintEquals(a: ContextTaint | undefined, b: ContextTaint | undefined): boolean {
  if (a === b) return true
  if (!a || !b) return false
  return taintSignature(a) === taintSignature(b)
}

function taintSignature(taint: ContextTaint): string {
  const kind = taint.kind === 'direct' ? 'D' : 'C'
  if (taint.keys === undefined) return kind
  if (taint.keys === null) return `${kind}(*)`
  const entries = [...taint.keys.entries()]
    .toSorted(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0))
    .map(([k, v]) => `${k}:${taintSignature(v)}`)
  return `${kind}(${entries.join(',')})`
}

function unionContainerValues(taint: Extract<ContextTaint, {kind: 'container'}>): ContextTaint {
  if (taint.keys === null) return DIRECT_TAINT
  let acc: ContextTaint | null = null
  for (const value of taint.keys.values()) {
    acc = mergeTaint(acc, value)
  }
  return acc ?? DIRECT_TAINT
}

/**
 * Forgets which properties hold context below a few levels, so that wrapping a context in itself
 * (`box = {...box, inner: box}`, or a recursive call that does so) stops producing new taints.
 */
function limitTaintDepth(taint: ContextTaint | null, depth = 4): ContextTaint | null {
  if (!taint?.keys) return taint
  if (depth === 0) return {kind: 'direct', keys: null}
  const keys = new Map<string, ContextTaint>()
  for (const [key, value] of taint.keys) keys.set(key, limitTaintDepth(value, depth - 1)!)
  return {kind: taint.kind, keys}
}

/** What property `key` of a copy of the context holds, such as `{...context, nested: context}`. */
function getNestedTaint(
  taint: Extract<ContextTaint, {kind: 'direct'}>,
  key: string,
): ContextTaint | null {
  return taint.keys === null ? taint : (taint.keys?.get(key) ?? null)
}

function isScopeInsideNode(scope: LexicalScope, root: Node): boolean {
  let curr: LexicalScope | null = scope
  while (curr) {
    if (
      curr.node === root ||
      (curr.parent !== null && curr.node.start >= root.start && curr.node.end <= root.end)
    ) {
      return true
    }
    curr = curr.parent
  }
  return false
}

function collectReturnedExpressions(fn: ResolvedFunction['fn']): Node[] {
  if (fn.type === 'ArrowFunctionExpression' && fn.expression) {
    return [fn.body]
  }
  const body = fn.body
  if (!body || body.type !== 'BlockStatement') return []
  const returned: Node[] = []
  function walk(node: Node): void {
    if (isFunctionNode(node) && node !== fn) return
    if (node.type === 'ReturnStatement' && node.argument) {
      returned.push(node.argument)
      return
    }
    getChildNodes(node).forEach(walk)
  }
  walk(body)
  return returned
}

function getAnalysisCached(
  file: string,
  content: string,
  cache: Map<string, ModuleScopeAnalysis>,
): ModuleScopeAnalysis {
  let existing = cache.get(file)
  if (!existing) {
    existing = analyzeModuleScope(file, content)
    cache.set(file, existing)
  }
  return existing
}

/**
 * Resolves a callee or callback expression to all concrete source functions it can evaluate to
 * (local declarations, local variables, enclosing factory locals, object methods, returned factory
 * functions, and imported local source modules following re-exports). Returns `null` when the
 * target cannot be fully determined statically (e.g. an external package, CommonJS export,
 * parameter function, or dynamic lookup).
 */
function resolveTargetFunctions(
  expr: Node,
  analysis: ModuleScopeAnalysis,
  scope: LexicalScope,
  readImportedModule: ReadImportedModule | undefined,
  analysisCache: Map<string, ModuleScopeAnalysis>,
  seenExprs = new Set<string>(),
): ResolvedFunction[] | null {
  const target = unwrapExpression(expr)
  const key = `${analysis.filePath}:${target.start}:${target.end}`
  if (seenExprs.has(key)) return []
  seenExprs.add(key)

  if (isFunctionNode(target)) {
    return [{analysis, fn: target}]
  }

  if (target.type === 'ConditionalExpression') {
    const left = resolveTargetFunctions(
      target.consequent,
      analysis,
      scope,
      readImportedModule,
      analysisCache,
      seenExprs,
    )
    const right = resolveTargetFunctions(
      target.alternate,
      analysis,
      scope,
      readImportedModule,
      analysisCache,
      seenExprs,
    )
    if (left === null || right === null) return null
    return [...left, ...right]
  }

  if (target.type === 'Identifier') {
    const binding = resolveBinding(scope, target.name)
    if (!binding) return null

    if (binding.kind === 'import') {
      const imp = analysis.importByLocalName.get(target.name)
      if (!imp || !readImportedModule) return null
      return resolveImportedFunctions(
        analysis.filePath,
        imp.importInfo.source,
        imp.specifier.importedName,
        readImportedModule,
        analysisCache,
        seenExprs,
      )
    }

    if (binding.mutated) return null
    if (binding.declNode.type === 'FunctionDeclaration') {
      return [{analysis, fn: binding.declNode}]
    }
    if (
      binding.declNode.type === 'VariableDeclarator' &&
      binding.declNode.id.type === 'Identifier' &&
      binding.declNode.init
    ) {
      return resolveTargetFunctions(
        binding.declNode.init,
        analysis,
        binding.scope,
        readImportedModule,
        analysisCache,
        seenExprs,
      )
    }
    return null
  }

  if (target.type === 'MemberExpression') {
    const propName = getStaticMemberKey(target)
    if (propName === null) return null
    if (propName === 'bind') {
      return resolveTargetFunctions(
        target.object,
        analysis,
        scope,
        readImportedModule,
        analysisCache,
        seenExprs,
      )
    }
    const obj = unwrapExpression(target.object)
    if (obj.type === 'Identifier') {
      const binding = resolveBinding(scope, obj.name)
      if (!binding) return null
      if (binding.kind === 'import') {
        const imp = analysis.importByLocalName.get(obj.name)
        if (!imp || !readImportedModule) return null
        if (imp.specifier.importedName === '*') {
          return resolveImportedFunctions(
            analysis.filePath,
            imp.importInfo.source,
            propName,
            readImportedModule,
            analysisCache,
            seenExprs,
          )
        }
        // Property on an imported object literal (e.g. `import {helpers} from './h'; helpers.check(ctx)`)
        return resolveImportedObjectMember(
          analysis.filePath,
          imp.importInfo.source,
          imp.specifier.importedName,
          propName,
          readImportedModule,
          analysisCache,
          seenExprs,
        )
      }
      if (
        !binding.mutated &&
        binding.declNode.type === 'VariableDeclarator' &&
        binding.declNode.id.type === 'Identifier' &&
        binding.declNode.init
      ) {
        const initObj = unwrapExpression(binding.declNode.init)
        if (initObj.type === 'ObjectExpression') {
          const prop = initObj.properties.find(
            (p) => p.type === 'Property' && getPatternPropertyKey(p) === propName,
          )
          if (prop?.type === 'Property') {
            return resolveTargetFunctions(
              prop.value,
              analysis,
              binding.scope,
              readImportedModule,
              analysisCache,
              seenExprs,
            )
          }
        }
      }
    }
    if (obj.type === 'ObjectExpression') {
      const prop = obj.properties.find(
        (p) => p.type === 'Property' && getPatternPropertyKey(p) === propName,
      )
      if (prop?.type === 'Property') {
        return resolveTargetFunctions(
          prop.value,
          analysis,
          scope,
          readImportedModule,
          analysisCache,
          seenExprs,
        )
      }
    }
    return null
  }

  if (target.type === 'CallExpression') {
    const callee = unwrapExpression(target.callee)
    if (callee.type === 'MemberExpression' && getStaticMemberKey(callee) === 'bind') {
      return resolveTargetFunctions(
        callee.object,
        analysis,
        scope,
        readImportedModule,
        analysisCache,
        seenExprs,
      )
    }
    const factories = resolveTargetFunctions(
      callee,
      analysis,
      scope,
      readImportedModule,
      analysisCache,
      seenExprs,
    )
    if (!factories || factories.length === 0) return null
    const returnedFns: ResolvedFunction[] = []
    for (const factory of factories) {
      const returns = collectReturnedExpressions(factory.fn)
      if (returns.length === 0) return null
      for (const retExpr of returns) {
        const retScope =
          factory.analysis.nodeToScope.get(retExpr) ??
          factory.analysis.nodeToScope.get(factory.fn) ??
          factory.analysis.moduleScope
        const resolved = resolveTargetFunctions(
          retExpr,
          factory.analysis,
          retScope,
          readImportedModule,
          analysisCache,
          seenExprs,
        )
        if (!resolved || resolved.length === 0) return null
        returnedFns.push(
          ...resolved.map((item) => ({
            ...item,
            originLabel: item.originLabel ?? factory.originLabel,
          })),
        )
      }
    }
    return returnedFns
  }

  return null
}

function resolveImportedObjectMember(
  fromFile: string,
  specifier: string,
  exportedName: string,
  memberName: string,
  readImportedModule: ReadImportedModule,
  analysisCache: Map<string, ModuleScopeAnalysis>,
  seenExprs: Set<string>,
): ResolvedFunction[] | null {
  const target = readImportedModule(fromFile, specifier)
  if (!target) return null
  const targetAnalysis = getAnalysisCached(target.file, target.content, analysisCache)
  for (const decl of targetAnalysis.declarations) {
    if (!decl.exportNames.includes(exportedName)) continue
    if (decl.innerNode.type === 'VariableDeclarator' && decl.innerNode.init) {
      const initObj = unwrapExpression(decl.innerNode.init)
      if (initObj.type === 'ObjectExpression') {
        const prop = initObj.properties.find(
          (p) => p.type === 'Property' && getPatternPropertyKey(p) === memberName,
        )
        if (prop?.type === 'Property') {
          const resolved = resolveTargetFunctions(
            prop.value,
            targetAnalysis,
            targetAnalysis.moduleScope,
            readImportedModule,
            analysisCache,
            seenExprs,
          )
          return resolved
            ? resolved.map((r) => ({
                ...r,
                originLabel: r.originLabel ?? `'${exportedName}.${memberName}' in '${specifier}'`,
              }))
            : null
        }
      }
    }
  }
  if (exportedName === 'default') {
    for (const stmt of targetAnalysis.program.body) {
      if (stmt.type !== 'ExportDefaultDeclaration') continue
      const initObj = unwrapExpression(stmt.declaration)
      if (initObj.type !== 'ObjectExpression') continue
      const prop = initObj.properties.find(
        (p) => p.type === 'Property' && getPatternPropertyKey(p) === memberName,
      )
      if (prop?.type === 'Property') {
        const resolved = resolveTargetFunctions(
          prop.value,
          targetAnalysis,
          targetAnalysis.moduleScope,
          readImportedModule,
          analysisCache,
          seenExprs,
        )
        return resolved
          ? resolved.map((r) => ({
              ...r,
              originLabel: r.originLabel ?? `'default.${memberName}' in '${specifier}'`,
            }))
          : null
      }
    }
  }
  return null
}

function resolveImportedFunctions(
  fromFile: string,
  specifier: string,
  importedName: string,
  readImportedModule: ReadImportedModule,
  analysisCache: Map<string, ModuleScopeAnalysis>,
  seenExprs: Set<string>,
  visitedExports = new Set<string>(),
): ResolvedFunction[] | null {
  const target = readImportedModule(fromFile, specifier)
  if (!target) return null
  const visitKey = `${target.file}#${importedName}`
  if (visitedExports.has(visitKey)) return []
  visitedExports.add(visitKey)

  const targetAnalysis = getAnalysisCached(target.file, target.content, analysisCache)
  const label = `'${importedName}' in '${specifier}'`

  const attachLabel = (fns: ResolvedFunction[] | null): ResolvedFunction[] | null =>
    fns ? fns.map((f) => ({...f, originLabel: f.originLabel ?? label})) : null

  for (const decl of targetAnalysis.declarations) {
    if (!decl.exportNames.includes(importedName)) continue
    if (decl.innerNode.type === 'FunctionDeclaration') {
      return [{analysis: targetAnalysis, fn: decl.innerNode, originLabel: label}]
    }
    if (decl.innerNode.type === 'VariableDeclarator' && decl.innerNode.init) {
      return attachLabel(
        resolveTargetFunctions(
          decl.innerNode.init,
          targetAnalysis,
          targetAnalysis.moduleScope,
          readImportedModule,
          analysisCache,
          seenExprs,
        ),
      )
    }
    return null
  }

  for (const stmt of targetAnalysis.program.body) {
    if (stmt.type === 'ExportDefaultDeclaration' && importedName === 'default') {
      return attachLabel(
        resolveTargetFunctions(
          stmt.declaration,
          targetAnalysis,
          targetAnalysis.moduleScope,
          readImportedModule,
          analysisCache,
          seenExprs,
        ),
      )
    }
    if (stmt.type === 'ExportNamedDeclaration' && !stmt.declaration && stmt.exportKind !== 'type') {
      for (const spec of stmt.specifiers) {
        if (spec.exportKind === 'type') continue
        if (getExportName(spec.exported) !== importedName) continue
        const localName = getExportName(spec.local)
        if (stmt.source) {
          return attachLabel(
            resolveImportedFunctions(
              target.file,
              stmt.source.value,
              localName,
              readImportedModule,
              analysisCache,
              seenExprs,
              visitedExports,
            ),
          )
        }
        const decl = targetAnalysis.declarationByName.get(localName)
        if (decl) {
          if (decl.innerNode.type === 'FunctionDeclaration') {
            return [{analysis: targetAnalysis, fn: decl.innerNode, originLabel: label}]
          }
          if (decl.innerNode.type === 'VariableDeclarator' && decl.innerNode.init) {
            return attachLabel(
              resolveTargetFunctions(
                decl.innerNode.init,
                targetAnalysis,
                targetAnalysis.moduleScope,
                readImportedModule,
                analysisCache,
                seenExprs,
              ),
            )
          }
          return null
        }
        const localImp = targetAnalysis.importByLocalName.get(localName)
        if (localImp) {
          return attachLabel(
            resolveImportedFunctions(
              target.file,
              localImp.importInfo.source,
              localImp.specifier.importedName,
              readImportedModule,
              analysisCache,
              seenExprs,
              visitedExports,
            ),
          )
        }
      }
    }
    if (
      stmt.type === 'ExportAllDeclaration' &&
      stmt.exportKind !== 'type' &&
      !stmt.exported &&
      importedName !== 'default'
    ) {
      const nested = resolveImportedFunctions(
        target.file,
        stmt.source.value,
        importedName,
        readImportedModule,
        analysisCache,
        seenExprs,
        visitedExports,
      )
      if (nested && nested.length > 0) return attachLabel(nested)
    }
  }

  return null
}

function isGlobalConsoleCall(
  callee: Node,
  analysis: ModuleScopeAnalysis,
  scope: LexicalScope,
): boolean {
  const target = unwrapExpression(callee)
  if (target.type !== 'MemberExpression') return false
  const obj = unwrapExpression(target.object)
  return obj.type === 'Identifier' && obj.name === 'console' && !resolveBinding(scope, 'console')
}

function isSafeGlobalCall(
  callee: Node,
  analysis: ModuleScopeAnalysis,
  scope: LexicalScope,
): boolean {
  const target = unwrapExpression(callee)
  return (
    target.type === 'Identifier' &&
    SAFE_GLOBAL_CALLS.has(target.name) &&
    !resolveBinding(scope, target.name)
  )
}

function formatSnippet(analysis: ModuleScopeAnalysis, node: Node): string {
  const raw = analysis.source.slice(node.start, Math.min(node.end, node.start + 60)).trim()
  return raw.replace(/\s+/g, ' ')
}

/** Whether an argument that cannot be resolved to a function might still be one. */
function mayBeFunction(node: Node): boolean {
  const {type} = unwrapExpression(node)
  return !['ArrayExpression', 'Literal', 'ObjectExpression', 'TemplateLiteral'].includes(type)
}

interface AnalyzeFunctionParams {
  fn: ResolvedFunction['fn']
  analysis: ModuleScopeAnalysis
  paramTaints: Map<number, ContextTaint>
  ruleParamIndices: Set<number>
  options: AnalyzerOptions
  analysisCache: Map<string, ModuleScopeAnalysis>
  activeCalls: Set<string>
  isTopLevelCallback: boolean
  inheritedBindingTaints?: ReadonlyMap<ScopeBinding, ContextTaint>
  /** `this` when `fn` is called as a method of a value that holds context. */
  thisTaint?: ContextTaint | null
}

interface FunctionAnalysisResult {
  issues: ContextCurrentUserIssue[]
  returnTaint: ContextTaint | null
}

function analyzeFunctionForContextCurrentUser(
  params: AnalyzeFunctionParams,
): FunctionAnalysisResult {
  const {
    fn,
    analysis,
    paramTaints,
    ruleParamIndices,
    options,
    analysisCache,
    activeCalls,
    isTopLevelCallback,
    inheritedBindingTaints,
    thisTaint,
  } = params

  const paramSig = [...paramTaints.entries()]
    .toSorted(([a], [b]) => a - b)
    .map(([i, t]) => `${i}=${taintSignature(t)}`)
    .join(';')
  const ruleSig = [...ruleParamIndices].toSorted((a, b) => a - b).join(',')
  const callKey = `${analysis.filePath}:${fn.start}:${fn.end}|${paramSig}|R:${ruleSig}`
  if (activeCalls.has(callKey)) {
    return {issues: [], returnTaint: null}
  }
  activeCalls.add(callKey)

  const fnScope = analysis.nodeToScope.get(fn) ?? analysis.moduleScope
  const bindingTaints = new Map<ScopeBinding, ContextTaint>(inheritedBindingTaints)
  const ruleBindings = new Set<ScopeBinding>()
  const ruleRestBindings = new Map<ScopeBinding, number>()
  const defaultIsUniqueBindings = new Set<ScopeBinding>()
  const issues: ContextCurrentUserIssue[] = []
  const seenIssueKeys = new Set<string>()
  // What each function inside `fn` returns, collected while its body is walked as part of `fn`
  const closureReturns = new Map<Node, ContextTaint>()
  const returnEvalStack = new Set<Node>()
  let taintVersion = 0

  // Build `arguments` taint for non-arrow functions
  let argumentsTaint: ContextTaint | null = null
  if (fn.type !== 'ArrowFunctionExpression' && paramTaints.size > 0) {
    const argKeys = new Map<string, ContextTaint>()
    for (const [idx, t] of paramTaints) {
      argKeys.set(String(idx), t)
    }
    argumentsTaint = {kind: 'container', keys: argKeys}
  }

  function addIssue(issue: ContextCurrentUserIssue): void {
    const key = `${issue.kind}:${issue.node.start}:${issue.node.end}:${issue.bindingName}`
    if (seenIssueKeys.has(key)) return
    seenIssueKeys.add(key)
    issues.push(issue)
  }

  function setBindingTaint(binding: ScopeBinding, taint: ContextTaint): boolean {
    const existing = bindingTaints.get(binding)
    const next = limitTaintDepth(mergeTaint(existing ?? null, taint))!
    if (taintEquals(existing, next)) return false
    bindingTaints.set(binding, next)
    taintVersion++
    return true
  }

  function getScope(node: Node): LexicalScope {
    return analysis.nodeToScope.get(node) ?? fnScope
  }

  function bindPattern(
    pattern: Node,
    taint: ContextTaint,
    scope: LexicalScope,
    reportErrors: boolean,
  ): boolean {
    let changed = false
    const target = unwrapExpression(pattern)
    if (target !== pattern) return bindPattern(target, taint, scope, reportErrors)
    switch (pattern.type) {
      // What a member holds after `[state.saved] = [context]` is not followed
      case 'MemberExpression': {
        if (reportErrors) {
          const snippet = formatSnippet(analysis, pattern)
          addIssue({
            kind: 'context-escape',
            node: pattern,
            bindingName: snippet,
            reason: `stores ${options.contextLabel} in '${snippet}'`,
          })
        }
        return false
      }
      case 'Identifier': {
        const binding = resolveBinding(scope, pattern.name)
        if (binding) {
          if (setBindingTaint(binding, taint)) changed = true
        }
        if (reportErrors && (!binding || !isScopeInsideNode(binding.scope, fn))) {
          addIssue({
            kind: 'context-escape',
            node: pattern,
            bindingName: pattern.name,
            reason: `assigns ${options.contextLabel} to outer binding '${pattern.name}'`,
          })
        }
        return changed
      }
      case 'AssignmentPattern': {
        return bindPattern(pattern.left, taint, scope, reportErrors)
      }
      case 'RestElement': {
        return bindPattern(pattern.argument, taint, scope, reportErrors)
      }
      case 'ObjectPattern': {
        if (taint.kind === 'direct') {
          for (const prop of pattern.properties) {
            if (prop.type === 'RestElement') {
              if (bindPattern(prop.argument, taint, scope, reportErrors)) changed = true
              continue
            }
            const key =
              getPatternPropertyKey(prop) ??
              (prop.computed ? getStaticStringFromExpr(prop.key, analysis, scope) : null)
            if (key === 'currentUser') {
              if (reportErrors) {
                addIssue({
                  kind: 'currentUser-read',
                  node: prop,
                  bindingName: 'currentUser',
                  reason: `destructures 'currentUser' from ${options.contextLabel}`,
                })
              }
            } else if (key === null) {
              if (reportErrors) {
                addIssue({
                  kind: 'context-escape',
                  node: prop,
                  bindingName: 'context',
                  reason: `uses a dynamic destructuring key on ${options.contextLabel}`,
                })
              }
            } else if (key === 'defaultIsUnique') {
              for (const item of extractPatternBindingNodes(prop.value)) {
                const b = resolveBinding(scope, item.name)
                if (b) defaultIsUniqueBindings.add(b)
              }
            } else {
              const nested = getNestedTaint(taint, key)
              if (nested && bindPattern(prop.value, nested, scope, reportErrors)) changed = true
            }
          }
          return changed
        }

        // Container taint
        for (const prop of pattern.properties) {
          if (prop.type === 'RestElement') {
            if (bindPattern(prop.argument, UNKNOWN_CONTAINER_TAINT, scope, reportErrors)) {
              changed = true
            }
            continue
          }
          const key = getPatternPropertyKey(prop)
          if (taint.keys === null) {
            if (bindPattern(prop.value, DIRECT_TAINT, scope, reportErrors)) changed = true
          } else if (key !== null) {
            const childTaint = taint.keys.get(key)
            if (childTaint && bindPattern(prop.value, childTaint, scope, reportErrors)) {
              changed = true
            }
          } else if (taint.keys.size > 0) {
            if (bindPattern(prop.value, unionContainerValues(taint), scope, reportErrors)) {
              changed = true
            }
          }
        }
        return changed
      }
      case 'ArrayPattern': {
        if (taint.kind === 'direct') {
          if (reportErrors) {
            addIssue({
              kind: 'context-escape',
              node: pattern,
              bindingName: 'context',
              reason: `destructures ${options.contextLabel} as an iterable`,
            })
          }
          return false
        }
        pattern.elements.forEach((el, idx) => {
          if (!el) return
          if (el.type === 'RestElement') {
            if (taint.keys === null) {
              if (bindPattern(el.argument, UNKNOWN_CONTAINER_TAINT, scope, reportErrors)) {
                changed = true
              }
            } else {
              const restKeys = new Map<string, ContextTaint>()
              for (const [k, v] of taint.keys) {
                const num = Number(k)
                if (Number.isInteger(num) && num >= idx) {
                  restKeys.set(String(num - idx), v)
                }
              }
              if (
                restKeys.size > 0 &&
                bindPattern(el.argument, {kind: 'container', keys: restKeys}, scope, reportErrors)
              ) {
                changed = true
              }
            }
            return
          }
          if (taint.keys === null) {
            if (bindPattern(el, DIRECT_TAINT, scope, reportErrors)) changed = true
          } else {
            const childTaint = taint.keys.get(String(idx))
            if (childTaint && bindPattern(el, childTaint, scope, reportErrors)) changed = true
          }
        })
        return changed
      }
      default:
        return false
    }
  }

  function isRuleExpression(expr: Node, scope: LexicalScope): boolean {
    const target = unwrapExpression(expr)
    if (target.type === 'Identifier') {
      const b = resolveBinding(scope, target.name)
      return b !== null && ruleBindings.has(b)
    }
    if (target.type === 'MemberExpression') {
      const key = getStaticMemberKey(target)
      if (key !== null) {
        const obj = unwrapExpression(target.object)
        if (obj.type === 'Identifier') {
          if (obj.name === 'arguments' && ruleParamIndices.has(Number(key))) {
            return !resolveBinding(scope, 'arguments')
          }
          const b = resolveBinding(scope, obj.name)
          const restOffset = b ? ruleRestBindings.get(b) : undefined
          if (restOffset !== undefined && ruleParamIndices.has(restOffset + Number(key))) {
            return true
          }
        }
      }
    }
    if (target.type === 'ChainExpression') {
      return isRuleExpression(target.expression, scope)
    }
    if (target.type === 'CallExpression') {
      const callee = unwrapExpression(target.callee)
      if (callee.type === 'MemberExpression') {
        return isRuleExpression(callee.object, scope)
      }
      return false
    }
    if (target.type === 'ConditionalExpression') {
      return isRuleExpression(target.consequent, scope) || isRuleExpression(target.alternate, scope)
    }
    if (target.type === 'LogicalExpression') {
      return isRuleExpression(target.left, scope) || isRuleExpression(target.right, scope)
    }
    if (target.type === 'SequenceExpression') {
      const last = target.expressions.at(-1)
      return last ? isRuleExpression(last, scope) : false
    }
    return false
  }

  function getMemberKey(
    node: Extract<Node, {type: 'MemberExpression'}>,
    scope: LexicalScope,
  ): string | null {
    return (
      getStaticMemberKey(node) ??
      (node.computed ? getStaticStringFromExpr(node.property, analysis, scope) : null)
    )
  }

  // Once `rule.custom` is stored under another name, its calls no longer show that they take a rule
  function reportDetachedCustom(node: Node): void {
    const label = formatSnippet(analysis, node)
    addIssue({
      kind: 'context-escape',
      node,
      bindingName: label,
      reason: `takes a method off the rule builder in '${label}', so its callbacks cannot be analyzed for 'currentUser' access`,
    })
  }

  function mayDetachCustom(pattern: Node, scope: LexicalScope): boolean {
    const target = pattern.type === 'AssignmentPattern' ? pattern.left : pattern
    if (target.type !== 'ObjectPattern') return false
    return target.properties.some((prop) => {
      if (prop.type !== 'Property') return true
      const key =
        getPatternPropertyKey(prop) ??
        (prop.computed ? getStaticStringFromExpr(prop.key, analysis, scope) : null)
      return key === null || key === 'custom'
    })
  }

  function isDefaultIsUniqueExpr(expr: Node, scope: LexicalScope): boolean {
    const target = unwrapExpression(expr)
    if (target.type === 'Identifier') {
      const b = resolveBinding(scope, target.name)
      return b !== null && defaultIsUniqueBindings.has(b)
    }
    if (target.type === 'ChainExpression') {
      return isDefaultIsUniqueExpr(target.expression, scope)
    }
    if (target.type === 'MemberExpression') {
      const prop = getStaticMemberKey(target)
      if (prop === 'defaultIsUnique') {
        const objTaint = evalExprTaint(target.object, scope, false)
        return objTaint?.kind === 'direct'
      }
    }
    return false
  }

  function isOwnArgumentsIdentifier(node: Node, scope: LexicalScope): boolean {
    if (node.type !== 'Identifier' || node.name !== 'arguments' || !argumentsTaint) return false
    if (resolveBinding(scope, 'arguments')) return false
    // Ensure no inner non-arrow function between `scope` and `fn` shadows `arguments`
    let curr: LexicalScope | null = scope
    while (curr && curr.node !== fn) {
      if (curr.kind === 'function' && curr.node.type !== 'ArrowFunctionExpression') {
        return false
      }
      curr = curr.parent
    }
    return true
  }

  function collectCallArgTaints(
    args: Node[],
    scope: LexicalScope,
    reportErrors: boolean,
  ): {
    argTaints: Map<number, ContextTaint>
    ruleArgIndices: Set<number>
    hasUnknownSpreadTaint: boolean
  } {
    const argTaints = new Map<number, ContextTaint>()
    const ruleArgIndices = new Set<number>()
    let hasUnknownSpreadTaint = false
    let offset = 0
    // Positions after a spread are unknown, as its length is not statically known
    let seenSpread = false

    for (const arg of args) {
      if (arg.type === 'SpreadElement') {
        const t = evalExprTaint(arg.argument, scope, reportErrors)
        if (t?.kind === 'container' && t.keys !== null) {
          for (const [k, v] of t.keys) {
            const num = Number(k)
            if (Number.isInteger(num) && num >= 0) {
              argTaints.set(offset + num, v)
            } else {
              hasUnknownSpreadTaint = true
            }
          }
        } else if (t) {
          hasUnknownSpreadTaint = true
        }
        if (seenSpread && t) hasUnknownSpreadTaint = true
        seenSpread = true
        offset++
      } else {
        const t = evalExprTaint(arg, scope, reportErrors)
        const isRule = isRuleExpression(arg, scope)
        if (seenSpread && (t || isRule)) hasUnknownSpreadTaint = true
        if (t) argTaints.set(offset, t)
        if (isRule) ruleArgIndices.add(offset)
        offset++
      }
    }
    return {argTaints, ruleArgIndices, hasUnknownSpreadTaint}
  }

  function inspectResolvedCall(
    callNode: Node,
    calleeNode: Node,
    argTaints: Map<number, ContextTaint>,
    ruleArgIndices: Set<number>,
    hasUnknownSpreadTaint: boolean,
    scope: LexicalScope,
    reportErrors: boolean,
    receiverTaint: ContextTaint | null = null,
  ): ContextTaint | null {
    // A method call has to be analyzed with `this` bound. Closure returns were computed while
    // walking the method, where `this` had no taint, so `return this.ctx` would be dropped.
    if (
      !receiverTaint &&
      argTaints.size === 0 &&
      ruleArgIndices.size === 0 &&
      !hasUnknownSpreadTaint
    ) {
      // A local closure inside `fn` can capture and return `context` without taking it as an arg
      const localTargets = resolveTargetFunctions(
        calleeNode,
        analysis,
        scope,
        options.readImportedModule,
        analysisCache,
      )?.filter(
        (t) =>
          t.analysis.filePath === analysis.filePath && t.fn.start >= fn.start && t.fn.end <= fn.end,
      )
      if (localTargets && localTargets.length > 0) {
        return localTargets.reduce<ContextTaint | null>(
          (taint, target) => mergeTaint(taint, closureReturns.get(target.fn) ?? null),
          null,
        )
      }
      // `get()` for a parameter `get` that got `() => context`
      const calleeTaint = evalExprTaint(calleeNode, scope, false)
      return calleeTaint?.kind === 'container' ? unionContainerValues(calleeTaint) : null
    }

    if (
      isDefaultIsUniqueExpr(calleeNode, scope) ||
      isGlobalConsoleCall(calleeNode, analysis, scope) ||
      isSafeGlobalCall(calleeNode, analysis, scope)
    ) {
      return null
    }

    const targets = resolveTargetFunctions(
      calleeNode,
      analysis,
      scope,
      options.readImportedModule,
      analysisCache,
    )

    if (!targets || targets.length === 0 || hasUnknownSpreadTaint) {
      // Reaching here only because the receiver holds context means the callee could not be
      // resolved (`list.includes`, `ctx.getClient`). That call does not hand the receiver out.
      const passedValue = argTaints.size > 0 || ruleArgIndices.size > 0 || hasUnknownSpreadTaint
      if (reportErrors && passedValue) {
        const calleeLabel = formatSnippet(analysis, calleeNode)
        addIssue({
          kind: 'context-escape',
          node: callNode,
          bindingName: calleeLabel,
          reason:
            argTaints.size > 0 || hasUnknownSpreadTaint
              ? `passes ${options.contextLabel} to '${calleeLabel}', which cannot be analyzed for 'currentUser' access`
              : `passes validation rule builder to '${calleeLabel}', which cannot be analyzed for 'currentUser' access`,
        })
      }
      return null
    }

    let returnTaint: ContextTaint | null = null
    for (const target of targets) {
      const isNestedInFn =
        target.analysis.filePath === analysis.filePath &&
        target.fn.start >= fn.start &&
        target.fn.end <= fn.end
      const subRes = analyzeFunctionForContextCurrentUser({
        fn: target.fn,
        analysis: target.analysis,
        paramTaints: argTaints,
        ruleParamIndices: ruleArgIndices,
        options,
        analysisCache,
        activeCalls,
        isTopLevelCallback: false,
        inheritedBindingTaints: isNestedInFn ? bindingTaints : undefined,
        thisTaint: receiverTaint,
      })
      returnTaint = mergeTaint(returnTaint, subRes.returnTaint)
      if (reportErrors) {
        for (const subIssue of subRes.issues) {
          const isSameFile = target.analysis.filePath === analysis.filePath
          addIssue({
            kind: subIssue.kind,
            node: isSameFile ? subIssue.node : callNode,
            bindingName: subIssue.bindingName,
            reason: target.originLabel
              ? `${subIssue.reason} (via ${target.originLabel})`
              : subIssue.reason,
          })
        }
      }
    }
    return returnTaint
  }

  /** `() => context` holds the context for whoever gets to call it. */
  function getClosureTaint(closure: Node): ContextTaint | null {
    return closureReturns.has(closure) ? UNKNOWN_CONTAINER_TAINT : null
  }

  /** What `fnNode` returns, including `this` once that binding has been tainted. */
  function evalFunctionReturnTaint(fnNode: Node): ContextTaint | null {
    if (!isFunctionNode(fnNode) || returnEvalStack.has(fnNode)) {
      return isFunctionNode(fnNode) ? (closureReturns.get(fnNode) ?? null) : null
    }
    returnEvalStack.add(fnNode)
    let returned: ContextTaint | null = closureReturns.get(fnNode) ?? null
    for (const expr of collectReturnedExpressions(fnNode)) {
      returned = mergeTaint(returned, evalExprTaint(expr, getScope(expr), false))
    }
    const next = limitTaintDepth(returned)
    if (next && !taintEquals(closureReturns.get(fnNode) ?? undefined, next)) {
      closureReturns.set(fnNode, next)
    }
    returnEvalStack.delete(fnNode)
    return closureReturns.get(fnNode) ?? null
  }

  function bindObjectThis(objectNode: Node, taint: ContextTaint | null): void {
    if (!taint) return
    const binding = getThisContexts(analysis).byOwner.get(objectNode)?.get('object')?.binding
    if (binding) setBindingTaint(binding, taint)
  }

  function evalExprTaint(
    expr: Node,
    scope: LexicalScope,
    reportErrors: boolean,
  ): ContextTaint | null {
    const target = unwrapExpression(expr)
    switch (target.type) {
      case 'Identifier': {
        if (isOwnArgumentsIdentifier(target, scope)) {
          return argumentsTaint
        }
        const binding = resolveBinding(scope, target.name)
        return binding ? (bindingTaints.get(binding) ?? null) : null
      }
      case 'ThisExpression': {
        const binding = getThisContexts(analysis).byNode.get(target)?.binding
        return binding ? (bindingTaints.get(binding) ?? null) : null
      }
      case 'ChainExpression':
        return evalExprTaint(target.expression, scope, reportErrors)
      case 'AwaitExpression':
        return evalExprTaint(target.argument, scope, reportErrors)
      case 'ArrowFunctionExpression':
      case 'FunctionExpression':
        return getClosureTaint(target)
      case 'LogicalExpression': {
        const left = evalExprTaint(target.left, scope, reportErrors)
        const right = evalExprTaint(target.right, scope, reportErrors)
        return target.operator === '&&' ? right : mergeTaint(left, right)
      }
      case 'ConditionalExpression': {
        const cons = evalExprTaint(target.consequent, scope, reportErrors)
        const alt = evalExprTaint(target.alternate, scope, reportErrors)
        return mergeTaint(cons, alt)
      }
      case 'SequenceExpression': {
        const last = target.expressions.at(-1)
        return last ? evalExprTaint(last, scope, reportErrors) : null
      }
      case 'AssignmentExpression':
        return evalExprTaint(target.right, scope, reportErrors)
      case 'MemberExpression': {
        const objTaint = evalExprTaint(target.object, scope, reportErrors)
        if (!objTaint) return null
        const staticKey =
          getStaticMemberKey(target) ??
          (target.computed ? getStaticStringFromExpr(target.property, analysis, scope) : null)

        if (objTaint.kind === 'direct') {
          if (staticKey === 'currentUser') {
            if (reportErrors) {
              const objLabel = formatSnippet(analysis, target.object)
              addIssue({
                kind: 'currentUser-read',
                node: target,
                bindingName: `${objLabel}.currentUser`,
                reason: `reads '${objLabel}.currentUser' from ${options.contextLabel}`,
              })
            }
            return null
          }
          if (staticKey === null) {
            if (reportErrors) {
              addIssue({
                kind: 'context-escape',
                node: target,
                bindingName: formatSnippet(analysis, target),
                reason: `reads a dynamic property '${formatSnippet(analysis, target)}' on ${options.contextLabel}`,
              })
            }
            return null
          }
          // Known safe property on context (document, parent, hidden, path, getClient, etc.)
          return getNestedTaint(objTaint, staticKey)
        }

        // Container taint
        if (staticKey !== null && objTaint.keys !== null) {
          return objTaint.keys.get(staticKey) ?? null
        }
        return unionContainerValues(objTaint)
      }
      case 'ObjectExpression': {
        let spreadTaint: ContextTaint | null = null
        let dynamicKeys = false
        const keys = new Map<string, ContextTaint>()
        const getters: Extract<Node, {type: 'Property'}>[] = []
        const methods: Extract<Node, {type: 'Property'}>[] = []

        const propertyKey = (prop: Extract<Node, {type: 'Property'}>): string | null =>
          getPatternPropertyKey(prop) ??
          (prop.computed ? getStaticStringFromExpr(prop.key, analysis, scope) : null)

        const addKey = (key: string | null, taint: ContextTaint | null): boolean => {
          if (!taint) return false
          if (key === null) {
            if (dynamicKeys) return false
            dynamicKeys = true
            return true
          }
          const next = mergeTaint(keys.get(key) ?? null, taint)!
          if (taintEquals(keys.get(key), next)) return false
          keys.set(key, next)
          return true
        }

        for (const prop of target.properties) {
          if (prop.type === 'SpreadElement') {
            spreadTaint = mergeTaint(spreadTaint, evalExprTaint(prop.argument, scope, reportErrors))
            continue
          }
          if (prop.type !== 'Property') continue
          const value = unwrapExpression(prop.value)
          // Getters and methods read `this` as this object. Their results are filled in once the
          // other properties have tainted that binding.
          if (prop.kind === 'get' && isFunctionNode(value)) {
            getters.push(prop)
            continue
          }
          if (prop.kind === 'init' && value.type === 'FunctionExpression') {
            methods.push(prop)
            continue
          }
          addKey(propertyKey(prop), evalExprTaint(prop.value, scope, reportErrors))
        }

        const assemble = (): ContextTaint | null => {
          const ownTaint: ContextTaint | null = dynamicKeys
            ? UNKNOWN_CONTAINER_TAINT
            : keys.size > 0
              ? {kind: 'container', keys}
              : null
          return limitTaintDepth(mergeTaint(spreadTaint, ownTaint))
        }

        let objectTaint = assemble()
        bindObjectThis(target, objectTaint)
        if (getters.length > 0 || methods.length > 0) {
          for (let pass = 0; pass < 4; pass++) {
            let changed = false
            for (const prop of getters) {
              if (
                addKey(propertyKey(prop), evalFunctionReturnTaint(unwrapExpression(prop.value)))
              ) {
                changed = true
              }
            }
            for (const prop of methods) {
              const fn = unwrapExpression(prop.value)
              const before = closureReturns.get(fn)
              evalFunctionReturnTaint(fn)
              if (!taintEquals(before, closureReturns.get(fn))) changed = true
              // The method value reaches unknown code with whatever it returns
              if (addKey(propertyKey(prop), getClosureTaint(fn))) changed = true
            }
            const next = assemble()
            const beforeThis = getThisContexts(analysis).byOwner.get(target)?.get('object')?.binding
            const previous = beforeThis ? bindingTaints.get(beforeThis) : undefined
            bindObjectThis(target, next)
            objectTaint = next
            const current = beforeThis ? bindingTaints.get(beforeThis) : undefined
            if (!changed && taintEquals(previous, current)) break
          }
        }
        return objectTaint
      }
      case 'ArrayExpression': {
        let dynamicKeys = false
        const keys = new Map<string, ContextTaint>()
        let idx = 0
        for (const el of target.elements) {
          if (!el) {
            idx++
            continue
          }
          if (el.type === 'SpreadElement') {
            const t = evalExprTaint(el.argument, scope, reportErrors)
            if (t) dynamicKeys = true
            idx++
          } else {
            const t = evalExprTaint(el, scope, reportErrors)
            if (t) keys.set(String(idx), t)
            idx++
          }
        }
        if (dynamicKeys) return UNKNOWN_CONTAINER_TAINT
        return keys.size > 0 ? limitTaintDepth({kind: 'container', keys}) : null
      }
      case 'CallExpression':
        return evaluateCall(target, scope, reportErrors)
      case 'TaggedTemplateExpression':
        return evaluateTaggedTemplate(target, scope, reportErrors)
      default:
        return null
    }
  }

  /** A call of the tag with the template strings and then each `${…}`. */
  function evaluateTaggedTemplate(
    node: Extract<Node, {type: 'TaggedTemplateExpression'}>,
    scope: LexicalScope,
    reportErrors: boolean,
  ): ContextTaint | null {
    const {argTaints, ruleArgIndices} = collectCallArgTaints(
      node.quasi.expressions,
      scope,
      reportErrors,
    )
    return inspectResolvedCall(
      node,
      node.tag,
      new Map([...argTaints].map(([index, taint]) => [index + 1, taint])),
      new Set([...ruleArgIndices].map((index) => index + 1)),
      false,
      scope,
      reportErrors,
    )
  }

  function evaluateCall(
    node: Extract<Node, {type: 'CallExpression'}>,
    scope: LexicalScope,
    reportErrors: boolean,
  ): ContextTaint | null {
    const callee = unwrapExpression(node.callee)

    // 1. `<rule>.custom(fn)` — analyze `fn` with param 1 as `context`! A `.custom()` on a receiver
    // that is not recognized as the rule builder (e.g. `[rule].map((r) => r.custom(fn))`) is
    // analyzed the same way.
    if (
      callee.type === 'MemberExpression' &&
      getMemberKey(callee, scope) === 'custom' &&
      node.arguments.length >= 1
    ) {
      const customArg = node.arguments[0]
      if (customArg.type === 'SpreadElement') {
        if (options.contextLabel === 'validation context') {
          if (reportErrors) {
            const label = formatSnippet(analysis, node)
            addIssue({
              kind: 'context-escape',
              node,
              bindingName: label,
              reason: `passes spread arguments to '${formatSnippet(analysis, callee)}()', which cannot be analyzed for 'currentUser' access`,
            })
          }
          return null
        }
      } else {
        const targets = resolveTargetFunctions(
          customArg,
          analysis,
          scope,
          options.readImportedModule,
          analysisCache,
        )
        if (targets && targets.length > 0) {
          for (const target of targets) {
            const isNestedInFn =
              target.analysis.filePath === analysis.filePath &&
              target.fn.start >= fn.start &&
              target.fn.end <= fn.end
            const subRes = analyzeFunctionForContextCurrentUser({
              fn: target.fn,
              analysis: target.analysis,
              paramTaints: new Map([[1, DIRECT_TAINT]]),
              ruleParamIndices: new Set(),
              options,
              analysisCache,
              activeCalls,
              isTopLevelCallback: true,
              inheritedBindingTaints: isNestedInFn ? bindingTaints : undefined,
            })
            if (reportErrors) {
              for (const subIssue of subRes.issues) {
                const isSameFile = target.analysis.filePath === analysis.filePath
                addIssue({
                  kind: subIssue.kind,
                  node: isSameFile ? subIssue.node : customArg,
                  bindingName: subIssue.bindingName,
                  reason: target.originLabel
                    ? `${subIssue.reason} (via ${target.originLabel})`
                    : subIssue.reason,
                })
              }
            }
          }
          return null
        }
        // The receiver may be a rule that was not recognized, as in `[rule].map((r) => r.custom(fn))`
        if (options.contextLabel === 'validation context' && mayBeFunction(customArg)) {
          if (reportErrors) {
            const label = formatSnippet(analysis, customArg)
            addIssue({
              kind: 'context-escape',
              node: customArg,
              bindingName: label,
              reason: `passes '${label}' to 'Rule.custom()', which cannot be analyzed for 'currentUser' access`,
            })
          }
          return null
        }
      }
    }

    // A spread argument hides which value ends up in which position (or as `this`)
    const spreadArgumentsReceiveContext = (): boolean =>
      node.arguments.some((arg) => arg.type === 'SpreadElement') &&
      node.arguments.some(
        (arg) =>
          evalExprTaint(arg.type === 'SpreadElement' ? arg.argument : arg, scope, reportErrors) !==
          null,
      )
    const reportSpreadCall = (): null => {
      if (reportErrors) {
        const calleeLabel = formatSnippet(analysis, callee)
        addIssue({
          kind: 'context-escape',
          node,
          bindingName: calleeLabel,
          reason: `passes ${options.contextLabel} to '${calleeLabel}' with spread arguments, which cannot be analyzed for 'currentUser' access`,
        })
      }
      return null
    }

    // 2. Built-in `Object.*`, `Reflect.*`, `JSON.stringify`
    if (callee.type === 'MemberExpression') {
      const method = getStaticMemberKey(callee)
      const receiver = unwrapExpression(callee.object)

      // `Object.assign(target, ...sources)`
      if (
        receiver.type === 'Identifier' &&
        receiver.name === 'Object' &&
        !resolveBinding(scope, 'Object') &&
        method === 'assign' &&
        node.arguments.length >= 2
      ) {
        let sourceTaint: ContextTaint | null = null
        for (const src of node.arguments.slice(1)) {
          const argExpr = src.type === 'SpreadElement' ? src.argument : src
          sourceTaint = mergeTaint(sourceTaint, evalExprTaint(argExpr, scope, reportErrors))
        }
        if (sourceTaint) {
          const dest = unwrapExpression(node.arguments[0])
          if (dest.type === 'Identifier') {
            const destBinding = resolveBinding(scope, dest.name)
            if (destBinding && isScopeInsideNode(destBinding.scope, fn)) {
              setBindingTaint(destBinding, sourceTaint)
            } else if (reportErrors) {
              addIssue({
                kind: 'context-escape',
                node,
                bindingName: dest.name,
                reason: `copies ${options.contextLabel} into outer binding '${dest.name}'`,
              })
            }
          } else if (dest.type !== 'ObjectExpression' && reportErrors) {
            addIssue({
              kind: 'context-escape',
              node,
              bindingName: formatSnippet(analysis, dest),
              reason: `copies ${options.contextLabel} into '${formatSnippet(analysis, dest)}'`,
            })
          }
          return sourceTaint
        }
        return null
      }

      // `Object.hasOwn(ctx, key)` / `Reflect.get(ctx, key)`
      if (
        receiver.type === 'Identifier' &&
        !resolveBinding(scope, receiver.name) &&
        ((receiver.name === 'Object' && method === 'hasOwn') ||
          (receiver.name === 'Reflect' && method === 'get')) &&
        node.arguments.length >= 2 &&
        node.arguments[0].type !== 'SpreadElement' &&
        node.arguments[1].type !== 'SpreadElement'
      ) {
        const objTaint = evalExprTaint(node.arguments[0], scope, reportErrors)
        if (objTaint?.kind === 'direct') {
          const key = getStaticStringFromExpr(node.arguments[1], analysis, scope)
          if (key === 'currentUser') {
            if (reportErrors) {
              addIssue({
                kind: 'currentUser-read',
                node,
                bindingName: 'currentUser',
                reason: `reads 'currentUser' from ${options.contextLabel} via '${receiver.name}.${method}'`,
              })
            }
          } else if (key === null && reportErrors) {
            addIssue({
              kind: 'context-escape',
              node,
              bindingName: `${receiver.name}.${method}`,
              reason: `reads a dynamic property on ${options.contextLabel} via '${receiver.name}.${method}'`,
            })
          }
        }
        return null
      }

      // `Object.prototype.hasOwnProperty.call(ctx, key)`
      if (
        method === 'call' &&
        receiver.type === 'MemberExpression' &&
        getStaticMemberKey(receiver) === 'hasOwnProperty' &&
        node.arguments.length >= 2 &&
        node.arguments[0].type !== 'SpreadElement' &&
        node.arguments[1].type !== 'SpreadElement'
      ) {
        const objTaint = evalExprTaint(node.arguments[0], scope, reportErrors)
        if (objTaint?.kind === 'direct') {
          const key = getStaticStringFromExpr(node.arguments[1], analysis, scope)
          if (key === 'currentUser') {
            if (reportErrors) {
              addIssue({
                kind: 'currentUser-read',
                node,
                bindingName: 'currentUser',
                reason: `checks 'currentUser' on ${options.contextLabel} via 'hasOwnProperty'`,
              })
            }
          } else if (key === null && reportErrors) {
            addIssue({
              kind: 'context-escape',
              node,
              bindingName: 'hasOwnProperty',
              reason: `checks a dynamic property on ${options.contextLabel} via 'hasOwnProperty'`,
            })
          }
          return null
        }
      }

      // `Object.keys/values/entries/getOwnPropertyNames/getOwnPropertyDescriptors(ctx)` & `JSON.stringify(ctx)`
      if (
        receiver.type === 'Identifier' &&
        !resolveBinding(scope, receiver.name) &&
        ((receiver.name === 'Object' && method !== null && OPAQUE_OBJECT_METHODS.has(method)) ||
          (receiver.name === 'JSON' && method === 'stringify')) &&
        node.arguments.length >= 1 &&
        node.arguments[0].type !== 'SpreadElement'
      ) {
        const argTaint = evalExprTaint(node.arguments[0], scope, reportErrors)
        if (
          argTaint &&
          !(argTaint.kind === 'container' && receiver.name === 'Object' && method === 'keys')
        ) {
          if (reportErrors) {
            addIssue({
              kind: 'context-escape',
              node,
              bindingName: `${receiver.name}.${method}`,
              reason: `passes ${options.contextLabel} to '${receiver.name}.${method}()', which exposes 'currentUser'`,
            })
          }
          return null
        }
      }

      // `fn.call(thisArg, ...args)` / `fn.apply(thisArg, args)` / `fn.bind(thisArg, ...args)`
      if (method === 'call' || method === 'apply' || method === 'bind') {
        if (spreadArgumentsReceiveContext()) return reportSpreadCall()
        const thisArg = node.arguments[0]
        if (thisArg && thisArg.type !== 'SpreadElement') {
          const thisTaint = evalExprTaint(thisArg, scope, reportErrors)
          if (thisTaint && reportErrors) {
            addIssue({
              kind: 'context-escape',
              node,
              bindingName: formatSnippet(analysis, callee),
              reason: `passes ${options.contextLabel} as 'this' via '.${method}()'`,
            })
          }
        }
        if (method === 'call' || method === 'bind') {
          const {argTaints, ruleArgIndices, hasUnknownSpreadTaint} = collectCallArgTaints(
            node.arguments.slice(1),
            scope,
            reportErrors,
          )
          return inspectResolvedCall(
            node,
            callee.object,
            argTaints,
            ruleArgIndices,
            hasUnknownSpreadTaint,
            scope,
            reportErrors,
          )
        }
        // `.apply(thisArg, argsArray)`
        const secondArg = node.arguments[1]
        if (secondArg && secondArg.type !== 'SpreadElement') {
          const secondUnwrapped = unwrapExpression(secondArg)
          if (secondUnwrapped.type === 'ArrayExpression') {
            const elements = secondUnwrapped.elements.filter((el) => el !== null)
            const {argTaints, ruleArgIndices, hasUnknownSpreadTaint} = collectCallArgTaints(
              elements,
              scope,
              reportErrors,
            )
            return inspectResolvedCall(
              node,
              callee.object,
              argTaints,
              ruleArgIndices,
              hasUnknownSpreadTaint,
              scope,
              reportErrors,
            )
          }
          const arrTaint = evalExprTaint(secondArg, scope, reportErrors)
          if (arrTaint?.kind === 'container' && arrTaint.keys !== null) {
            const argTaints = new Map<number, ContextTaint>()
            let unknown = false
            for (const [k, v] of arrTaint.keys) {
              const num = Number(k)
              if (Number.isInteger(num) && num >= 0) argTaints.set(num, v)
              else unknown = true
            }
            return inspectResolvedCall(
              node,
              callee.object,
              argTaints,
              new Set(),
              unknown,
              scope,
              reportErrors,
            )
          }
          if (arrTaint) {
            return inspectResolvedCall(
              node,
              callee.object,
              new Map(),
              new Set(),
              true,
              scope,
              reportErrors,
            )
          }
        }
        return null
      }

      // `[ctx].forEach((c) => ...)` / `arr.map((c) => ...)`
      const receiverTaint = evalExprTaint(callee.object, scope, reportErrors)
      if (receiverTaint?.kind === 'container' && method !== null) {
        const itemTaint = unionContainerValues(receiverTaint)
        const resultTaint = ARRAY_ITEM_METHODS.has(method)
          ? itemTaint
          : ARRAY_COPY_METHODS.has(method)
            ? UNKNOWN_CONTAINER_TAINT
            : null
        if (ARRAY_ITERATION_METHODS.has(method) && node.arguments.length >= 1) {
          const cbArg = node.arguments[0]
          if (cbArg.type === 'SpreadElement') return reportSpreadCall()
          const isReduce = method.startsWith('reduce')
          const itemParamIndex = isReduce ? 1 : 0
          const callbackTaints = new Map<number, ContextTaint>([
            [itemParamIndex, itemTaint],
            [itemParamIndex + 2, receiverTaint],
          ])
          const initial = node.arguments[1]
          const initialTaint =
            initial && initial.type !== 'SpreadElement'
              ? evalExprTaint(initial, scope, reportErrors)
              : itemTaint
          if (isReduce && initialTaint) callbackTaints.set(0, initialTaint)
          const returned = inspectResolvedCall(
            node,
            cbArg,
            callbackTaints,
            new Set(),
            false,
            scope,
            reportErrors,
          )
          if (isReduce) return mergeTaint(returned, initialTaint)
          if (method === 'map' || method === 'flatMap') {
            return returned ? UNKNOWN_CONTAINER_TAINT : null
          }
          return resultTaint
        }
        if (resultTaint) return resultTaint
      }

      // Calling a method ON `rule` (e.g. `rule.required()`, `rule.all([...])`, `rule.min(rule.valueOfField('x'))`):
      // Do NOT treat the rule method itself as an external function receiving `rule`.
      if (isRuleExpression(callee.object, scope)) {
        return null
      }
    }

    // 3. General function call `fn(...args)`
    const {argTaints, ruleArgIndices, hasUnknownSpreadTaint} = collectCallArgTaints(
      node.arguments,
      scope,
      reportErrors,
    )
    const receiverTaint =
      callee.type === 'MemberExpression' ? evalExprTaint(callee.object, scope, reportErrors) : null
    return inspectResolvedCall(
      node,
      callee,
      argTaints,
      ruleArgIndices,
      hasUnknownSpreadTaint,
      scope,
      reportErrors,
      receiverTaint,
    )
  }

  // Bind incoming parameters (for both context taints and rule params)
  fn.params.forEach((param, idx) => {
    if (param.type === 'RestElement') {
      const restKeys = new Map<string, ContextTaint>()
      for (const [pIdx, t] of paramTaints) {
        if (pIdx >= idx) restKeys.set(String(pIdx - idx), t)
      }
      if (restKeys.size > 0) {
        bindPattern(param.argument, {kind: 'container', keys: restKeys}, fnScope, true)
      }
      if (param.argument.type === 'Identifier') {
        const b = resolveBinding(fnScope, param.argument.name)
        if (b && [...ruleParamIndices].some((rIdx) => rIdx >= idx)) {
          ruleRestBindings.set(b, idx)
        }
      }
      return
    }
    const t = paramTaints.get(idx)
    if (t) bindPattern(param, t, fnScope, true)
    if (ruleParamIndices.has(idx)) {
      if (mayDetachCustom(param, fnScope)) reportDetachedCustom(param)
      const target = param.type === 'AssignmentPattern' ? param.left : param
      if (target.type === 'Identifier') {
        const b = resolveBinding(fnScope, target.name)
        if (b) ruleBindings.add(b)
      }
    }
  })

  if (thisTaint) {
    const thisBinding = getThisContexts(analysis).byNode.get(fn)?.binding
    if (thisBinding) setBindingTaint(thisBinding, thisTaint)
  }

  // Phase 1: Fixed-point taint propagation within `fn` (handles reassignments, local aliases,
  // `for..of`, and helper return taints).
  let changed = true
  let iterations = 0
  while (changed && iterations < 12) {
    changed = false
    iterations++

    const propagate = (node: Node): void => {
      const scope = getScope(node)

      if (node.type === 'VariableDeclarator' && node.init) {
        const t = evalExprTaint(node.init, scope, false)
        if (t && bindPattern(node.id, t, scope, false)) changed = true
        if (isDefaultIsUniqueExpr(node.init, scope) && node.id.type === 'Identifier') {
          const b = resolveBinding(scope, node.id.name)
          if (b && !defaultIsUniqueBindings.has(b)) {
            defaultIsUniqueBindings.add(b)
            changed = true
          }
        }
        if (isRuleExpression(node.init, scope) && node.id.type === 'Identifier') {
          const b = resolveBinding(scope, node.id.name)
          if (b && !ruleBindings.has(b)) {
            ruleBindings.add(b)
            changed = true
          }
        }
      } else if (node.type === 'AssignmentExpression') {
        const t = evalExprTaint(node.right, scope, false)
        if (t) {
          const lhs = unwrapExpression(node.left)
          if (lhs.type === 'MemberExpression') {
            const obj = unwrapExpression(lhs.object)
            if (obj.type === 'Identifier') {
              const objBinding = resolveBinding(scope, obj.name)
              if (objBinding && isScopeInsideNode(objBinding.scope, fn)) {
                const k = getStaticMemberKey(lhs)
                const nextTaint: ContextTaint =
                  k !== null
                    ? {kind: 'container', keys: new Map([[k, t]])}
                    : UNKNOWN_CONTAINER_TAINT
                if (setBindingTaint(objBinding, nextTaint)) changed = true
              }
            }
          } else if (bindPattern(lhs, t, scope, false)) {
            changed = true
          }
        }
      } else if (node.type === 'FunctionDeclaration') {
        const t = getClosureTaint(node)
        const b = node.id && resolveBinding(scope, node.id.name)
        if (t && b && setBindingTaint(b, t)) changed = true
      } else if (node.type === 'AssignmentPattern') {
        const t = evalExprTaint(node.right, scope, false)
        if (t && bindPattern(node.left, t, scope, false)) changed = true
      } else if (node.type === 'CallExpression' || node.type === 'TaggedTemplateExpression') {
        const before = taintVersion
        evalExprTaint(node, scope, false)
        if (taintVersion !== before) changed = true
      } else if (node.type === 'ForOfStatement') {
        const rightTaint = evalExprTaint(node.right, scope, false)
        if (rightTaint?.kind === 'container') {
          const itemTaint = unionContainerValues(rightTaint)
          const loopScope = getScope(node)
          if (node.left.type === 'VariableDeclaration') {
            for (const decl of node.left.declarations) {
              if (bindPattern(decl.id, itemTaint, loopScope, false)) changed = true
            }
          } else if (bindPattern(node.left, itemTaint, loopScope, false)) {
            changed = true
          }
        }
      }

      getChildNodes(node).forEach(propagate)

      if (isFunctionNode(node)) {
        const known = closureReturns.get(node) ?? null
        const returned = collectReturnedExpressions(node)
          .map((expr) => evalExprTaint(expr, getScope(expr), false))
          .reduce(mergeTaint, known)
        const next = limitTaintDepth(returned)
        if (next && !taintEquals(known ?? undefined, next)) {
          closureReturns.set(node, next)
          changed = true
        }
      }
    }

    // Defaults of the parameters run when `fn` is called too
    fn.params.forEach(propagate)
    if (fn.body) propagate(fn.body)
  }
  if (changed) {
    addIssue({
      kind: 'context-escape',
      node: fn,
      bindingName: formatSnippet(analysis, fn),
      reason: `passes ${options.contextLabel} through too many variables to be analyzed for 'currentUser' access`,
    })
  }

  // Phase 2: Check every node in `fn` for `currentUser` reads and escapes, and compute return taint.
  let returnTaint: ContextTaint | null = null

  const calledMembers = new Set<Node>()
  const checkNode = (node: Node): void => {
    const scope = getScope(node)

    switch (node.type) {
      case 'VariableDeclarator':
        if (node.init) {
          const t = evalExprTaint(node.init, scope, false)
          if (t) bindPattern(node.id, t, scope, true)
          if (isRuleExpression(node.init, scope) && mayDetachCustom(node.id, scope)) {
            reportDetachedCustom(node)
          }
        }
        break
      case 'AssignmentExpression': {
        if (isRuleExpression(node.right, scope) && mayDetachCustom(node.left, scope)) {
          reportDetachedCustom(node)
        }
        const t = evalExprTaint(node.right, scope, false)
        if (t) {
          const lhs = unwrapExpression(node.left)
          if (lhs.type === 'MemberExpression') {
            const obj = unwrapExpression(lhs.object)
            const objBinding = obj.type === 'Identifier' ? resolveBinding(scope, obj.name) : null
            if (!objBinding || !isScopeInsideNode(objBinding.scope, fn)) {
              addIssue({
                kind: 'context-escape',
                node,
                bindingName: formatSnippet(analysis, lhs),
                reason: `stores ${options.contextLabel} in '${formatSnippet(analysis, lhs)}'`,
              })
            }
          } else {
            bindPattern(lhs, t, scope, true)
          }
        }
        break
      }
      case 'AssignmentPattern': {
        const t = evalExprTaint(node.right, scope, false)
        if (t) bindPattern(node.left, t, scope, true)
        break
      }
      case 'ForOfStatement': {
        const t = evalExprTaint(node.right, scope, false)
        if (t?.kind === 'container' && node.left.type !== 'VariableDeclaration') {
          bindPattern(node.left, unionContainerValues(t), scope, true)
        }
        break
      }
      case 'MemberExpression': {
        evalExprTaint(node, scope, true)
        const key = getMemberKey(node, scope)
        if (
          (key === null || (key === 'custom' && !calledMembers.has(node))) &&
          isRuleExpression(node.object, scope)
        ) {
          reportDetachedCustom(node)
        }
        break
      }
      case 'CallExpression':
        calledMembers.add(unwrapExpression(node.callee))
        evaluateCall(node, scope, true)
        break
      case 'TaggedTemplateExpression':
        evaluateTaggedTemplate(node, scope, true)
        break
      case 'NewExpression': {
        for (const arg of node.arguments) {
          const expr = arg.type === 'SpreadElement' ? arg.argument : arg
          if (evalExprTaint(expr, scope, false)) {
            const calleeLabel = formatSnippet(analysis, node.callee)
            addIssue({
              kind: 'context-escape',
              node,
              bindingName: calleeLabel,
              reason: `passes ${options.contextLabel} to 'new ${calleeLabel}()', which cannot be analyzed for 'currentUser' access`,
            })
          }
        }
        break
      }
      // None of these is followed to where the value is used
      case 'MethodDefinition':
      case 'PropertyDefinition':
      case 'ThrowStatement':
      case 'YieldExpression': {
        const value = 'value' in node ? node.value : node.argument
        if (value && evalExprTaint(value, scope, false)) {
          const label = formatSnippet(analysis, node)
          addIssue({
            kind: 'context-escape',
            node,
            bindingName: label,
            reason: `hands out ${options.contextLabel} in '${label}', which cannot be analyzed for 'currentUser' access`,
          })
        }
        break
      }
      case 'BinaryExpression': {
        if (node.operator === 'in') {
          const rightTaint = evalExprTaint(node.right, scope, false)
          if (rightTaint?.kind === 'direct') {
            const key = getStaticStringFromExpr(node.left, analysis, scope)
            if (key === 'currentUser') {
              addIssue({
                kind: 'currentUser-read',
                node,
                bindingName: 'currentUser',
                reason: `checks 'currentUser' in ${options.contextLabel}`,
              })
            } else if (key === null) {
              addIssue({
                kind: 'context-escape',
                node,
                bindingName: formatSnippet(analysis, node),
                reason: `checks a dynamic key in ${options.contextLabel}`,
              })
            }
          }
        }
        break
      }
      case 'ForInStatement': {
        const rightTaint = evalExprTaint(node.right, scope, false)
        if (rightTaint?.kind === 'direct') {
          addIssue({
            kind: 'context-escape',
            node,
            bindingName: formatSnippet(analysis, node.right),
            reason: `enumerates keys of ${options.contextLabel} with 'for...in'`,
          })
        }
        break
      }
      case 'ReturnStatement': {
        // Only direct returns of `fn` (not nested functions) contribute to `fn`'s return taint
        if (node.argument && isDirectReturnOfFn(node, fn, analysis)) {
          const t = evalExprTaint(node.argument, scope, false)
          if (t) {
            if (isTopLevelCallback) {
              addIssue({
                kind: 'context-escape',
                node,
                bindingName: formatSnippet(analysis, node.argument),
                reason: `returns ${options.contextLabel} from callback`,
              })
            } else {
              returnTaint = mergeTaint(returnTaint, t)
            }
          }
        }
        break
      }
      default:
        break
    }

    getChildNodes(node).forEach(checkNode)
  }

  fn.params.forEach(checkNode)
  if (fn.type === 'ArrowFunctionExpression' && fn.expression) {
    const t = evalExprTaint(fn.body, fnScope, false)
    if (t) {
      if (isTopLevelCallback) {
        addIssue({
          kind: 'context-escape',
          node: fn.body,
          bindingName: formatSnippet(analysis, fn.body),
          reason: `returns ${options.contextLabel} from callback`,
        })
      } else {
        returnTaint = mergeTaint(returnTaint, t)
      }
    }
    checkNode(fn.body)
  } else if (fn.body) {
    checkNode(fn.body)
  }

  activeCalls.delete(callKey)
  return {issues, returnTaint}
}

function isDirectReturnOfFn(
  returnNode: Node,
  fn: ResolvedFunction['fn'],
  analysis: ModuleScopeAnalysis,
): boolean {
  let curr: LexicalScope | null = analysis.nodeToScope.get(returnNode) ?? null
  while (curr) {
    if (curr.kind === 'function') {
      return curr.node === fn
    }
    curr = curr.parent
  }
  return false
}

/**
 * Checks a `validation`, `validation-item`, or `slug.options.isUnique` callback for any read of
 * `currentUser` from its context (directly, through aliases/destructuring/rest params, or through
 * local/imported helpers) and for any escape of context to unanalyzable code.
 */
export function findValidationContextCurrentUserIssues(params: {
  callbackNode: Node
  kind: 'validation' | 'validation-item' | 'slug-isUnique'
  analysis: ModuleScopeAnalysis
  readImportedModule?: ReadImportedModule
}): ContextCurrentUserIssue[] {
  const {callbackNode, kind, analysis, readImportedModule} = params
  const scope = analysis.nodeToScope.get(callbackNode) ?? analysis.moduleScope
  const analysisCache = new Map<string, ModuleScopeAnalysis>([[analysis.filePath, analysis]])
  const options: AnalyzerOptions = {
    readImportedModule,
    contextLabel: 'validation context',
  }

  const targets = resolveTargetFunctions(
    callbackNode,
    analysis,
    scope,
    readImportedModule,
    analysisCache,
  )

  if (!targets || targets.length === 0) {
    const label = formatSnippet(analysis, callbackNode)
    return [
      {
        kind: 'context-escape',
        node: callbackNode,
        bindingName: label,
        reason: `delegates to '${label}', which cannot be analyzed for 'currentUser' access`,
      },
    ]
  }

  const issues: ContextCurrentUserIssue[] = []
  const isValidation = kind === 'validation' || kind === 'validation-item'
  const ruleParamIndices = isValidation ? new Set([0]) : new Set<number>()
  const paramTaints = new Map<number, ContextTaint>([[1, DIRECT_TAINT]])

  for (const target of targets) {
    const res = analyzeFunctionForContextCurrentUser({
      fn: target.fn,
      analysis: target.analysis,
      paramTaints,
      ruleParamIndices,
      options,
      analysisCache,
      activeCalls: new Set(),
      isTopLevelCallback: true,
    })
    for (const issue of res.issues) {
      const isSameFile = target.analysis.filePath === analysis.filePath
      issues.push({
        kind: issue.kind,
        node: isSameFile ? issue.node : callbackNode,
        bindingName: issue.bindingName,
        reason: target.originLabel ? `${issue.reason} (via ${target.originLabel})` : issue.reason,
      })
    }
  }
  if (issues.length > 0) return issues
  const mention = findUntrackedCurrentUserRead(callbackNode, analysis, options)
  return mention ? [mention] : []
}

/** Catches reads that the context tracking lost sight of. */
function findUntrackedCurrentUserRead(
  root: Node,
  analysis: ModuleScopeAnalysis,
  options: AnalyzerOptions,
): ContextCurrentUserIssue | null {
  const mention = findCurrentUserMention(root, analysis, {
    readImportedModule: options.readImportedModule,
    isHiddenCallback: options.contextLabel === 'hidden context',
  })
  if (!mention) return null
  const label = formatSnippet(mention.analysis, mention.node)
  const isSameFile = mention.analysis.filePath === analysis.filePath
  return {
    kind: 'currentUser-read',
    node: isSameFile ? mention.node : root,
    bindingName: 'currentUser',
    reason: `uses 'currentUser' in '${label}', which may come from ${options.contextLabel}`,
  }
}

/**
 * Checks a schema `hidden` property value (evaluated by `@sanity/validation`) for `currentUser`
 * reads or context escapes. Pure boolean expressions return `null`.
 */
export function findHiddenContextCurrentUserIssue(params: {
  valueNode: Node
  analysis: ModuleScopeAnalysis
  readImportedModule?: ReadImportedModule
}): ContextCurrentUserIssue | null {
  const {valueNode, analysis, readImportedModule} = params
  const scope = analysis.nodeToScope.get(valueNode) ?? analysis.moduleScope
  const analysisCache = new Map<string, ModuleScopeAnalysis>([[analysis.filePath, analysis]])
  const options: AnalyzerOptions = {
    readImportedModule,
    contextLabel: 'hidden context',
  }

  const resolver = new ValueResolver(analysis, readImportedModule)

  function inspectHiddenExpr(expr: Node, exprScope: LexicalScope): ContextCurrentUserIssue | null {
    const unwrapped = unwrapExpression(expr)
    if (resolver.isPlainValue(unwrapped, analysis)) return null

    if (unwrapped.type === 'ConditionalExpression') {
      return (
        inspectHiddenExpr(unwrapped.consequent, exprScope) ??
        inspectHiddenExpr(unwrapped.alternate, exprScope)
      )
    }

    if (unwrapped.type === 'LogicalExpression') {
      return (
        inspectHiddenExpr(unwrapped.left, exprScope) ??
        inspectHiddenExpr(unwrapped.right, exprScope)
      )
    }

    const targets = resolveTargetFunctions(
      unwrapped,
      analysis,
      exprScope,
      readImportedModule,
      analysisCache,
    )

    if (!targets || targets.length === 0) {
      const label = formatSnippet(analysis, unwrapped)
      return {
        kind: 'context-escape',
        node: unwrapped,
        bindingName: label,
        reason: `uses '${label}', which cannot be analyzed for 'currentUser' access`,
      }
    }

    for (const target of targets) {
      const res = analyzeFunctionForContextCurrentUser({
        fn: target.fn,
        analysis: target.analysis,
        paramTaints: new Map([[0, DIRECT_TAINT]]),
        ruleParamIndices: new Set(),
        options,
        analysisCache,
        activeCalls: new Set(),
        isTopLevelCallback: true,
      })
      if (res.issues.length > 0) {
        const first = res.issues[0]
        const isSameFile = target.analysis.filePath === analysis.filePath
        return {
          kind: first.kind,
          node: isSameFile ? first.node : unwrapped,
          bindingName: first.bindingName,
          reason: target.originLabel ? `${first.reason} (via ${target.originLabel})` : first.reason,
        }
      }
    }
    return null
  }

  return (
    inspectHiddenExpr(valueNode, scope) ??
    findUntrackedCurrentUserRead(valueNode, analysis, options)
  )
}
