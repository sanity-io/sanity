import {type Node} from 'oxc-parser'

import {createDiagnostic, type SiteAnalysisResult} from './analyzeClosure'
import {
  findMention,
  getMutationSites,
  type MutationSite,
  type ReadImportedModule,
} from './changedBindings'
import {
  getChildNodes,
  getMemberName,
  isExecutableStatement,
  isFunctionNode,
} from './moduleEvaluation'
import {
  collectSubtreeReferences,
  extractPatternBindingNodes,
  type ModuleDeclarationInfo,
  type ModuleScopeAnalysis,
  resolveBinding,
  type ScopeBinding,
  unwrapExpression,
} from './scope'
import {type OutlinedSite, type OutlinerDiagnostic} from './types'

interface Span {
  start: number
  end: number
}

interface Chunk {
  declarations: ModuleDeclarationInfo[]
  callbacks: Node[]
}

const READONLY_GLOBAL_CALLS = new Set<string>([
  'Array.isArray',
  'Boolean',
  'JSON.stringify',
  'Number',
  'Object.entries',
  'Object.getOwnPropertyNames',
  'Object.getPrototypeOf',
  'Object.is',
  'Object.isFrozen',
  'Object.keys',
  'Object.values',
  'String',
])

const READONLY_METHODS = new Set<string>([
  'at',
  'concat',
  'entries',
  'every',
  'filter',
  'find',
  'findIndex',
  'flat',
  'flatMap',
  'get',
  'has',
  'includes',
  'indexOf',
  'join',
  'keys',
  'lastIndexOf',
  'map',
  'reduce',
  'reduceRight',
  'slice',
  'some',
  'toReversed',
  'toSorted',
  'toSpliced',
  'toString',
  'values',
])

function isInsideSpan(node: {start: number; end: number}, span: Span): boolean {
  return node.start >= span.start && node.end <= span.end
}

function isInsideAnySpan(node: {start: number; end: number}, spans: Span[]): boolean {
  return spans.some((span) => isInsideSpan(node, span))
}

function isPrimitiveExpression(node: Node): boolean {
  const expr = unwrapExpression(node)
  if (expr.type === 'Literal') return !('regex' in expr && expr.regex)
  if (expr.type === 'TemplateLiteral') return true
  if (expr.type === 'UnaryExpression' || expr.type === 'BinaryExpression') return true
  if (
    expr.type === 'Identifier' &&
    (expr.name === 'undefined' || expr.name === 'NaN' || expr.name === 'Infinity')
  ) {
    return true
  }
  if (expr.type === 'ConditionalExpression') {
    return isPrimitiveExpression(expr.consequent) && isPrimitiveExpression(expr.alternate)
  }
  if (expr.type === 'LogicalExpression') {
    return isPrimitiveExpression(expr.left) && isPrimitiveExpression(expr.right)
  }
  if (isFunctionNode(expr)) return true
  return false
}

function isPrimitiveInitializer(decl: ModuleDeclarationInfo): boolean {
  if (decl.kind === 'function') return true
  if (decl.kind !== 'variable' || decl.innerNode.type !== 'VariableDeclarator') return false
  if (!decl.innerNode.init) return true
  return isPrimitiveExpression(decl.innerNode.init)
}

function isEagerDeclaration(decl: ModuleDeclarationInfo): boolean {
  if (decl.kind === 'function') return false
  if (decl.kind === 'enum') return true
  if (decl.kind === 'class') {
    const cls = decl.innerNode
    if (cls.type !== 'ClassDeclaration') return true
    if (cls.superClass) return true
    return cls.body.body.some(
      (member) =>
        member.type === 'StaticBlock' ||
        (member.type === 'PropertyDefinition' && member.static && member.value !== null),
    )
  }
  if (decl.innerNode.type !== 'VariableDeclarator' || !decl.innerNode.init) return false
  const init = unwrapExpression(decl.innerNode.init)
  return !isFunctionNode(init)
}

/**
 * Finds the first AST node outside `chunk` that directly reassigns a binding of `decl`
 * (`x = ...`, `x++`, `for (x of ...)`, `[x] = ...`). An ES module import cannot be assigned to.
 */
