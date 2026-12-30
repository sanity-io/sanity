import {type ArrowFunctionExpression, type Function as OxcFunction, type Node} from 'oxc-parser'

import {getChildNodes, getMemberName, getParameters, isFunctionNode} from './astNodes'
import {getMutationSites, type MutationSite} from './changedBindings'
import {findCurrentUserMention, usesThis} from './currentUserMention'
import {isOpaquePackage, RULE_CALLBACK_METHODS} from './globals'
import {getThisContexts, type ReadImportedModule, ValueResolver} from './resolveValue'
import {
  analyzeModuleScope,
  extractPatternBindingNodes,
  getExportName,
  getPatternTargets,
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
  /** The arguments that `.bind(thisArg, …)` puts before the ones of the call. */
  bound?: {args: Node[]; analysis: ModuleScopeAnalysis}
}

/** What each expression resolved to so far, by position. */
type SeenExpressions = Map<string, ResolvedFunction[] | null>

/** A callee that can be more functions than this is refused. */
const MAX_TARGET_FUNCTIONS = 64

interface AnalyzerOptions {
  readImportedModule?: ReadImportedModule
  contextLabel: 'validation context' | 'hidden context'
}

const DIRECT_TAINT: ContextTaint = {kind: 'direct'}
const UNKNOWN_CONTAINER_TAINT: ContextTaint = {kind: 'container', keys: null}
/** The context, or something that holds it at any depth. */
const ANY_TAINT: ContextTaint = {kind: 'direct', keys: null}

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

/** Array methods that move the items of the array itself. */
const ARRAY_MOVE_METHODS = new Set(['copyWithin', 'reverse', 'shift', 'sort', 'splice', 'unshift'])

/** Array methods that call a comparator with two of the items. */
const ARRAY_SORT_METHODS = new Set(['sort', 'toSorted'])

const PROPERTY_CHECKS = new Set(['hasOwnProperty', 'propertyIsEnumerable'])

/** Object methods whose result says nothing about the fields of the object. */
const STRING_METHODS = new Set(['toLocaleString', 'toString'])

/** The functions that the validation, `isUnique` and `hidden` contexts have themselves. */
const CONTEXT_METHODS = new Set(['defaultIsUnique', 'getClient', 'getDocumentExists'])

/** Array methods that return a new or the same list of the items. */
const ARRAY_COPY_METHODS = new Set([
  'concat',
  'copyWithin',
  'entries',
  'fill',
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

function getArgument(arg: Node): Node {
  return arg.type === 'SpreadElement' ? arg.argument : arg
}

/** Methods of the rule builder that return something else than a rule. */
const RULE_VALUE_METHODS = new Set(['isRequired', 'valueOfField'])

/** Methods of the rule builder that get no callback, for a value that only may be the builder. */
const RULE_METHODS = new Set([
  ...RULE_VALUE_METHODS,
  'all',
  'either',
  'error',
  'greaterThan',
  'info',
  'length',
  'lessThan',
  'max',
  'merge',
  'min',
  'precision',
  'regex',
  'uri',
  'warning',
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
  if (taint.keys === null) return ANY_TAINT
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

/** What property `key` holds, or any property when `key` is `null`. */
function getPropertyTaint(taint: ContextTaint, key: string | null): ContextTaint | null {
  // Other properties of the context are safe (document, parent, hidden, path, getClient, etc.)
  if (taint.kind === 'direct') return key === null ? null : getNestedTaint(taint, key)
  if (key === null || taint.keys === null) return unionContainerValues(taint)
  return taint.keys.get(key) ?? null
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
  seenExprs: SeenExpressions = new Map(),
): ResolvedFunction[] | null {
  const target = unwrapExpression(expr)
  const key = `${analysis.filePath}:${target.start}:${target.end}`
  const seen = seenExprs.get(key)
  if (seen !== undefined) return seen
  // An expression that leads back to itself adds nothing
  seenExprs.set(key, [])
  const resolved = resolveUnseenTargetFunctions(
    target,
    analysis,
    scope,
    readImportedModule,
    analysisCache,
    seenExprs,
  )
  const result = resolved && uniqueFunctions(resolved)
  seenExprs.set(key, result)
  return result
}

/** The same function once, or `null` when there are too many to analyze. */
function uniqueFunctions(functions: ResolvedFunction[]): ResolvedFunction[] | null {
  const unique = new Map<string, ResolvedFunction>()
  for (const item of functions) {
    const {analysis, fn, bound} = item
    const args = bound && [bound.analysis.filePath, ...bound.args.map((arg) => arg.start)]
    const key = [analysis.filePath, fn.start, ...(args ?? [])].join(':')
    if (!unique.has(key)) unique.set(key, item)
  }
  return unique.size > MAX_TARGET_FUNCTIONS ? null : [...unique.values()]
}

/** The value that `key` has in a new object, or `null` when a later property may replace it. */
function getObjectMember(object: Node, key: string): Node | null {
  if (object.type !== 'ObjectExpression') return null
  for (const prop of object.properties.toReversed()) {
    if (prop.type !== 'Property') return null
    const propKey = getPatternPropertyKey(prop)
    if (propKey === key) return prop.kind === 'init' ? prop.value : null
    if (propKey === null) return null
  }
  return null
}

const mutationSites = new WeakMap<ModuleScopeAnalysis, MutationSite[]>()

/** Whether code in `analysis` may give `binding` another value for its member `key`. */
function mayReplaceMember(
  binding: ScopeBinding,
  key: string,
  analysis: ModuleScopeAnalysis,
  readImportedModule: ReadImportedModule | undefined,
): boolean {
  let sites = mutationSites.get(analysis)
  if (!sites) {
    sites = getMutationSites(analysis, readImportedModule, isOpaquePackage)
    mutationSites.set(analysis, sites)
  }
  return sites.some(
    ({node, bindings}) =>
      bindings.has(binding) && !changesOtherMember(node, binding, key, analysis),
  )
}

/** Whether `node` is an assignment such as `binding.other = 1` or `binding.cache[id] = 1`. */
function changesOtherMember(
  node: Node,
  binding: ScopeBinding,
  key: string,
  analysis: ModuleScopeAnalysis,
): boolean {
  let member: Node
  if (node.type === 'AssignmentExpression') member = unwrapExpression(node.left)
  else if (node.type === 'UpdateExpression') member = unwrapExpression(node.argument)
  else return false
  if (member.type !== 'MemberExpression') return false
  let object = unwrapExpression(member.object)
  while (object.type === 'MemberExpression') {
    member = object
    object = unwrapExpression(object.object)
  }
  const changed = getStaticMemberKey(member)
  if (changed === null || changed === key) return false
  if (object.type === 'ThisExpression') {
    return getThisContexts(analysis).byNode.get(object)?.binding === binding
  }
  if (object.type !== 'Identifier') return false
  return (
    resolveBinding(analysis.nodeToScope.get(object) ?? analysis.moduleScope, object.name) ===
    binding
  )
}

/** The top-level variable that `pattern` declares, when it always has its first value. */
function getStableBinding(
  pattern: Node | null,
  analysis: ModuleScopeAnalysis,
): ScopeBinding | null {
  const name = pattern?.type === 'Identifier' ? pattern.name : null
  const binding = name === null ? undefined : analysis.moduleScope.bindings.get(name)
  return binding && !binding.mutated ? binding : null
}

function resolveUnseenTargetFunctions(
  target: Node,
  analysis: ModuleScopeAnalysis,
  scope: LexicalScope,
  readImportedModule: ReadImportedModule | undefined,
  analysisCache: Map<string, ModuleScopeAnalysis>,
  seenExprs: SeenExpressions,
): ResolvedFunction[] | null {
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
    const obj = unwrapExpression(target.object)
    if (obj.type === 'Identifier') {
      const binding = resolveBinding(scope, obj.name)
      if (!binding) return null
      if (binding.kind === 'import') {
        const imp = analysis.importByLocalName.get(obj.name)
        if (!imp || !readImportedModule) return null
        if (mayReplaceMember(binding, propName, analysis, readImportedModule)) return null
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
        const value = getObjectMember(unwrapExpression(binding.declNode.init), propName)
        if (!value || mayReplaceMember(binding, propName, analysis, readImportedModule)) return null
        return resolveTargetFunctions(
          value,
          analysis,
          binding.scope,
          readImportedModule,
          analysisCache,
          seenExprs,
        )
      }
    }
    const value = getObjectMember(obj, propName)
    if (value) {
      return resolveTargetFunctions(
        value,
        analysis,
        scope,
        readImportedModule,
        analysisCache,
        seenExprs,
      )
    }
    return null
  }

  if (target.type === 'CallExpression') {
    const callee = unwrapExpression(target.callee)
    if (callee.type === 'MemberExpression' && getStaticMemberKey(callee) === 'bind') {
      const args = target.arguments.slice(1)
      if (args.some((arg) => arg.type === 'SpreadElement')) return null
      const functions = resolveTargetFunctions(
        callee.object,
        analysis,
        scope,
        readImportedModule,
        analysisCache,
        seenExprs,
      )
      return (
        functions?.map((item) => ({
          ...item,
          bound: {args: [...(item.bound?.args ?? []), ...args], analysis},
        })) ?? null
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
  seenExprs: SeenExpressions,
): ResolvedFunction[] | null {
  const target = readImportedModule(fromFile, specifier)
  if (!target) return null
  const targetAnalysis = getAnalysisCached(target.file, target.content, analysisCache)
  const resolveMember = (value: Node) =>
    resolveTargetFunctions(
      value,
      targetAnalysis,
      targetAnalysis.moduleScope,
      readImportedModule,
      analysisCache,
      seenExprs,
    )?.map((item) => ({
      ...item,
      originLabel: item.originLabel ?? `'${exportedName}.${memberName}' in '${specifier}'`,
    })) ?? null
  for (const decl of targetAnalysis.declarations) {
    if (!decl.exportNames.includes(exportedName)) continue
    if (decl.innerNode.type !== 'VariableDeclarator' || !decl.innerNode.init) continue
    const binding = getStableBinding(decl.innerNode.id, targetAnalysis)
    const value = getObjectMember(unwrapExpression(decl.innerNode.init), memberName)
    if (!binding || !value) return null
    if (mayReplaceMember(binding, memberName, targetAnalysis, readImportedModule)) return null
    return resolveMember(value)
  }
  if (exportedName === 'default') {
    for (const stmt of targetAnalysis.program.body) {
      if (stmt.type !== 'ExportDefaultDeclaration') continue
      const object = unwrapExpression(stmt.declaration)
      const value = getObjectMember(object, memberName)
      if (!value) continue
      // Without a name, the object can only be changed through `this` in its own methods
      const thisContexts = getThisContexts(targetAnalysis).byOwner.get(object)?.values() ?? []
      const isReplaced = [...thisContexts].some(({binding}) =>
        mayReplaceMember(binding, memberName, targetAnalysis, readImportedModule),
      )
      return isReplaced ? null : resolveMember(value)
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
  seenExprs: SeenExpressions,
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
    if (
      decl.innerNode.type !== 'FunctionDeclaration' &&
      decl.innerNode.type !== 'VariableDeclarator'
    ) {
      return null
    }
    if (!getStableBinding(decl.innerNode.id, targetAnalysis)) return null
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
          if (targetAnalysis.moduleScope.bindings.get(localName)?.mutated) return null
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

/** Moves the parameters of a call behind the ones that `.bind()` already filled. */
function shiftParameters(
  {bound}: ResolvedFunction,
  taints: Map<number, ContextTaint>,
  ruleIndices: Set<number>,
): {paramTaints: Map<number, ContextTaint>; ruleParamIndices: Set<number>} {
  const offset = bound?.args.length ?? 0
  return {
    paramTaints: new Map([...taints].map(([index, taint]) => [index + offset, taint])),
    ruleParamIndices: new Set([...ruleIndices].map((index) => index + offset)),
  }
}

interface AnalyzeFunctionParams {
  fn: ResolvedFunction['fn']
  analysis: ModuleScopeAnalysis
  paramTaints: Map<number, ContextTaint>
  ruleParamIndices: Set<number>
  options: AnalyzerOptions
  analysisCache: Map<string, ModuleScopeAnalysis>
  calls: AnalyzedCalls
  isTopLevelCallback: boolean
  inheritedBindingTaints?: ReadonlyMap<ScopeBinding, ContextTaint>
  /** What `arguments` holds in an arrow function, which is that of the function around it. */
  outerArguments?: FunctionArguments
}

interface FunctionArguments {
  taint: ContextTaint | null
  ruleIndices: ReadonlySet<number>
}

interface FunctionAnalysisResult {
  issues: ContextCurrentUserIssue[]
  returnTaint: ContextTaint | null
}

/** What is known about the functions that one callback calls, so that each is analyzed once. */
class AnalyzedCalls {
  readonly results = new Map<string, FunctionAnalysisResult>()
  readonly active = new Set<string>()
  /** Active calls that a recursive call led back to. Results in between are not final. */
  recursive = new Set<string>()
  /** What the active calls are known to return so far, for recursive calls. */
  readonly returned = new Map<string, ContextTaint>()
  readonly #bindingIds = new Map<ScopeBinding, number>()

  getSignature(taints: ReadonlyMap<ScopeBinding, ContextTaint> | undefined): string {
    return [...(taints ?? [])]
      .map(([binding, taint]) => {
        const id = this.#bindingIds.get(binding) ?? this.#bindingIds.size
        this.#bindingIds.set(binding, id)
        return `${id}=${taintSignature(taint)}`
      })
      .toSorted()
      .join(';')
  }
}

/** How often a recursive function is analyzed before it counts as returning context everywhere. */
const MAX_RECURSIVE_PASSES = 12

function analyzeFunctionForContextCurrentUser(
  params: AnalyzeFunctionParams,
): FunctionAnalysisResult {
  const {fn, analysis, paramTaints, ruleParamIndices, calls, isTopLevelCallback} = params
  const paramSig = [...paramTaints.entries()]
    .toSorted(([a], [b]) => a - b)
    .map(([i, t]) => `${i}=${taintSignature(t)}`)
    .join(';')
  const ruleSig = [...ruleParamIndices].toSorted((a, b) => a - b).join(',')
  const callKey = `${analysis.filePath}:${fn.start}:${fn.end}|${paramSig}|R:${ruleSig}`
  if (calls.active.has(callKey)) {
    calls.recursive.add(callKey)
    return {issues: [], returnTaint: calls.returned.get(callKey) ?? null}
  }
  const inheritedSig = calls.getSignature(params.inheritedBindingTaints)
  const {taint: outerTaint, ruleIndices: outerRules = []} = params.outerArguments ?? {}
  const outerSig = `${outerTaint && taintSignature(outerTaint)}R:${[...outerRules].join(',')}`
  const resultKey = `${callKey}|${isTopLevelCallback}|${inheritedSig}|${outerSig}`
  const known = calls.results.get(resultKey)
  if (known) return known

  const outerRecursive = calls.recursive
  calls.recursive = new Set()
  calls.active.add(callKey)
  let result = analyzeFunctionBody(params)
  // Its own recursive calls return the same, which can lead to more reads and returns
  for (let pass = 1; calls.recursive.has(callKey); pass++) {
    const before = calls.returned.get(callKey)
    const returned = limitTaintDepth(mergeTaint(before ?? null, result.returnTaint))
    if (!returned || taintEquals(before, returned)) break
    const isLastPass = pass === MAX_RECURSIVE_PASSES
    calls.returned.set(callKey, isLastPass ? ANY_TAINT : returned)
    result = analyzeFunctionBody(params)
    if (isLastPass) break
  }
  calls.active.delete(callKey)
  calls.returned.delete(callKey)
  calls.recursive.delete(callKey)
  if (calls.recursive.size === 0) calls.results.set(resultKey, result)
  calls.recursive.forEach((key) => outerRecursive.add(key))
  calls.recursive = outerRecursive
  return result
}

function analyzeFunctionBody(params: AnalyzeFunctionParams): FunctionAnalysisResult {
  const {
    fn,
    analysis,
    paramTaints,
    ruleParamIndices,
    options,
    analysisCache,
    calls,
    isTopLevelCallback,
    inheritedBindingTaints,
    outerArguments,
  } = params

  const fnScope = analysis.nodeToScope.get(fn) ?? analysis.moduleScope
  const bindingTaints = new Map<ScopeBinding, ContextTaint>(inheritedBindingTaints)
  const ruleBindings = new Set<ScopeBinding>()
  const ruleRestBindings = new Map<ScopeBinding, number>()
  // Variables with a value that holds the rule builder, such as `{rule}` or `[rule]`
  const ruleHolders = new Set<ScopeBinding>()
  const defaultIsUniqueBindings = new Set<ScopeBinding>()
  const issues: ContextCurrentUserIssue[] = []
  const seenIssueKeys = new Set<string>()
  // What each function inside `fn` returns, collected while its body is walked as part of `fn`
  const closureReturns = new Map<Node, ContextTaint>()
  let taintVersion = 0

  const isArrow = fn.type === 'ArrowFunctionExpression'
  const argumentsTaint = isArrow
    ? (outerArguments?.taint ?? null)
    : paramTaints.size > 0
      ? ({
          kind: 'container',
          keys: new Map([...paramTaints].map(([index, taint]) => [String(index), taint])),
        } satisfies ContextTaint)
      : null
  const argumentsRuleIndices = isArrow ? outerArguments?.ruleIndices : ruleParamIndices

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

  let resolver: ValueResolver | undefined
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
            if (bindPattern(prop.value, ANY_TAINT, scope, reportErrors)) changed = true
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
            if (bindPattern(el, ANY_TAINT, scope, reportErrors)) changed = true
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
          if (obj.name === 'arguments' && argumentsRuleIndices?.has(Number(key))) {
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
        return (
          !RULE_VALUE_METHODS.has(getMemberKey(callee, scope) ?? '') &&
          isRuleExpression(callee.object, scope)
        )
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

  /** Whether `expr` is the rule builder, or may be a value that holds it. */
  function holdsRule(expr: Node, scope: LexicalScope): boolean {
    const target = unwrapExpression(expr)
    if (isRuleExpression(target, scope)) return true
    const holds = (node: Node | null) => node !== null && holdsRule(node, scope)
    switch (target.type) {
      case 'Identifier': {
        const binding = resolveBinding(scope, target.name)
        if (!binding) return target.name === 'arguments' && Boolean(argumentsRuleIndices?.size)
        return ruleHolders.has(binding) || ruleRestBindings.has(binding)
      }
      case 'ArrayExpression':
        return target.elements.some(holds)
      case 'ObjectExpression':
        return target.properties.some((prop) =>
          holds(prop.type === 'SpreadElement' ? prop : prop.value),
        )
      case 'SpreadElement':
      case 'AwaitExpression':
        return holds(target.argument)
      case 'ChainExpression':
        return holds(target.expression)
      case 'ConditionalExpression':
        return holds(target.consequent) || holds(target.alternate)
      case 'LogicalExpression':
        return holds(target.left) || holds(target.right)
      case 'SequenceExpression':
        return holds(target.expressions.at(-1) ?? null)
      case 'AssignmentExpression':
        return holds(target.right)
      case 'MemberExpression': {
        const key = getMemberKey(target, scope)
        if (key === 'length' || !holds(target.object)) return false
        const object = unwrapExpression(target.object)
        const binding = object.type === 'Identifier' ? resolveBinding(scope, object.name) : null
        const isArguments = object.type === 'Identifier' && object.name === 'arguments' && !binding
        // Which of these are the rule is known, see `isRuleExpression`
        const hasKnownItems = isArguments || (binding !== null && ruleRestBindings.has(binding))
        return !hasKnownItems || key === null || !/^\d+$/.test(key)
      }
      case 'CallExpression': {
        const callee = unwrapExpression(target.callee)
        if (
          callee.type === 'MemberExpression' &&
          RULE_VALUE_METHODS.has(getMemberKey(callee, scope) ?? '') &&
          (isAlwaysRule(callee.object, scope) || isMethodOfNamedRule(callee, scope))
        ) {
          return false
        }
        if (target.arguments.some(holds)) return true
        return callee.type === 'MemberExpression' && holds(callee.object)
      }
      case 'NewExpression':
        return target.arguments.some(holds)
      default:
        return false
    }
  }

  /** Whether `callee` looks like `max` of the rule in `box.rule.max(box.max)`. */
  function isMethodOfHeldRule(
    callee: Extract<Node, {type: 'MemberExpression'}>,
    scope: LexicalScope,
  ): boolean {
    const method = getMemberKey(callee, scope)
    if (method === null || !RULE_METHODS.has(method) || !holdsRule(callee.object, scope)) {
      return false
    }
    return !resolveTargetFunctions(
      callee,
      analysis,
      scope,
      options.readImportedModule,
      analysisCache,
    )?.length
  }

  /** The same for `rule` in `({rule}) => …` or `box.rule`, but not for `box` or a condition. */
  function isMethodOfNamedRule(
    callee: Extract<Node, {type: 'MemberExpression'}>,
    scope: LexicalScope,
  ): boolean {
    const object = unwrapExpression(callee.object)
    return (
      ['Identifier', 'MemberExpression'].includes(object.type) &&
      !isPlainObject(object, scope) &&
      isMethodOfHeldRule(callee, scope)
    )
  }

  /** Marks the variables in `pattern`, or the one it stores to, as holding the rule builder. */
  function bindRuleHolder(pattern: Node, scope: LexicalScope): boolean {
    let added = false
    for (const target of getPatternTargets(pattern)) {
      let root = unwrapExpression(target)
      while (root.type === 'MemberExpression') root = unwrapExpression(root.object)
      const binding = root.type === 'Identifier' ? resolveBinding(scope, root.name) : null
      if (!binding || ruleBindings.has(binding) || ruleHolders.has(binding)) continue
      ruleHolders.add(binding)
      added = true
    }
    return added
  }

  /** Whether a condition always gives the rule builder, and not another object in some cases. */
  function isAlwaysRule(expr: Node, scope: LexicalScope): boolean {
    const target = unwrapExpression(expr)
    switch (target.type) {
      case 'ChainExpression':
        return isAlwaysRule(target.expression, scope)
      case 'CallExpression': {
        const callee = unwrapExpression(target.callee)
        return callee.type === 'MemberExpression' && isAlwaysRule(callee.object, scope)
      }
      case 'ConditionalExpression':
        return isAlwaysRule(target.consequent, scope) && isAlwaysRule(target.alternate, scope)
      case 'LogicalExpression': {
        // A rule is never falsy, and a falsy value has no methods to call
        const usesLeft = target.operator !== '&&' && isAlwaysRule(target.left, scope)
        const usesRight = isAlwaysRule(target.right, scope)
        const leftIsRule = isRuleExpression(target.left, scope)
        return usesLeft || (usesRight && (target.operator === '&&' || leftIsRule))
      }
      case 'SequenceExpression': {
        const last = target.expressions.at(-1)
        return last !== undefined && isAlwaysRule(last, scope)
      }
      default:
        return isRuleExpression(target, scope)
    }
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

  // Once `rule.custom` or `rule.media` is stored under another name, its calls no longer show that they take a rule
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
      return key === null || RULE_CALLBACK_METHODS.has(key)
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
    return !resolveBinding(scope, 'arguments') && sharesArguments(scope)
  }

  /** Whether `arguments` in `scope` is that of `fn`, without a function of its own in between. */
  function sharesArguments(scope: LexicalScope): boolean {
    let curr: LexicalScope | null = scope
    while (curr && curr.node !== fn) {
      if (curr.kind === 'function' && curr.node.type !== 'ArrowFunctionExpression') {
        return false
      }
      curr = curr.parent
    }
    return true
  }

  function isNestedInFn(target: ResolvedFunction): boolean {
    return (
      target.analysis.filePath === analysis.filePath &&
      target.fn.start >= fn.start &&
      target.fn.end <= fn.end
    )
  }

  /** What `target` can use from `fn` when it is declared inside it. */
  function getOuterValues(
    target: ResolvedFunction,
  ): Pick<AnalyzeFunctionParams, 'inheritedBindingTaints' | 'outerArguments'> {
    if (!isNestedInFn(target)) return {}
    return {
      inheritedBindingTaints: bindingTaints,
      outerArguments: sharesArguments(getScope(target.fn))
        ? {taint: argumentsTaint, ruleIndices: argumentsRuleIndices ?? new Set()}
        : undefined,
    }
  }

  function collectCallArgTaints(
    args: (Node | null)[],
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
      if (!arg) {
        offset++
      } else if (arg.type === 'SpreadElement') {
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
        const isRule = holdsRule(arg.argument, scope)
        if (isRule) ruleArgIndices.add(offset)
        if (isRule || (seenSpread && t)) hasUnknownSpreadTaint = true
        seenSpread = true
        offset++
      } else {
        const t = evalExprTaint(arg, scope, reportErrors)
        const isRule = holdsRule(arg, scope)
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
  ): ContextTaint | null {
    const targets = resolveTargetFunctions(
      calleeNode,
      analysis,
      scope,
      options.readImportedModule,
      analysisCache,
    )
    const received = new Map(
      targets?.map((target) => [target, addBoundArguments(target, argTaints, ruleArgIndices)]),
    )
    // `get()` for a parameter `get` that got `() => context`, or for `makeGet(context)`
    const getHeldTaint = () => {
      if (targets?.length && targets.every(isFullyKnown)) return null
      const held = evalExprTaint(calleeNode, scope, false)
      return held?.kind === 'container' ? unionContainerValues(held) : null
    }

    const receivesContext = [...received.values()].some(
      ({paramTaints, ruleParamIndices: indices}) => paramTaints.size > 0 || indices.size > 0,
    )
    if (
      argTaints.size === 0 &&
      ruleArgIndices.size === 0 &&
      !hasUnknownSpreadTaint &&
      !receivesContext
    ) {
      // A local closure inside `fn` can capture and return `context` without taking it as an arg
      const returned = targets?.reduce<ContextTaint | null>(
        (taint, target) => mergeTaint(taint, closureReturns.get(target.fn) ?? null),
        null,
      )
      return mergeTaint(returned ?? null, getHeldTaint())
    }

    if (
      isDefaultIsUniqueExpr(calleeNode, scope) ||
      isGlobalConsoleCall(calleeNode, analysis, scope) ||
      isSafeGlobalCall(calleeNode, analysis, scope)
    ) {
      return null
    }

    if (!targets || targets.length === 0 || hasUnknownSpreadTaint) {
      if (reportErrors) {
        const calleeLabel = formatSnippet(analysis, calleeNode)
        addIssue({
          kind: 'context-escape',
          node: callNode,
          bindingName: calleeLabel,
          reason:
            argTaints.size > 0 || ruleArgIndices.size === 0
              ? `passes ${options.contextLabel} to '${calleeLabel}', which cannot be analyzed for 'currentUser' access`
              : `passes validation rule builder to '${calleeLabel}', which cannot be analyzed for 'currentUser' access`,
        })
      }
      return null
    }

    let returnTaint: ContextTaint | null = null
    for (const target of targets) {
      const subRes = analyzeFunctionForContextCurrentUser({
        fn: target.fn,
        analysis: target.analysis,
        ...received.get(target)!,
        options,
        analysisCache,
        calls,
        isTopLevelCallback: false,
        ...getOuterValues(target),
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
    return mergeTaint(returnTaint, getHeldTaint())
  }

  function isInsideFn({analysis: {filePath}, args}: NonNullable<ResolvedFunction['bound']>) {
    return (
      filePath === analysis.filePath &&
      args.every((arg) => arg.start >= fn.start && arg.end <= fn.end)
    )
  }

  /**
   * Whether all that `target` uses can be seen from `fn`. The values that a function from another
   * function captured, or was bound to there, are not known here.
   */
  function isFullyKnown(target: ResolvedFunction): boolean {
    if (target.bound && !isInsideFn(target.bound)) return false
    const scope = target.analysis.nodeToScope.get(target.fn)
    return isNestedInFn(target) || scope?.parent === target.analysis.moduleScope
  }

  /** What the parameters of `target` get, with the arguments of a `.bind()` in front. */
  function addBoundArguments(
    target: ResolvedFunction,
    argTaints: Map<number, ContextTaint>,
    ruleArgIndices: Set<number>,
  ): {paramTaints: Map<number, ContextTaint>; ruleParamIndices: Set<number>} {
    const shifted = shiftParameters(target, argTaints, ruleArgIndices)
    if (!target.bound || !isInsideFn(target.bound)) return shifted
    target.bound.args.forEach((arg, index) => {
      const taint = evalExprTaint(arg, getScope(arg), false)
      if (taint) shifted.paramTaints.set(index, taint)
      if (holdsRule(arg, getScope(arg))) shifted.ruleParamIndices.add(index)
    })
    return shifted
  }

  /**
   * The variables that show a value stored in a member of `binding`, or `null` when the object may
   * come from somewhere else, such as a parameter.
   */
  function getStoreTargets(binding: ScopeBinding): ScopeBinding[] | null {
    const targets: ScopeBinding[] = []
    let current: ScopeBinding | null = binding
    while (current && !targets.includes(current)) {
      const {declNode, mutated, scope}: ScopeBinding = current
      if (mutated || !isScopeInsideNode(scope, fn)) return null
      if (declNode.type !== 'VariableDeclarator' || declNode.id.type !== 'Identifier') return null
      targets.push(current)
      const init: Node | null = declNode.init && unwrapExpression(declNode.init)
      if (!init) return null
      if (isNewObject(init, scope)) return targets
      current = init.type === 'Identifier' ? resolveBinding(scope, init.name) : null
    }
    return null
  }

  function isNewObject(node: Node, scope: LexicalScope): boolean {
    if (['ArrayExpression', 'NewExpression', 'ObjectExpression'].includes(node.type)) return true
    if (node.type !== 'CallExpression' || !isObjectAssign(node, scope)) return false
    const [target] = node.arguments
    return isNewObject(unwrapExpression(target), scope)
  }

  function isObjectAssign(
    node: Extract<Node, {type: 'CallExpression'}>,
    scope: LexicalScope,
  ): boolean {
    const callee = unwrapExpression(node.callee)
    if (callee.type !== 'MemberExpression' || getStaticMemberKey(callee) !== 'assign') return false
    const receiver = unwrapExpression(callee.object)
    return (
      node.arguments.length > 0 &&
      receiver.type === 'Identifier' &&
      receiver.name === 'Object' &&
      !resolveBinding(scope, 'Object')
    )
  }

  /** Whether `node` is a new object that is not a list, or a variable that starts as one. */
  function isPlainObject(node: Node, scope: LexicalScope): boolean {
    const target = unwrapExpression(node)
    if (target.type === 'ObjectExpression') return true
    if (target.type === 'NewExpression') {
      const callee = unwrapExpression(target.callee)
      const isArray = callee.type === 'Identifier' && callee.name === 'Array'
      return !isArray || resolveBinding(scope, 'Array') !== null
    }
    if (target.type === 'CallExpression' && isObjectAssign(target, scope)) {
      return isPlainObject(target.arguments[0], scope)
    }
    if (target.type !== 'Identifier') return false
    const binding = resolveBinding(scope, target.name)
    return (
      binding?.declNode.type === 'VariableDeclarator' &&
      binding.declNode.id.type === 'Identifier' &&
      binding.declNode.init !== null &&
      unwrapExpression(binding.declNode.init).type !== 'Identifier' &&
      isPlainObject(binding.declNode.init, binding.scope)
    )
  }

  function mayBeList(node: Node, taint: ContextTaint, scope: LexicalScope): boolean {
    if (taint.kind !== 'container' || isPlainObject(node, scope)) return false
    return !taint.keys || [...taint.keys.keys()].every((key) => /^\d+$/.test(key))
  }

  /** Whether the method that `callee` calls on an object that holds the context is unknown. */
  function mayPassUnknownThis(
    callee: Extract<Node, {type: 'MemberExpression'}>,
    receiver: ContextTaint,
    scope: LexicalScope,
  ): boolean {
    const method = getMemberKey(callee, scope)
    if (method !== null) {
      if (PROPERTY_CHECKS.has(method) || STRING_METHODS.has(method)) return false
      if (receiver.kind === 'direct' && CONTEXT_METHODS.has(method)) return false
      if (method in Array.prototype && mayBeList(callee.object, receiver, scope)) return false
    }
    const functions = resolveFunctions(callee, scope)
    return !functions?.length || functions.some((target) => usesThis(target.fn))
  }

  function resolveFunctions(node: Node, scope: LexicalScope, module = analysis) {
    return resolveTargetFunctions(node, module, scope, options.readImportedModule, analysisCache)
  }

  function checkUnknownThis(
    callee: Extract<Node, {type: 'MemberExpression'}>,
    receiver: ContextTaint | null,
    scope: LexicalScope,
  ): void {
    if (!receiver || !mayPassUnknownThis(callee, receiver, scope)) return
    const label = formatSnippet(analysis, callee)
    addIssue({
      kind: 'context-escape',
      node: callee,
      bindingName: label,
      reason: `passes ${options.contextLabel} as 'this' to '${label}', which cannot be analyzed for 'currentUser' access`,
    })
  }

  /** Whether calling `node` as a method may read the object it is called on. */
  function mayUseThis(node: Node, scope: LexicalScope, module = analysis): boolean {
    const functions = resolveFunctions(node, scope, module)
    if (functions) return functions.some((target) => usesThis(target.fn))
    let owner = unwrapExpression(node)
    while (owner.type === 'MemberExpression') owner = unwrapExpression(owner.object)
    if (owner.type !== 'Identifier' || resolveBinding(scope, owner.name)?.kind !== 'import') {
      return false
    }
    const source = module.importByLocalName.get(owner.name)?.importInfo.source
    return !source || !options.readImportedModule?.(module.filePath, source)
  }

  /** Whether `node` is an object that may run code of its own on what is stored in it. */
  function hasMethodUsingThis(node: Node, module = analysis, seen = new Set<Node>()): boolean {
    const target = unwrapExpression(node)
    if (seen.has(target)) return false
    seen.add(target)
    const scope = module.nodeToScope.get(target) ?? module.moduleScope
    if (target.type === 'CallExpression' && isObjectAssign(target, scope)) {
      return target.arguments.some((arg) => hasMethodUsingThis(getArgument(arg), module, seen))
    }
    resolver ??= new ValueResolver(analysis, options.readImportedModule)
    return resolver.resolve(target, module).some((value) => {
      // An instance has the getters, setters and methods of its class
      if (value.kind === 'instance' || value.kind === 'external') return true
      if (value.kind !== 'object') return false
      const {node: object, analysis: owner} = value
      const objectScope = owner.nodeToScope.get(object) ?? owner.moduleScope
      return object.properties.some((prop) => {
        if (prop.type === 'SpreadElement') return hasMethodUsingThis(prop.argument, owner, seen)
        const setsPrototype =
          !prop.computed && !prop.shorthand && !prop.method && getMemberName(prop) === '__proto__'
        return setsPrototype || prop.kind === 'set' || mayUseThis(prop.value, objectScope, owner)
      })
    })
  }

  function reportMethodUsingThis(node: Node): void {
    const label = formatSnippet(analysis, node)
    addIssue({
      kind: 'context-escape',
      node,
      bindingName: label,
      reason: `keeps ${options.contextLabel} in an object whose methods may read it through 'this' in '${label}'`,
    })
  }

  /** `() => context` holds the context for whoever gets to call it. */
  function getClosureTaint(closure: Node): ContextTaint | null {
    return closureReturns.has(closure) ? UNKNOWN_CONTAINER_TAINT : null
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
      case 'AssignmentExpression': {
        const right = evalExprTaint(target.right, scope, reportErrors)
        // `&&=` only keeps a value that is falsy, which the context never is
        const mayKeepLeft = target.operator === '||=' || target.operator === '??='
        return mayKeepLeft ? mergeTaint(evalExprTaint(target.left, scope, false), right) : right
      }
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
        }
        return getPropertyTaint(objTaint, staticKey)
      }
      case 'ObjectExpression': {
        let spreadTaint: ContextTaint | null = null
        let dynamicKeys = false
        const keys = new Map<string, ContextTaint>()
        for (const prop of target.properties) {
          if (prop.type === 'SpreadElement') {
            spreadTaint = mergeTaint(spreadTaint, evalExprTaint(prop.argument, scope, reportErrors))
          } else if (prop.type === 'Property') {
            const valTaint =
              prop.kind === 'get'
                ? (closureReturns.get(prop.value) ?? null)
                : evalExprTaint(prop.value, scope, reportErrors)
            if (!valTaint) continue
            const k =
              getPatternPropertyKey(prop) ??
              (prop.computed ? getStaticStringFromExpr(prop.key, analysis, scope) : null)
            if (k === null) {
              dynamicKeys = true
            } else {
              keys.set(k, mergeTaint(keys.get(k) ?? null, valTaint)!)
            }
          }
        }
        const ownTaint: ContextTaint | null = dynamicKeys
          ? UNKNOWN_CONTAINER_TAINT
          : keys.size > 0
            ? {kind: 'container', keys}
            : null
        return limitTaintDepth(mergeTaint(spreadTaint, ownTaint))
      }
      case 'ArrayExpression': {
        let dynamicKeys = false
        const keys = new Map<string, ContextTaint>()
        // The index of an item after a spread is unknown
        let seenSpread = false
        target.elements.forEach((el, idx) => {
          if (!el) return
          const isSpread = el.type === 'SpreadElement'
          const t = evalExprTaint(isSpread ? el.argument : el, scope, reportErrors)
          if (isSpread) seenSpread = true
          if (t && seenSpread) dynamicKeys = true
          else if (t) keys.set(String(idx), t)
        })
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
    const tag = unwrapExpression(node.tag)
    if (reportErrors && tag.type === 'MemberExpression') {
      checkUnknownThis(tag, evalExprTaint(tag.object, scope, false), scope)
    }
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

    // 1. `<rule>.custom(fn)` or `<rule>.media(fn)` — analyze `fn` with param 1 as `context`! A `.custom()` on a receiver
    // that is not recognized as the rule builder (e.g. `[rule].map((r) => r.custom(fn))`) is
    // analyzed the same way.
    const callbackMethod = callee.type === 'MemberExpression' ? getMemberKey(callee, scope) : null
    if (
      callee.type === 'MemberExpression' &&
      callbackMethod !== null &&
      RULE_CALLBACK_METHODS.has(callbackMethod) &&
      node.arguments.length >= 1
    ) {
      const customArg = node.arguments[0]
      // The rule builder has no use for the context, so then it is a method of something else
      const {argTaints, hasUnknownSpreadTaint} = collectCallArgTaints(
        node.arguments,
        scope,
        reportErrors,
      )
      const receivesContext = argTaints.size > 0 || hasUnknownSpreadTaint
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
          if (!receivesContext) return null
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
            const subRes = analyzeFunctionForContextCurrentUser({
              fn: target.fn,
              analysis: target.analysis,
              ...addBoundArguments(target, new Map([[1, DIRECT_TAINT]]), new Set()),
              options,
              analysisCache,
              calls,
              isTopLevelCallback: true,
              ...getOuterValues(target),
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
          if (!receivesContext) return null
        }
        // The receiver may be a rule that was not recognized, as in `[rule].map((r) => r.custom(fn))`
        if (options.contextLabel === 'validation context' && mayBeFunction(customArg)) {
          if (reportErrors) {
            const label = formatSnippet(analysis, customArg)
            addIssue({
              kind: 'context-escape',
              node: customArg,
              bindingName: label,
              reason: `passes '${label}' to 'Rule.${callbackMethod}()', which cannot be analyzed for 'currentUser' access`,
            })
          }
          if (!receivesContext) return null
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
      const method = getMemberKey(callee, scope)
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
          const isSpread = src.type === 'SpreadElement'
          const taint = evalExprTaint(isSpread ? src.argument : src, scope, reportErrors)
          const copied =
            isSpread && taint?.kind === 'container' ? unionContainerValues(taint) : taint
          sourceTaint = mergeTaint(sourceTaint, copied)
        }
        const [assigned] = node.arguments
        const targetTaint =
          assigned.type === 'SpreadElement' ? null : evalExprTaint(assigned, scope, reportErrors)
        if (sourceTaint) {
          const dest = unwrapExpression(node.arguments[0])
          if (dest.type === 'Identifier') {
            const destBinding = resolveBinding(scope, dest.name)
            const stores = destBinding && getStoreTargets(destBinding)
            if (stores) {
              for (const store of stores) setBindingTaint(store, sourceTaint)
            } else if (reportErrors) {
              addIssue({
                kind: 'context-escape',
                node,
                bindingName: dest.name,
                reason: `copies ${options.contextLabel} into '${dest.name}'`,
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
        }
        return mergeTaint(targetTaint, sourceTaint)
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
        const key = getStaticStringFromExpr(node.arguments[1], analysis, scope)
        if (objTaint?.kind === 'direct') {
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
        if (!objTaint || method === 'hasOwn' || key === 'currentUser') return null
        return getPropertyTaint(objTaint, key)
      }

      // `ctx.hasOwnProperty(key)` / `Object.prototype.hasOwnProperty.call(ctx, key)`
      const isBorrowed = method === 'call' && receiver.type === 'MemberExpression'
      const check = isBorrowed ? getStaticMemberKey(receiver) : getMemberKey(callee, scope)
      const [checked, checkedKey] = isBorrowed ? node.arguments : [callee.object, node.arguments[0]]
      if (
        check !== null &&
        PROPERTY_CHECKS.has(check) &&
        checked &&
        checkedKey &&
        checked.type !== 'SpreadElement' &&
        evalExprTaint(checked, scope, reportErrors)?.kind === 'direct'
      ) {
        const key =
          checkedKey.type === 'SpreadElement'
            ? null
            : getStaticStringFromExpr(checkedKey, analysis, scope)
        if (key === 'currentUser' && reportErrors) {
          addIssue({
            kind: 'currentUser-read',
            node,
            bindingName: 'currentUser',
            reason: `checks 'currentUser' on ${options.contextLabel} via '${check}'`,
          })
        } else if (key === null && reportErrors) {
          addIssue({
            kind: 'context-escape',
            node,
            bindingName: check,
            reason: `checks a dynamic property on ${options.contextLabel} via '${check}'`,
          })
        }
        return null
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
      // With more arguments it is another `apply`, such as `Reflect.apply(fn, thisArg, args)`
      const isFunctionApply = method === 'apply' && node.arguments.length <= 2
      if (method === 'call' || isFunctionApply || method === 'bind') {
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
          const returned = inspectResolvedCall(
            node,
            callee.object,
            argTaints,
            ruleArgIndices,
            hasUnknownSpreadTaint,
            scope,
            reportErrors,
          )
          return method === 'bind' && returned ? UNKNOWN_CONTAINER_TAINT : returned
        }
        // `.apply(thisArg, argsArray)`
        const secondArg = node.arguments[1]
        if (secondArg && secondArg.type !== 'SpreadElement') {
          const secondUnwrapped = unwrapExpression(secondArg)
          if (secondUnwrapped.type === 'ArrayExpression') {
            const {argTaints, ruleArgIndices, hasUnknownSpreadTaint} = collectCallArgTaints(
              secondUnwrapped.elements,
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
          const passesRule = holdsRule(secondArg, scope)
          if (arrTaint?.kind === 'container' && arrTaint.keys !== null && !passesRule) {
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
          if (arrTaint || passesRule) {
            return inspectResolvedCall(
              node,
              callee.object,
              new Map(),
              new Set(passesRule && !arrTaint ? [0] : []),
              true,
              scope,
              reportErrors,
            )
          }
        }
        return null
      }

      // `[rule].map((r) => ...)`
      if (
        method !== null &&
        method in Array.prototype &&
        holdsRule(callee.object, scope) &&
        !isPlainObject(callee.object, scope)
      ) {
        const isReduce = method.startsWith('reduce')
        const isCallback = ARRAY_ITERATION_METHODS.has(method) || ARRAY_SORT_METHODS.has(method)
        const callback = isCallback ? node.arguments[0] : undefined
        if (callback) {
          const getsTwo = isReduce || ARRAY_SORT_METHODS.has(method)
          inspectResolvedCall(
            node,
            callback.type === 'SpreadElement' ? callback.argument : callback,
            new Map(),
            new Set(getsTwo ? [0, 1] : [0]),
            callback.type === 'SpreadElement',
            scope,
            reportErrors,
          )
        }
        const others = callback ? node.arguments.slice(1) : node.arguments
        if (!others.some((arg) => evalExprTaint(getArgument(arg), scope, false))) {
          if (!evalExprTaint(callee.object, scope, false)) return null
        }
      }

      // `[ctx].forEach((c) => ...)` / `arr.map((c) => ...)`
      const receiverTaint = evalExprTaint(callee.object, scope, reportErrors)
      if (
        method !== null &&
        receiverTaint?.kind === 'container' &&
        mayBeList(callee.object, receiverTaint, scope)
      ) {
        if (ARRAY_MOVE_METHODS.has(method) && receiverTaint.keys !== null) {
          const list = receiver.type === 'Identifier' ? resolveBinding(scope, receiver.name) : null
          const stores = list && getStoreTargets(list)
          stores?.forEach((store) => setBindingTaint(store, UNKNOWN_CONTAINER_TAINT))
          const isNamed = receiver.type === 'Identifier' || receiver.type === 'MemberExpression'
          if (!stores && isNamed && reportErrors) {
            const label = formatSnippet(analysis, node)
            addIssue({
              kind: 'context-escape',
              node,
              bindingName: label,
              reason: `moves ${options.contextLabel} to another index in '${label}'`,
            })
          }
        }
        const itemTaint = unionContainerValues(receiverTaint)
        const resultTaint = ARRAY_ITEM_METHODS.has(method)
          ? itemTaint
          : ARRAY_COPY_METHODS.has(method)
            ? UNKNOWN_CONTAINER_TAINT
            : null
        if (ARRAY_SORT_METHODS.has(method) && node.arguments.length >= 1) {
          const comparator = node.arguments[0]
          if (comparator.type === 'SpreadElement') return reportSpreadCall()
          const compared = new Map([
            [0, itemTaint],
            [1, itemTaint],
          ])
          inspectResolvedCall(node, comparator, compared, new Set(), false, scope, reportErrors)
        }
        if (ARRAY_ITERATION_METHODS.has(method) && node.arguments.length >= 1) {
          const cbArg = node.arguments[0]
          if (cbArg.type === 'SpreadElement') return reportSpreadCall()
          const isReduce = method.startsWith('reduce')
          const itemParamIndex = isReduce ? 1 : 0
          const callbackTaints = new Map<number, ContextTaint>([
            [itemParamIndex, itemTaint],
            [itemParamIndex + 2, receiverTaint],
          ])
          const inspectCallback = () =>
            inspectResolvedCall(node, cbArg, callbackTaints, new Set(), false, scope, reportErrors)
          // The initial value of `reduce`, or `this` in the callback of the other methods
          const second = node.arguments[1]
          const secondTaint =
            second &&
            (second.type === 'SpreadElement'
              ? evalExprTaint(second.argument, scope, reportErrors) && ANY_TAINT
              : evalExprTaint(second, scope, reportErrors))

          if (isReduce) {
            const accumulated =
              second && second.type !== 'SpreadElement'
                ? secondTaint
                : mergeTaint(itemTaint, secondTaint ?? null)
            if (accumulated) callbackTaints.set(0, accumulated)
            const returned = mergeTaint(accumulated, inspectCallback())
            // Each later call gets what the one before it returned
            if (!returned || taintEquals(accumulated ?? undefined, returned)) return returned
            callbackTaints.set(0, returned)
            const next = mergeTaint(returned, inspectCallback())
            if (!next || taintEquals(returned, next)) return next
            callbackTaints.set(0, ANY_TAINT)
            inspectCallback()
            return ANY_TAINT
          }

          if (secondTaint && reportErrors) {
            addIssue({
              kind: 'context-escape',
              node,
              bindingName: formatSnippet(analysis, callee),
              reason: `passes ${options.contextLabel} as 'this' via '.${method}()'`,
            })
          }
          const returned = inspectCallback()
          if (method === 'map' || method === 'flatMap') {
            return returned ? UNKNOWN_CONTAINER_TAINT : null
          }
          return resultTaint
        }
        if (resultTaint) return resultTaint
      }
      if (reportErrors) checkUnknownThis(callee, receiverTaint, scope)
    }

    // 3. General function call `fn(...args)`
    const {argTaints, ruleArgIndices, hasUnknownSpreadTaint} = collectCallArgTaints(
      node.arguments,
      scope,
      reportErrors,
    )
    // Calling a method ON `rule` (e.g. `rule.required()`, `rule.all([...])`, `rule.min(rule.valueOfField('x'))`):
    // Do NOT treat the rule method itself as an external function receiving `rule`.
    if (
      callee.type === 'MemberExpression' &&
      (isAlwaysRule(callee.object, scope) || isMethodOfHeldRule(callee, scope)) &&
      !node.arguments.some((arg) => evalExprTaint(getArgument(arg), scope, false))
    ) {
      return null
    }
    return inspectResolvedCall(
      node,
      callee,
      argTaints,
      ruleArgIndices,
      hasUnknownSpreadTaint,
      scope,
      reportErrors,
    )
  }

  // Bind incoming parameters (for both context taints and rule params)
  getParameters(fn).forEach((param, idx) => {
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
      } else {
        bindRuleHolder(target, fnScope)
      }
    }
  })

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
        } else if (holdsRule(node.init, scope) && bindRuleHolder(node.id, scope)) {
          changed = true
        }
      } else if (node.type === 'AssignmentExpression') {
        if (holdsRule(node.right, scope) && bindRuleHolder(node.left, scope)) changed = true
        const t = evalExprTaint(node.right, scope, false)
        if (t) {
          const lhs = unwrapExpression(node.left)
          if (lhs.type === 'MemberExpression') {
            const obj = unwrapExpression(lhs.object)
            if (obj.type === 'Identifier') {
              const objBinding = resolveBinding(scope, obj.name)
              const stores = objBinding && getStoreTargets(objBinding)
              if (stores) {
                const k = getStaticMemberKey(lhs)
                const nextTaint: ContextTaint =
                  k !== null
                    ? {kind: 'container', keys: new Map([[k, t]])}
                    : UNKNOWN_CONTAINER_TAINT
                for (const store of stores) {
                  if (setBindingTaint(store, nextTaint)) changed = true
                }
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
        if (node.type === 'CallExpression' && isObjectAssign(node, scope)) {
          const [assigned, ...sources] = node.arguments
          const copiesRule = sources.some((source) => holdsRule(source, scope))
          if (copiesRule && bindRuleHolder(getArgument(assigned), scope)) changed = true
        }
        const before = taintVersion
        evalExprTaint(node, scope, false)
        if (taintVersion !== before) changed = true
      } else if (node.type === 'ForOfStatement') {
        if (holdsRule(node.right, scope)) {
          const patterns =
            node.left.type === 'VariableDeclaration'
              ? node.left.declarations.map((decl) => decl.id)
              : [node.left]
          for (const pattern of patterns) if (bindRuleHolder(pattern, scope)) changed = true
        }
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
          const binding = node.id.type === 'Identifier' && resolveBinding(scope, node.id.name)
          // Context that is stored in the object later
          if (!t && binding && bindingTaints.has(binding) && hasMethodUsingThis(node.init)) {
            reportMethodUsingThis(node)
          }
          if (isRuleExpression(node.init, scope) && mayDetachCustom(node.id, scope)) {
            reportDetachedCustom(node)
          }
        }
        break
      case 'AssignmentExpression': {
        if (isRuleExpression(node.right, scope) && mayDetachCustom(node.left, scope)) {
          reportDetachedCustom(node)
        }
        const lhs = unwrapExpression(node.left)
        if (
          lhs.type === 'MemberExpression' &&
          evalExprTaint(lhs.object, scope, false) &&
          mayUseThis(node.right, scope)
        ) {
          reportMethodUsingThis(node)
        }
        const t = evalExprTaint(node.right, scope, false)
        if (t) {
          if (lhs.type === 'MemberExpression') {
            const obj = unwrapExpression(lhs.object)
            const objBinding = obj.type === 'Identifier' ? resolveBinding(scope, obj.name) : null
            if (!objBinding || !getStoreTargets(objBinding)) {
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
          (key === null || (RULE_CALLBACK_METHODS.has(key) && !calledMembers.has(node))) &&
          isRuleExpression(node.object, scope)
        ) {
          reportDetachedCustom(node)
        }
        break
      }
      case 'ObjectExpression':
        if (evalExprTaint(node, scope, false) && hasMethodUsingThis(node)) {
          reportMethodUsingThis(node)
        }
        break
      case 'CallExpression':
        if (
          isObjectAssign(node, scope) &&
          evalExprTaint(node, scope, false) &&
          hasMethodUsingThis(node)
        ) {
          reportMethodUsingThis(node)
        }
        calledMembers.add(unwrapExpression(node.callee))
        evaluateCall(node, scope, true)
        break
      case 'TaggedTemplateExpression':
        evaluateTaggedTemplate(node, scope, true)
        break
      case 'NewExpression': {
        if (node.arguments.some((arg) => holdsRule(arg, scope))) {
          const calleeLabel = formatSnippet(analysis, node.callee)
          addIssue({
            kind: 'context-escape',
            node,
            bindingName: calleeLabel,
            reason: `passes validation rule builder to 'new ${calleeLabel}()', which cannot be analyzed for 'currentUser' access`,
          })
        }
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
      ...shiftParameters(target, paramTaints, ruleParamIndices),
      options,
      analysisCache,
      calls: new AnalyzedCalls(),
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
        ...shiftParameters(target, new Map([[0, DIRECT_TAINT]]), new Set()),
        options,
        analysisCache,
        calls: new AnalyzedCalls(),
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