function findOutsideReassignment(
  decl: ModuleDeclarationInfo,
  chunk: Chunk,
  analysis: ModuleScopeAnalysis,
): Node | undefined {
  const targetBindings = new Set<ScopeBinding>()
  for (const name of decl.names) {
    const binding = analysis.moduleScope.bindings.get(name)
    if (binding && binding.mutated) {
      targetBindings.add(binding)
    }
  }
  if (targetBindings.size === 0) return undefined

  const chunkSpans: Span[] = [
    ...chunk.declarations.map((d) => ({start: d.innerNode.start, end: d.innerNode.end})),
    ...chunk.callbacks.map((cb) => ({start: cb.start, end: cb.end})),
  ]

  let found: Node | undefined

  function checkPattern(pattern: Node, siteNode: Node): void {
    for (const item of extractPatternBindingNodes(pattern)) {
      const scope = analysis.nodeToScope.get(item.node) ?? analysis.moduleScope
      const resolved = resolveBinding(scope, item.name)
      if (resolved && targetBindings.has(resolved)) {
        found = siteNode
        return
      }
    }
  }

  function visit(node: Node): void {
    if (found) return
    if (isInsideAnySpan(node, chunkSpans)) return

    if (node.type === 'AssignmentExpression') {
      const target = unwrapExpression(node.left)
      if (target.type !== 'MemberExpression') {
        checkPattern(target, node)
        if (found) return
      }
    } else if (node.type === 'UpdateExpression') {
      const target = unwrapExpression(node.argument)
      if (target.type === 'Identifier') {
        const scope = analysis.nodeToScope.get(target) ?? analysis.moduleScope
        const resolved = resolveBinding(scope, target.name)
        if (resolved && targetBindings.has(resolved)) {
          found = node
          return
        }
      }
    } else if (node.type === 'ForInStatement' || node.type === 'ForOfStatement') {
      if (node.left.type !== 'VariableDeclaration') {
        const target = unwrapExpression(node.left)
        if (target.type !== 'MemberExpression') {
          checkPattern(target, node)
          if (found) return
        }
      }
    }

    getChildNodes(node).forEach(visit)
  }

  visit(analysis.program)
  return found
}

function collectOutermostFunctions(node: Node, found: Node[] = []): Node[] {
  if (isFunctionNode(node)) found.push(node)
  else getChildNodes(node).forEach((child) => collectOutermostFunctions(child, found))
  return found
}

function isSourceImportName(
  name: string,
  at: Node,
  analysis: ModuleScopeAnalysis,
  readImportedModule: ReadImportedModule,
): boolean {
  const binding = resolveBinding(analysis.nodeToScope.get(at) ?? analysis.moduleScope, name)
  if (binding?.kind !== 'import') return false
  const source = analysis.importByLocalName.get(name)?.importInfo.source
  return source !== undefined && readImportedModule(analysis.filePath, source) !== undefined
}

function resolveCalledBinding(
  name: string,
  at: Node,
  analysis: ModuleScopeAnalysis,
): Node | undefined {
  const binding = resolveBinding(analysis.nodeToScope.get(at) ?? analysis.moduleScope, name)
  if (!binding || binding.kind === 'import') return undefined
  if (binding.scope === analysis.moduleScope) return analysis.declarationByName.get(name)?.innerNode
  return binding.declNode
}

/**
 * Follows `const run = configure` and `api.run` to the function or import a call actually invokes.
 * `seen` only covers this walk, so a declaration already scanned for nested calls can still be read
 * as a value.
 */
function resolveCalledValue(
  calleeNode: Node,
  analysis: ModuleScopeAnalysis,
  seen: Set<Node>,
): Node {
  const target = unwrapExpression(calleeNode)
  if (seen.has(target)) return target
  if (target.type === 'Identifier') {
    const local = resolveCalledBinding(target.name, target, analysis)
    if (
      local &&
      !seen.has(local) &&
      local.type === 'VariableDeclarator' &&
      local.init &&
      local.id.type === 'Identifier'
    ) {
      seen.add(local)
      return resolveCalledValue(local.init, analysis, seen)
    }
    return local ?? target
  }
  if (target.type === 'MemberExpression') {
    const owner = resolveCalledValue(target.object, analysis, seen)
    const name = getMemberName(target)
    if (owner.type !== 'ObjectExpression' || name === null) return target
    const member = owner.properties.find(
      (prop) => prop.type === 'Property' && getMemberName(prop) === name,
    )
    return member?.type === 'Property' ? resolveCalledValue(member.value, analysis, seen) : target
  }
  return target
}

function aliasReachesSourceModule(
  calleeNode: Node,
  analysis: ModuleScopeAnalysis,
  readImportedModule: ReadImportedModule,
  seen: Set<Node>,
): boolean {
  const resolved = resolveCalledValue(calleeNode, analysis, new Set())
  let root: Node = resolved
  while (root.type === 'MemberExpression') root = unwrapExpression(root.object)
  if (
    root.type === 'Identifier' &&
    isSourceImportName(root.name, root, analysis, readImportedModule)
  ) {
    return true
  }
  if (isFunctionNode(resolved) && !seen.has(resolved)) {
    seen.add(resolved)
    return callsSourceModule(resolved, analysis, readImportedModule, seen)
  }
  return false
}

/** Whether running `node` calls into another source module, also through functions and aliases declared here. */
function callsSourceModule(
  node: Node,
  analysis: ModuleScopeAnalysis,
  readImportedModule: ReadImportedModule,
  seen = new Set<Node>(),
): boolean {
  if (node.type === 'CallExpression') {
    let callee = unwrapExpression(node.callee)
    while (callee.type === 'MemberExpression') callee = unwrapExpression(callee.object)
    if (callee.type === 'Identifier') {
      const binding = resolveBinding(
        analysis.nodeToScope.get(callee) ?? analysis.moduleScope,
        callee.name,
      )
      const source = analysis.importByLocalName.get(callee.name)?.importInfo.source
      if (binding?.kind === 'import' && source) {
        if (readImportedModule(analysis.filePath, source)) return true
      }
      const local = analysis.declarationByName.get(callee.name)?.innerNode
      if (binding?.scope === analysis.moduleScope && local && !seen.has(local)) {
        seen.add(local)
        if (callsSourceModule(local, analysis, readImportedModule, seen)) return true
      }
    }
    // `const run = configure; run()` and `api.run()` name no call inside the binding itself.
    if (aliasReachesSourceModule(node.callee, analysis, readImportedModule, seen)) return true
  }
  return getChildNodes(node).some((child) =>
    callsSourceModule(child, analysis, readImportedModule, seen),
  )
}

/**
 * Whether evaluating `node` while the module loads calls another source module. Function and class
 * bodies do not run just because they are defined; static class setup does.
 */
function loadTimeCallsSourceModule(
  node: Node,
  analysis: ModuleScopeAnalysis,
  readImportedModule: ReadImportedModule,
): boolean {
  const expr = unwrapExpression(node)
  if (isFunctionNode(expr)) return false
  if (expr.type === 'ClassDeclaration' || expr.type === 'ClassExpression') {
    if (
      expr.superClass &&
      loadTimeCallsSourceModule(expr.superClass, analysis, readImportedModule)
    ) {
      return true
    }
    for (const member of expr.body.body) {
      if (member.type === 'StaticBlock') {
        if (
          member.body.some((stmt) => loadTimeCallsSourceModule(stmt, analysis, readImportedModule))
        ) {
          return true
        }
        continue
      }
      if (member.type === 'MethodDefinition') {
        if (
          member.computed &&
          loadTimeCallsSourceModule(member.key, analysis, readImportedModule)
        ) {
          return true
        }
        continue
      }
      if (member.type !== 'PropertyDefinition') continue
      if (member.computed && loadTimeCallsSourceModule(member.key, analysis, readImportedModule)) {
        return true
      }
      if (
        member.static &&
        member.value &&
        loadTimeCallsSourceModule(member.value, analysis, readImportedModule)
      ) {
        return true
      }
    }
    return false
  }
  if (expr.type === 'CallExpression' && callsSourceModule(expr, analysis, readImportedModule)) {
    return true
  }
  return getChildNodes(expr).some((child) =>
    loadTimeCallsSourceModule(child, analysis, readImportedModule),
  )
}

/**
 * Checks whether moving an eagerly-evaluated chunk declaration `decl` ahead of the setup code that
 * precedes it in `analysis` could change its initial value.
 */
function findInitOrderConflict(
  decl: ModuleDeclarationInfo,
  chunk: Chunk,
  analysis: ModuleScopeAnalysis,
  mutationSites: MutationSite[],
  readImportedModule: ReadImportedModule,
): Node | undefined {
  if (!isEagerDeclaration(decl)) return undefined

  // Collect module-scope bindings (declarations + imports) that `decl`'s load-time evaluation reads
  const eagerReads = new Set<string>()
  const eagerBindings = new Set<ScopeBinding>()
  const visitedDecls = new Set<number>([decl.id])
  const queue: Node[] = [decl.innerNode]

  // Check if any executable statement mentions bindings read at load time by `decl`
  while (queue.length > 0) {
    const current = queue.shift()!
    const sub = collectSubtreeReferences(current, analysis, analysis.moduleScope)
    for (const ref of sub.references) {
      if (!ref.resolvedBinding || ref.resolvedBinding.scope !== analysis.moduleScope) continue
      eagerReads.add(ref.name)
      eagerBindings.add(ref.resolvedBinding)
      if (ref.resolvedBinding.kind === 'module-decl') {
        const targetDecl = analysis.declarationByName.get(ref.name)
        if (targetDecl && !visitedDecls.has(targetDecl.id)) {
          visitedDecls.add(targetDecl.id)
          if (chunk.declarations.includes(targetDecl)) {
            queue.push(targetDecl.innerNode)
          }
        }
      }
    }
  }

  if (eagerReads.size === 0) return undefined

  // A function declared here can change what `decl` reads without the call naming it
  const notRunHere = [
    ...chunk.declarations.map((d) => d.innerNode),
    ...chunk.callbacks,
    ...collectOutermostFunctions(analysis.program),
  ]
  const earlierMutation = mutationSites.find(
    ({node, bindings}) =>
      node.end <= decl.innerNode.start &&
      !isInsideAnySpan(node, notRunHere) &&
      [...bindings].some((binding) => eagerBindings.has(binding)),
  )
  if (earlierMutation) return earlierMutation.node

  // Nor can the mutation analysis see into an imported function that changes an imported value.
  // The call may be an executable statement, or an initializer, which is not an executable statement.
  const readsImport = [...eagerBindings].some((binding) => binding.kind === 'import')
  const earlierStatement = analysis.program.body.find(
    (stmt) =>
      isExecutableStatement(stmt) &&
      stmt.end < decl.statementNode.start &&
      (findMention(stmt, eagerReads, analysis) ||
        (readsImport && callsSourceModule(stmt, analysis, readImportedModule))),
  )
  if (earlierStatement) return earlierStatement
  if (!readsImport) return undefined

  // `const ready = configure()` runs before a later declaration, then stays here when `ready` is
  // not part of the chunk. Declarations that move together keep their source order.
  const earlierDecl = analysis.declarations.find(
    (other) =>
      other.id !== decl.id &&
      !chunk.declarations.includes(other) &&
      other.innerNode.end <= decl.innerNode.start &&
      loadTimeCallsSourceModule(other.innerNode, analysis, readImportedModule),
  )
  if (earlierDecl) return earlierDecl.innerNode

  return analysis.program.body.find(
    (stmt) =>
      stmt.type === 'ExportDefaultDeclaration' &&
      stmt.end <= decl.innerNode.start &&
      loadTimeCallsSourceModule(stmt.declaration, analysis, readImportedModule),
  )
}

/**
 * Leaves callbacks in place when their required declarations cannot be safely shared through the
 * generated validation chunk:
 * 1. A binding is directly reassigned outside the chunk (ES module imports are read-only).
 * 2. An eagerly-evaluated declaration depends on bindings touched by earlier top-level
 *    code, so moving it into the chunk would evaluate it before that code runs.
 */
export function keepUnshareableStateInPlace(
  results: SiteAnalysisResult[],
  analysis: ModuleScopeAnalysis,
  readImportedModule: ReadImportedModule,
  mutationSites = getMutationSites(analysis, readImportedModule),
): SiteAnalysisResult[] {
  const outlined = results.filter((result) => result.extractable)
  const chunk: Chunk = {
    declarations: analysis.declarations.filter((decl) =>
      outlined.some((result) => result.requiredDeclarationIds.has(decl.id)),
    ),
    callbacks: outlined.map((result) => result.site.callbackNode),
  }

  const conflicts = new Map<
    ModuleDeclarationInfo,
    {node: Node; message: string; suggestion: string}
  >()
  for (const decl of chunk.declarations) {
    const name = decl.names[0]
    const reassignNode = findOutsideReassignment(decl, chunk, analysis)
    if (reassignNode) {
      conflicts.set(decl, {
        node: reassignNode,
        message: `uses '${name}', which is reassigned outside the outlined code and cannot be shared through an ES module import`,
        suggestion:
          'Keep the value in a constant object or move it and the code that reassigns it to a module of their own.',
      })
      continue
    }
    const orderNode = findInitOrderConflict(
      decl,
      chunk,
      analysis,
      mutationSites,
      readImportedModule,
    )
    if (orderNode) {
      conflicts.set(decl, {
        node: orderNode,
        message: `uses '${name}', whose initialization depends on preceding top-level code and would evaluate too early in a shared module`,
        suggestion:
          'Initialize the value inline or compute it lazily inside a function instead of relying on top-level mutation before its declaration.',
      })
    }
  }

  if (conflicts.size === 0) return results

  const next = results.map((result) => {
    const conflict = [...conflicts].find(([decl]) => result.requiredDeclarationIds.has(decl.id))
    if (!result.extractable || !conflict) return result
    const [decl, info] = conflict
    const name = decl.names[0]
    const diagnostic = createDiagnostic(analysis, info.node, {
      code: 'IMPURE_MODULE_INITIALIZER',
      severity: 'error',
      bindingName: name,
      message: `Validation callback '${result.site.fieldPathHint}' ${info.message}.`,
      suggestion: info.suggestion,
    })
    return {...result, extractable: false, diagnostics: [...result.diagnostics, diagnostic]}
  })

  return keepUnshareableStateInPlace(next, analysis, readImportedModule, mutationSites)
}

export interface FindMutationsOutsideValidationParams {
  analysis: ModuleScopeAnalysis
  sharedDeclIds: Set<number>
  requiredImportNames: Set<string>
  outlinedSites: OutlinedSite[]
  skippedSites: OutlinedSite[]
  keptStatements: Set<Node>
  keptDeclIds: Set<number>
  removedTopLevelSpans: Span[]
  propertyRemovalSpans: Span[]
  readImportedModule?: ReadImportedModule
}

function isReadonlyBuiltinCall(callee: Node): boolean {
  const target = unwrapExpression(callee)
  if (target.type === 'Identifier') {
    return READONLY_GLOBAL_CALLS.has(target.name)
  }
  if (target.type === 'MemberExpression') {
    const prop = getMemberName(target)
    if (!prop) return false
    const obj = unwrapExpression(target.object)
    if (obj.type === 'Identifier') {
      if (obj.name === 'console' || obj.name === 'Math') return true
      if (READONLY_GLOBAL_CALLS.has(`${obj.name}.${prop}`)) return true
    }
    if (READONLY_METHODS.has(prop)) return true
  }
  return false
}

/**
 * Reports `MUTATED_OUTSIDE_VALIDATION` diagnostics when a constant shared with (or imported by)
 * outlined validation callbacks is mutated by code that is not executed in the validation bundle:
 * - stripped Studio-only schema properties (`preview`, `components`, `readOnly`, `initialValue`, …),
 * - dropped UI-tainted statements or declarations, or
 * - exported mutator functions/objects whose callers live outside the validation bundle.
 */
export function findMutationsOutsideValidationBundle(
  params: FindMutationsOutsideValidationParams,
): OutlinerDiagnostic[] {
  const {
    analysis,
    sharedDeclIds,
    requiredImportNames,
    outlinedSites,
    skippedSites,
    keptStatements,
    keptDeclIds,
    removedTopLevelSpans,
    propertyRemovalSpans,
    readImportedModule,
  } = params

  const watchedBindings = new Set<ScopeBinding>()
  const nonPrimitiveWatchedBindings = new Set<ScopeBinding>()
  for (const decl of analysis.declarations) {
    if (!sharedDeclIds.has(decl.id)) continue
    const isPrim = isPrimitiveInitializer(decl)
    for (const name of decl.names) {
      const binding = analysis.moduleScope.bindings.get(name)
      if (!binding) continue
      watchedBindings.add(binding)
      if (!isPrim) nonPrimitiveWatchedBindings.add(binding)
    }
  }
  for (const name of requiredImportNames) {
    const binding = analysis.moduleScope.bindings.get(name)
    if (binding) {
      watchedBindings.add(binding)
      nonPrimitiveWatchedBindings.add(binding)
    }
  }

  if (watchedBindings.size === 0) return []

  const outlinedSpans: Span[] = outlinedSites.map((s) => ({start: s.start, end: s.end}))
  const skippedSpans: Span[] = skippedSites.map((s) => ({start: s.start, end: s.end}))
  const sharedDeclSpans: Span[] = analysis.declarations
    .filter((d) => sharedDeclIds.has(d.id))
    .map((d) => ({start: d.innerNode.start, end: d.innerNode.end}))

  // Determine which top-level declarations or exposed inline functions are reachable for external
  // callers outside the validation bundle (e.g. `export const register = () => ...` or
  // `export const api = { add }`), without misclassifying named schema exports such as
  // `export const articleType = defineType({ ... })` whose kept load-time calls also run in the
  // validation bundle.
  const externalExportDeclIds = new Set<number>()
  const externalExposedFnSpans: Span[] = []
  const externalSeedNodes: Node[] = []

  const inspectedReturnedCallables = new Set<number>()
  const inspectCallReturnForCallables = (target: ModuleDeclarationInfo): void => {
    if (inspectedReturnedCallables.has(target.id)) return
    inspectedReturnedCallables.add(target.id)
    const fnNode =
      target.kind === 'function'
        ? target.innerNode
        : target.innerNode.type === 'VariableDeclarator' && target.innerNode.init
          ? unwrapExpression(target.innerNode.init)
          : null
    if (!fnNode || !isFunctionNode(fnNode)) return
    const visitBody = (node: Node): void => {
      if (node !== fnNode && isFunctionNode(node)) {
        externalExposedFnSpans.push({start: node.start, end: node.end})
        externalSeedNodes.push(node)
        return
      }
      if (node.type === 'ReturnStatement' && node.argument) {
        collectExposedCallables(node.argument, node)
        return
      }
      for (const child of getChildNodes(node)) {
        visitBody(child)
      }
    }
    if (fnNode.type === 'ArrowFunctionExpression' && fnNode.expression) {
      collectExposedCallables(fnNode.body, fnNode)
    } else if ('body' in fnNode && fnNode.body) {
      visitBody(fnNode.body)
    }
  }

  const collectExposedCallables = (node: Node, parent: Node | null): void => {
    if (
      isInsideAnySpan(node, outlinedSpans) ||
      isInsideAnySpan(node, skippedSpans) ||
      isInsideAnySpan(node, propertyRemovalSpans)
    ) {
      return
    }
    // `hidden` callbacks run in both Studio and the validation bundle
    if (
      node.type === 'Property' &&
      !node.computed &&
      ((node.key.type === 'Identifier' && node.key.name === 'hidden') ||
        (node.key.type === 'Literal' && node.key.value === 'hidden'))
    ) {
      return
    }
    if (isFunctionNode(node)) {
      externalExposedFnSpans.push({start: node.start, end: node.end})
      externalSeedNodes.push(node)
      return
    }
    if (node.type === 'CallExpression') {
      const callee = unwrapExpression(node.callee)
      if (callee.type === 'Identifier') {
        const target = analysis.declarationByName.get(callee.name)
        if (target) {
          inspectCallReturnForCallables(target)
        }
      }
      for (const arg of node.arguments) {
        collectExposedCallables(arg, node)
      }
      return
    }
    if (
      node.type === 'Identifier' &&
      !(parent?.type === 'CallExpression' && parent.callee === node) &&
      !(parent?.type === 'MemberExpression' && !parent.computed && parent.property === node) &&
      !(parent?.type === 'Property' && !parent.computed && parent.key === node)
    ) {
      const target = analysis.declarationByName.get(node.name)
      if (target) {
        const isCallableDecl =
          target.kind === 'function' ||
          target.kind === 'class' ||
          (target.kind === 'variable' &&
            target.innerNode.type === 'VariableDeclarator' &&
            target.innerNode.init !== null &&
            isFunctionNode(unwrapExpression(target.innerNode.init)))
        if (isCallableDecl) {
          externalExportDeclIds.add(target.id)
        }
      }
      return
    }
    for (const child of getChildNodes(node)) {
      collectExposedCallables(child, node)
    }
  }

  for (const decl of analysis.declarations) {
    if (!decl.isExported || !keptDeclIds.has(decl.id)) continue
    if (decl.kind === 'function' || decl.kind === 'class') {
      externalExportDeclIds.add(decl.id)
      continue
    }
    if (decl.kind === 'variable' && decl.innerNode.type === 'VariableDeclarator') {
      const init = decl.innerNode.init ? unwrapExpression(decl.innerNode.init) : null
      if (!init) continue
      if (isFunctionNode(init)) {
        externalExportDeclIds.add(decl.id)
      } else {
        collectExposedCallables(init, null)
      }
    }
  }

  // Also follow `export default ident` or `export default { ... }`
  for (const stmt of analysis.program.body) {
    if (stmt.type !== 'ExportDefaultDeclaration') continue
    const targetExpr = unwrapExpression(stmt.declaration)
    if (targetExpr.type === 'Identifier') {
      const decl = analysis.declarationByName.get(targetExpr.name)
      if (
        decl &&
        keptDeclIds.has(decl.id) &&
        (decl.kind === 'function' ||
          decl.kind === 'class' ||
          (decl.innerNode.type === 'VariableDeclarator' &&
            decl.innerNode.init &&
            isFunctionNode(unwrapExpression(decl.innerNode.init))))
      ) {
        externalExportDeclIds.add(decl.id)
      }
    } else if (isFunctionNode(targetExpr)) {
      externalExposedFnSpans.push({start: targetExpr.start, end: targetExpr.end})
      externalSeedNodes.push(targetExpr)
    } else {
      collectExposedCallables(targetExpr, null)
    }
  }

  // Transitively mark non-exported helper declarations referenced by external callables
  const externalQueue = [...externalExportDeclIds]
  for (const seedNode of externalSeedNodes) {
    const sub = collectSubtreeReferences(seedNode, analysis, analysis.moduleScope)
    for (const ref of sub.references) {
      if (ref.resolvedBinding?.kind !== 'module-decl') continue
      const target = analysis.declarationByName.get(ref.name)
      if (target && !externalExportDeclIds.has(target.id)) {
        externalExportDeclIds.add(target.id)
        externalQueue.push(target.id)
      }
    }
  }
  while (externalQueue.length > 0) {
    const id = externalQueue.shift()!
    const decl = analysis.declarations.find((d) => d.id === id)
    if (!decl) continue
    const sub = collectSubtreeReferences(decl.innerNode, analysis, analysis.moduleScope)
    for (const ref of sub.references) {
      if (ref.resolvedBinding?.kind !== 'module-decl') continue
      const target = analysis.declarationByName.get(ref.name)
      if (target && !externalExportDeclIds.has(target.id)) {
        externalExportDeclIds.add(target.id)
        externalQueue.push(target.id)
      }
    }
  }

  const diagnostics: OutlinerDiagnostic[] = []
  const seenDiagKeys = new Set<string>()

  function report(node: Node, bindingName: string, locationReason: string): void {
    const key = `${bindingName}:${node.start}:${node.end}`
    if (seenDiagKeys.has(key)) return
    seenDiagKeys.add(key)
    diagnostics.push(
      createDiagnostic(analysis, node, {
        code: 'MUTATED_OUTSIDE_VALIDATION',
        severity: 'error',
        bindingName,
        message: `Shared binding '${bindingName}' used by outlined validation is mutated ${locationReason}, so the validation bundle would not see that change.`,
        suggestion:
          'Perform the initialization in pure top-level setup code kept in the validation bundle, or build the constant without external mutation.',
      }),
    )
  }

  function findEnclosingStatement(node: Node): Node | undefined {
    return analysis.program.body.find((stmt) => node.start >= stmt.start && node.end <= stmt.end)
  }

  function findEnclosingDeclaration(node: Node): ModuleDeclarationInfo | undefined {
    return analysis.declarations.find(
      (decl) => node.start >= decl.innerNode.start && node.end <= decl.innerNode.end,
    )
  }

  const mutationSites = getMutationSites(analysis, readImportedModule)
  for (const site of mutationSites) {
    const affected = [...site.bindings].filter((b) => watchedBindings.has(b))
    if (affected.length === 0) continue

    // Ignore mutations inside outlined validation callbacks (they run in the validation bundle)
    if (isInsideAnySpan(site.node, outlinedSpans)) continue
    // Ignore mutations inside skipped validation callbacks (they already report their own error)
    if (isInsideAnySpan(site.node, skippedSpans)) continue

    // 1. Inside a stripped Studio-only schema property (`preview`, `components`, `readOnly`, ...)
    if (isInsideAnySpan(site.node, propertyRemovalSpans)) {
      for (const b of affected) {
        report(
          site.node,
          b.name,
          'inside a Studio-only schema property that is stripped from the validation bundle',
        )
      }
      continue
    }

    const enclosingDecl = findEnclosingDeclaration(site.node)
    const enclosingStmt = findEnclosingStatement(site.node)

    // 2. Inside a declaration that moved into the shared chunk itself
    if (enclosingDecl && sharedDeclIds.has(enclosingDecl.id)) {
      // Only problematic if that chunk declaration is itself exported as a mutator that external
      // Studio callers can invoke outside the validation bundle.
      if (enclosingDecl.isExported && !isInsideAnySpan(site.node, outlinedSpans)) {
        for (const b of affected) {
          report(
            site.node,
            b.name,
            `in exported '${enclosingDecl.names[0]}', whose callers are outside the validation bundle`,
          )
        }
      }
      continue
    }

    // 3. Inside a dropped top-level statement or dropped UI-tainted declaration
    const isDroppedDecl = enclosingDecl && !keptDeclIds.has(enclosingDecl.id)
    const isDroppedStmt =
      !enclosingDecl &&
      enclosingStmt !== undefined &&
      !keptStatements.has(enclosingStmt) &&
      !isInsideAnySpan(site.node, sharedDeclSpans)
    if (
      isDroppedDecl ||
      isDroppedStmt ||
      (isInsideAnySpan(site.node, removedTopLevelSpans) &&
        !isInsideAnySpan(site.node, sharedDeclSpans))
    ) {
      for (const b of affected) {
        report(
          site.node,
          b.name,
          enclosingDecl
            ? `in '${enclosingDecl.names[0]}', which is removed from the validation bundle`
            : 'in Studio-only code that is removed from the validation bundle',
        )
      }
      continue
    }

    // 4. Inside a kept top-level executable statement -> runs on load in BOTH Studio and validation bundle!
    if (
      enclosingStmt &&
      isExecutableStatement(enclosingStmt) &&
      keptStatements.has(enclosingStmt)
    ) {
      continue
    }

    // 5. Inside a kept declaration or inline callable exposed for external callers
    if (
      (enclosingDecl && externalExportDeclIds.has(enclosingDecl.id)) ||
      isInsideAnySpan(site.node, externalExposedFnSpans)
    ) {
      const ownerName = enclosingDecl?.names[0] ?? 'default export'
      for (const b of affected) {
        report(
          site.node,
          b.name,
          `in '${ownerName}', which is exported for callers outside the validation bundle`,
        )
      }
    }
  }

  // Also check dropped top-level executable statements for calls to opaque/uninspectable external
  // functions that receive a non-primitive watched binding (e.g. `if (window.x) externalInit(names)`).
  if (nonPrimitiveWatchedBindings.size > 0) {
    for (const stmt of analysis.program.body) {
      if (!isExecutableStatement(stmt) || keptStatements.has(stmt)) continue
      const visitDropped = (node: Node): void => {
        if (node.type === 'CallExpression' && !isReadonlyBuiltinCall(node.callee)) {
          // If callee is a local function, `getMutationSites` already analyzed it precisely
          const calleeTarget = unwrapExpression(node.callee)
          const isLocalFn =
            calleeTarget.type === 'Identifier' && analysis.declarationByName.has(calleeTarget.name)
          if (!isLocalFn) {
            for (const arg of node.arguments) {
              const sub = collectSubtreeReferences(arg, analysis, analysis.moduleScope)
              for (const ref of sub.references) {
                if (ref.resolvedBinding && nonPrimitiveWatchedBindings.has(ref.resolvedBinding)) {
                  report(
                    node,
                    ref.resolvedBinding.name,
                    'in a top-level statement that is removed from the validation bundle',
                  )
                }
              }
            }
          }
        }
        getChildNodes(node).forEach(visitDropped)
      }
      visitDropped(stmt)
    }
  }

  return diagnostics
}
