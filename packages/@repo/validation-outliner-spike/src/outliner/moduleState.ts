import {type Node} from 'oxc-parser'

import {createDiagnostic, type SiteAnalysisResult} from './analyzeClosure'
import {getChildNodes, getMemberName, isClassNode, isFunctionNode} from './astNodes'
import {
  findMention,
  getMutationSites,
  getMutationSitesOfModules,
  getStoreSites,
  type MutationSite,
  type StoreSite,
} from './changedBindings'
import {isKnownPureSpecifier} from './globals'
import {isExecutableStatement} from './moduleEvaluation'
import {type ReadImportedModule, type ResolvedValue, ValueResolver} from './resolveValue'
import {
  collectSubtreeReferences,
  extractPatternBindingNodes,
  getExportName,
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

/** Packages whose functions do not change the values a schema or component passes to them. */
const READING_PACKAGES = new Set<string>(['react', 'sanity'])

const isOpaquePackage = (source: string) =>
  !READING_PACKAGES.has(source) && !isKnownPureSpecifier(source)

const ITERATION_METHODS = new Set<string>([
  'every',
  'filter',
  'find',
  'findIndex',
  'flatMap',
  'forEach',
  'map',
  'reduce',
  'reduceRight',
  'some',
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

/** Resolves a name to the import or top-level declaration it stands for. */
function resolveTopLevelName(
  node: Extract<Node, {type: 'Identifier'}>,
  analysis: ModuleScopeAnalysis,
): {source?: string; declaration?: Node} {
  const binding = resolveBinding(analysis.nodeToScope.get(node) ?? analysis.moduleScope, node.name)
  if (binding?.scope !== analysis.moduleScope) return {}
  return {
    source:
      binding.kind === 'import'
        ? analysis.importByLocalName.get(node.name)?.importInfo.source
        : undefined,
    declaration: analysis.declarationByName.get(node.name)?.innerNode,
  }
}

/**
 * Whether evaluating `node` calls into another source module, also through functions and aliases
 * declared here. A function that is only created, such as a `validation` callback in a schema
 * type, counts when `includeCallbacks` is set.
 */
function callsSourceModule(
  root: Node,
  analysis: ModuleScopeAnalysis,
  readImportedModule: ReadImportedModule,
  includeCallbacks: boolean,
): boolean {
  const seen = new Set<Node>()

  function isRunFromSourceModule(callee: Node): boolean {
    const target = unwrapExpression(callee)
    if (seen.has(target)) return false
    seen.add(target)
    if (isFunctionNode(target) || isClassNode(target)) return getChildNodes(target).some(visit)
    if (target.type === 'MemberExpression') return isRunFromSourceModule(target.object)
    if (target.type === 'ObjectExpression') {
      return target.properties.some((prop) =>
        isRunFromSourceModule(prop.type === 'Property' ? prop.value : prop.argument),
      )
    }
    if (target.type === 'ConditionalExpression') {
      return isRunFromSourceModule(target.consequent) || isRunFromSourceModule(target.alternate)
    }
    if (target.type === 'LogicalExpression') {
      return isRunFromSourceModule(target.left) || isRunFromSourceModule(target.right)
    }
    // `configure.bind(null)` and `getConfigure()` hand out what they are called on
    if (target.type === 'CallExpression') return isRunFromSourceModule(target.callee)
    if (target.type !== 'Identifier') return false
    const {source, declaration} = resolveTopLevelName(target, analysis)
    if (source) return readImportedModule(analysis.filePath, source) !== undefined
    if (!declaration) return false
    if (declaration.type !== 'VariableDeclarator') return isRunFromSourceModule(declaration)
    return declaration.init !== null && isRunFromSourceModule(declaration.init)
  }

  function visit(node: Node): boolean {
    if (isFunctionNode(node) && !includeCallbacks) return false
    if (node.type === 'CallExpression' || node.type === 'NewExpression') {
      if (!isReadonlyBuiltinCall(node.callee) && isRunFromSourceModule(node.callee)) return true
      if (node.arguments.some((arg) => isFunctionNode(arg) && getChildNodes(arg).some(visit))) {
        return true
      }
    }
    return getChildNodes(node).some(visit)
  }

  return visit(root)
}

/**
 * Finds code run by `root` that could change one of `names` in a way the mutation analysis cannot
 * see. A use that only reads, such as `if (settings.limit > 3)` or `console.log(settings)`, cannot.
 */
function findUnclearUse(
  root: Node,
  names: Set<string>,
  analysis: ModuleScopeAnalysis,
): Node | undefined {
  const seen = new Set<Node>()

  function visitAll(nodes: Node[]): Node | undefined {
    for (const node of nodes) {
      const found = visit(node)
      if (found) return found
    }
    return undefined
  }

  function visit(node: Node): Node | undefined {
    if (node.type === 'CallExpression' && isReadonlyBuiltinCall(node.callee)) {
      const callee = unwrapExpression(node.callee)
      const owner = callee.type === 'MemberExpression' ? unwrapExpression(callee.object) : callee
      // `registry.get(settings)` is only known to read `registry`
      const readsArguments = owner.type === 'Identifier' && !resolvesHere(owner)
      if (!readsArguments) {
        for (const arg of node.arguments) {
          const use = isFunctionNode(arg) ? undefined : findMention(arg, names, analysis)
          if (use) return use
        }
      }
    } else if (
      node.type === 'CallExpression' ||
      node.type === 'NewExpression' ||
      node.type === 'TaggedTemplateExpression' ||
      node.type === 'AssignmentExpression'
    ) {
      const use = findMention(node, names, analysis)
      if (use) return use
      if (node.type === 'CallExpression') {
        const callee = unwrapExpression(node.callee)
        const declaration =
          callee.type === 'Identifier'
            ? resolveTopLevelName(callee, analysis).declaration
            : undefined
        if (declaration && !seen.has(declaration)) {
          seen.add(declaration)
          const found = visit(declaration)
          if (found) return found
        }
      }
    }
    return visitAll(getChildNodes(node))
  }

  function resolvesHere(node: Extract<Node, {type: 'Identifier'}>): boolean {
    return resolveBinding(analysis.nodeToScope.get(node) ?? analysis.moduleScope, node.name) != null
  }

  return visit(root)
}

/** The top-level code that ran before `decl` and stays behind when `decl` moves into the chunk. */
function getEarlierSetup(
  decl: ModuleDeclarationInfo,
  chunk: Chunk,
  analysis: ModuleScopeAnalysis,
): {statements: Node[]; initializers: Node[]} {
  return {
    statements: analysis.program.body.filter(
      (stmt) => isExecutableStatement(stmt) && stmt.end < decl.statementNode.start,
    ),
    initializers: analysis.declarations
      .filter(
        (other) =>
          isEagerDeclaration(other) &&
          other.innerNode.end <= decl.innerNode.start &&
          !chunk.declarations.includes(other),
      )
      .map((other) => other.innerNode),
  }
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
  opaqueSites: MutationSite[],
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
  const findEarlier = (sites: MutationSite[], canChange = (_: ScopeBinding) => true) =>
    sites.find(
      ({isBind, node, bindings}) =>
        !isBind &&
        node.end <= decl.innerNode.start &&
        !isInsideAnySpan(node, notRunHere) &&
        [...bindings].some((binding) => eagerBindings.has(binding) && canChange(binding)),
    )?.node
  const earlierMutation = findEarlier(mutationSites)
  if (earlierMutation) return earlierMutation

  const {statements, initializers} = getEarlierSetup(decl, chunk, analysis)
  const unclearUse = statements.find((stmt) => findUnclearUse(stmt, eagerReads, analysis))
  if (unclearUse) return unclearUse

  const opaqueCall = findEarlier(opaqueSites, (binding) => {
    const read = analysis.declarationByName.get(binding.name)
    return !read || !isPrimitiveInitializer(read)
  })
  if (opaqueCall) return opaqueCall

  // Nor can the mutation analysis see into an imported function that changes an imported value
  if (![...eagerBindings].some((binding) => binding.kind === 'import')) return undefined
  return (
    statements.find((stmt) => callsSourceModule(stmt, analysis, readImportedModule, true)) ??
    initializers.find((init) => callsSourceModule(init, analysis, readImportedModule, false))
  )
}

/**
 * Leaves callbacks in place when their required declarations cannot be safely shared through the
 * generated validation chunk:
 * 1. A binding is directly reassigned outside the chunk (ES module imports are read-only).
 * 2. An eagerly-evaluated declaration depends on bindings touched by an earlier top-level
 *    statement, so moving it into the chunk would evaluate it before that statement runs.
 */
export function keepUnshareableStateInPlace(
  results: SiteAnalysisResult[],
  analysis: ModuleScopeAnalysis,
  readImportedModule: ReadImportedModule,
  mutationSites = getMutationSites(analysis, readImportedModule),
  opaqueSites = getMutationSites(analysis, readImportedModule, isOpaquePackage),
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
      opaqueSites,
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

  return keepUnshareableStateInPlace(next, analysis, readImportedModule, mutationSites, opaqueSites)
}

/** The source modules that each statement of `analysis` loads, directly. */
function getLoads(
  analysis: ModuleScopeAnalysis,
  resolver: ValueResolver,
): Array<{module: ModuleScopeAnalysis; source: string; stmt: Node}> {
  return analysis.program.body.flatMap((stmt) => {
    if (
      stmt.type !== 'ImportDeclaration' &&
      stmt.type !== 'ExportAllDeclaration' &&
      stmt.type !== 'ExportNamedDeclaration'
    ) {
      return []
    }
    const kind = stmt.type === 'ImportDeclaration' ? stmt.importKind : stmt.exportKind
    if (!stmt.source || kind === 'type') return []
    if (stmt.type === 'ImportDeclaration' && stmt.specifiers.length > 0) {
      const isTypeOnly = stmt.specifiers.every(
        (spec) => spec.type === 'ImportSpecifier' && spec.importKind === 'type',
      )
      if (isTypeOnly) return []
    }
    const source = stmt.source.value
    const module = resolver.getImportedAnalysis(analysis, source)
    return module ? [{module, source, stmt}] : []
  })
}

function getAllLoaded(
  entries: ModuleScopeAnalysis[],
  resolver: ValueResolver,
): Set<ModuleScopeAnalysis> {
  const loaded = new Set(entries)
  for (const item of loaded) getLoads(item, resolver).forEach(({module}) => loaded.add(module))
  return loaded
}

/**
 * Finds imports that are removed from the validation bundle and load a module that changes one of
 * `watched`, which are imported too, while it loads.
 */
function findChangesByRemovedImports(
  analysis: ModuleScopeAnalysis,
  resolver: ValueResolver,
  watched: ScopeBinding[],
  isRemoved: (stmt: Node) => boolean,
): Array<{binding: ScopeBinding; source: string; stmt: Node}> {
  const variables = new Map(
    watched.map((binding) => [binding, resolver.getImportedVariables(binding, analysis)]),
  )
  const owners = new Set([...variables.values()].flat().map(({scope}) => scope))
  if (owners.size === 0) return []

  const loads = getLoads(analysis, resolver)
  const loadedByBoth = getAllLoaded(
    loads.filter(({stmt}) => !isRemoved(stmt)).map(({module}) => module),
    resolver,
  )
  return loads
    .filter(({stmt}) => isRemoved(stmt))
    .flatMap(({module, source, stmt}) => {
      // Only a module that can reach the variables is able to change them
      const suspects = [...getAllLoaded([module], resolver)].filter(
        (item) =>
          !loadedByBoth.has(item) &&
          [...getAllLoaded([item], resolver)].some(({moduleScope}) => owners.has(moduleScope)),
      )
      if (suspects.length === 0) return []
      const changed = getMutationSitesOfModules(analysis, suspects, resolver)
        .filter((site) => runsOnLoad(site, site.analysis.program))
        .flatMap(({bindings}) => [...bindings])
      return [...variables]
        .filter(([, items]) => items.some((item) => changed.includes(item)))
        .map(([binding]) => ({binding, source, stmt}))
    })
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

/** Whether `node` is `root` or a part of it, unlike a node of another module at the same position. */
function isNodeInside(node: Node, root: Node): boolean {
  let current: Node | undefined = root
  while (current && current !== node) {
    current = getChildNodes(current).find((child) => isInsideSpan(node, child))
  }
  return current === node
}

/**
 * Whether a change happens when `root` loads, instead of in a function, a method or an instance
 * field of it. What `names.push.bind(names)` binds runs later as well.
 */
function runsOnLoad({isBind, node}: MutationSite, root: Node): boolean {
  if (isBind) return false
  let current: Node | undefined = root
  while (current && current !== node) {
    if (isFunctionNode(current)) return false
    if (current.type === 'PropertyDefinition' && !current.static) return false
    current = getChildNodes(current).find((child) => isInsideSpan(node, child))
  }
  return true
}

function isIterationCall(node: Node): node is Extract<Node, {type: 'CallExpression'}> {
  if (node.type !== 'CallExpression') return false
  const callee = unwrapExpression(node.callee)
  return callee.type === 'MemberExpression' && ITERATION_METHODS.has(getMemberName(callee) ?? '')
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

interface CallableNode {
  analysis: ModuleScopeAnalysis
  node: Node
}

/**
 * Functions, classes and `bind` results that `values` hands out. Walks objects, but not a
 * `validation` or `hidden` callback: those run in the validation bundle when the type is kept.
 * A function assigned later (`api.add = add`) is outside the object and is included.
 */
function callableNodesFrom(
  values: ResolvedValue[],
  resolver: ValueResolver,
  seen = new Set<Node>(),
): CallableNode[] {
  const found: CallableNode[] = []
  const visit = (value: ResolvedValue): void => {
    if (value.kind === 'function' || value.kind === 'bound' || value.kind === 'class') {
      if (seen.has(value.node)) return
      seen.add(value.node)
      found.push({analysis: value.analysis, node: value.node})
      return
    }
    if (value.kind !== 'object') return
    if (seen.has(value.node)) return
    seen.add(value.node)
    for (const prop of value.node.properties) {
      if (prop.type === 'SpreadElement') {
        resolver.resolve(prop.argument, value.analysis).forEach(visit)
        continue
      }
      if (prop.type !== 'Property') continue
      const key = getMemberName(prop)
      if (key === 'hidden' || key === 'validation') continue
      resolver.resolve(prop.value, value.analysis).forEach(visit)
    }
    for (const member of resolver.getMember(value, null)) {
      if (!('node' in member) || member.node === value.node) continue
      if (isNodeInside(member.node, value.node)) continue
      visit(member)
    }
  }
  values.forEach(visit)
  return found
}

/** What an export named `name` stands for, also through `export {name} from` and `export *`. */
function resolveExported(
  resolver: ValueResolver,
  mod: ModuleScopeAnalysis,
  name: string,
  seen = new Set<string>(),
): ResolvedValue[] {
  const key = `${mod.filePath}#${name}`
  if (seen.has(key)) return []
  seen.add(key)
  if (name === 'default') {
    for (const stmt of mod.program.body) {
      if (stmt.type === 'ExportDefaultDeclaration') return resolver.resolve(stmt.declaration, mod)
    }
    return []
  }
  const decl = mod.declarations.find((item) => item.isExported && item.exportNames.includes(name))
  if (decl) {
    const binding = mod.moduleScope.bindings.get(decl.names[0])
    if (binding) return resolver.resolveVariable(binding, mod)
  }
  for (const stmt of mod.program.body) {
    if (stmt.type === 'ExportNamedDeclaration' && !stmt.declaration && stmt.exportKind !== 'type') {
      for (const spec of stmt.specifiers) {
        if (spec.exportKind === 'type' || getExportName(spec.exported) !== name) continue
        if (stmt.source) {
          const inner = resolver.getImportedAnalysis(mod, stmt.source.value)
          if (inner) return resolveExported(resolver, inner, getExportName(spec.local), seen)
        } else if (spec.local.type === 'Identifier') {
          const binding = mod.moduleScope.bindings.get(spec.local.name)
          if (binding) return resolver.resolveVariable(binding, mod)
        }
      }
    }
    if (
      stmt.type === 'ExportAllDeclaration' &&
      !stmt.exported &&
      stmt.exportKind !== 'type' &&
      name !== 'default'
    ) {
      const inner = resolver.getImportedAnalysis(mod, stmt.source.value)
      if (!inner) continue
      const found = resolveExported(resolver, inner, name, seen)
      if (found.length > 0) return found
    }
  }
  return []
}

/**
 * Callables Studio can reach from `mod`'s exports: `export function register`,
 * `export const api = {add}`, and `export {register} from './helper'`.
 */
function exportedCallables(
  resolver: ValueResolver,
  mod: ModuleScopeAnalysis,
  seenMods = new Set<ModuleScopeAnalysis>(),
  seenNodes = new Set<Node>(),
): CallableNode[] {
  if (seenMods.has(mod)) return []
  seenMods.add(mod)
  const found: CallableNode[] = []
  const add = (values: ResolvedValue[]): void => {
    found.push(...callableNodesFrom(values, resolver, seenNodes))
  }
  for (const decl of mod.declarations) {
    if (!decl.isExported) continue
    for (const name of decl.names) {
      const binding = mod.moduleScope.bindings.get(name)
      if (binding) add(resolver.resolveVariable(binding, mod))
    }
  }
  for (const stmt of mod.program.body) {
    if (stmt.type === 'ExportDefaultDeclaration') {
      add(resolver.resolve(stmt.declaration, mod))
    } else if (
      stmt.type === 'ExportNamedDeclaration' &&
      !stmt.declaration &&
      stmt.exportKind !== 'type'
    ) {
      for (const spec of stmt.specifiers) {
        if (spec.exportKind === 'type') continue
        if (stmt.source) {
          const inner = resolver.getImportedAnalysis(mod, stmt.source.value)
          if (inner) add(resolveExported(resolver, inner, getExportName(spec.local)))
        } else if (spec.local.type === 'Identifier') {
          const binding = mod.moduleScope.bindings.get(spec.local.name)
          if (binding?.kind === 'import') add(resolver.resolveVariable(binding, mod))
        }
      }
    } else if (
      stmt.type === 'ExportAllDeclaration' &&
      !stmt.exported &&
      stmt.exportKind !== 'type'
    ) {
      const inner = resolver.getImportedAnalysis(mod, stmt.source.value)
      if (inner) found.push(...exportedCallables(resolver, inner, seenMods, seenNodes))
    }
  }
  return found
}

/**
 * Reports `MUTATED_OUTSIDE_VALIDATION` diagnostics when a constant shared with (or imported by)
 * outlined validation callbacks is mutated by code that is not executed in the validation bundle:
 * - stripped Studio-only schema properties (`preview`, `components`, `readOnly`, `initialValue`, …),
 * - dropped UI-tainted statements or declarations, or
 * - exported mutator functions/objects whose callers live outside the validation bundle,
 *   including one that is imported and re-exported or stored, and one exported by the module that
 *   owns a constant the validation bundle only imports.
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
  // An imported function has no local declaration. Re-exporting it or storing it still hands it to
  // Studio callers, so its body has to be checked even though this module never calls it.
  const exposedImports = new Set<ScopeBinding>()
  const exposedReexports: Array<{source: string; name: string}> = []
  const noteExposedImport = (node: Extract<Node, {type: 'Identifier'}>): void => {
    const binding = resolveBinding(
      analysis.nodeToScope.get(node) ?? analysis.moduleScope,
      node.name,
    )
    if (binding?.kind === 'import') exposedImports.add(binding)
  }

  const resolver = new ValueResolver(analysis, readImportedModule)
  /** Whether `root` is a function that callers can run, also one from `names.push.bind(names)`. */
  const isCallable = (root: Node): boolean => {
    const node = unwrapExpression(root)
    if (isFunctionNode(node)) return true
    return (
      node.type === 'CallExpression' && resolver.getFunctionMethod(node.callee, analysis) === 'bind'
    )
  }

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
    if (fnNode) inspectFunctionBody(fnNode)
  }

  // Finds the functions that running `fnNode` hands out. One passed to `items.forEach` only runs
  // during the call, unlike one that is returned or stored.
  const inspectFunctionBody = (fnNode: Node): void => {
    if (!isFunctionNode(fnNode)) return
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
      if (isIterationCall(node)) {
        visitBody(node.callee)
        for (const arg of node.arguments) {
          if (isFunctionNode(arg)) inspectFunctionBody(arg)
          else visitBody(arg)
        }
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
    if (isCallable(node)) {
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
        if (isIterationCall(node) && isFunctionNode(arg)) inspectFunctionBody(arg)
        else collectExposedCallables(arg, node)
      }
      return
    }
    if (node.type === 'Identifier') {
      const isCallee = parent?.type === 'CallExpression' && parent.callee === node
      const isMemberProp =
        parent?.type === 'MemberExpression' && !parent.computed && parent.property === node
      const isPropertyKey = parent?.type === 'Property' && !parent.computed && parent.key === node
      if (!isCallee && !isMemberProp && !isPropertyKey) {
        const target = analysis.declarationByName.get(node.name)
        if (target) {
          const isCallableDecl =
            target.kind === 'function' ||
            target.kind === 'class' ||
            (target.kind === 'variable' &&
              target.innerNode.type === 'VariableDeclarator' &&
              target.innerNode.init !== null &&
              isCallable(target.innerNode.init))
          if (isCallableDecl) externalExportDeclIds.add(target.id)
          else exposeDeclaration(target)
        } else {
          noteExposedImport(node)
        }
        return
      }
      // `{register}` uses one identifier as both the key and the value
      if (parent?.type === 'Property' && parent.shorthand && parent.key === node) {
        noteExposedImport(node)
      }
    }
    if (node.type === 'MemberExpression') {
      exposeValues(resolver.resolve(node, analysis))
      return
    }
    for (const child of getChildNodes(node)) {
      collectExposedCallables(child, node)
    }
  }

  const exposedNodes = new Set<Node>()
  const exposeValues = (values: ResolvedValue[]): void => {
    for (const value of values) {
      if (!('node' in value) || value.analysis !== analysis || exposedNodes.has(value.node))
        continue
      exposedNodes.add(value.node)
      if (isClassNode(value.node)) {
        externalExposedFnSpans.push({start: value.node.start, end: value.node.end})
        externalSeedNodes.push(value.node)
      } else {
        collectExposedCallables(value.node, null)
      }
    }
  }

  /** Follows a variable that is handed out, such as `api` in `export default api`. */
  const exposeDeclaration = ({innerNode, names}: ModuleDeclarationInfo): void => {
    if (innerNode.type !== 'VariableDeclarator' || !innerNode.init) return
    if (exposedNodes.has(innerNode)) return
    exposedNodes.add(innerNode)
    const init = unwrapExpression(innerNode.init)
    if (
      innerNode.id.type !== 'Identifier' &&
      ['Identifier', 'MemberExpression'].includes(init.type)
    ) {
      // `export const {add} = api` does not hand out the rest of `api`
      for (const name of names) {
        const binding = analysis.moduleScope.bindings.get(name)
        if (binding) exposeValues(resolver.resolveVariable(binding, analysis))
      }
      return
    }
    collectExposedCallables(init, null)
  }

  for (const decl of analysis.declarations) {
    if (!decl.isExported) continue
    if (!keptDeclIds.has(decl.id) && !sharedDeclIds.has(decl.id)) continue
    if (decl.kind === 'function' || decl.kind === 'class') {
      externalExportDeclIds.add(decl.id)
      continue
    }
    if (decl.kind === 'variable' && decl.innerNode.type === 'VariableDeclarator') {
      const init = decl.innerNode.init ? unwrapExpression(decl.innerNode.init) : null
      if (!init) continue
      if (isCallable(init)) {
        externalExportDeclIds.add(decl.id)
      } else {
        exposeDeclaration(decl)
      }
    }
  }

  // Also follow `export default ident` or `export default { ... }`
  for (const stmt of analysis.program.body) {
    if (stmt.type !== 'ExportDefaultDeclaration') continue
    const targetExpr = unwrapExpression(stmt.declaration)
    if (isCallable(targetExpr)) {
      externalExposedFnSpans.push({start: targetExpr.start, end: targetExpr.end})
      externalSeedNodes.push(targetExpr)
    } else {
      collectExposedCallables(targetExpr, null)
    }
  }

  for (const stmt of analysis.program.body) {
    if (stmt.type !== 'ExportNamedDeclaration' || stmt.declaration || stmt.exportKind === 'type') {
      continue
    }
    for (const spec of stmt.specifiers) {
      if (spec.exportKind === 'type') continue
      if (stmt.source) {
        exposedReexports.push({source: stmt.source.value, name: getExportName(spec.local)})
      } else if (spec.local.type === 'Identifier') {
        noteExposedImport(spec.local)
      }
    }
  }

  const followedNodes = new Set<Node>()
  /** Marks the helper declarations that external callables refer to, and what those refer to. */
  const followReferences = (): void => {
    const follow = (node: Node): void => {
      if (followedNodes.has(node)) return
      followedNodes.add(node)
      const {references} = collectSubtreeReferences(node, analysis, analysis.moduleScope)
      for (const ref of references) {
        if (ref.resolvedBinding?.kind !== 'module-decl') continue
        const target = analysis.declarationByName.get(ref.name)
        if (target) externalExportDeclIds.add(target.id)
      }
    }
    externalSeedNodes.forEach(follow)
    // Also visits the declarations that are added on the way
    for (const id of externalExportDeclIds) {
      const decl = analysis.declarations.find((item) => item.id === id)
      if (decl) follow(decl.innerNode)
    }
  }
  followReferences()

  /** Whether code outside the validation bundle can get at what `binding` holds. */
  const isReachable = (binding: ScopeBinding): boolean => {
    // A variable of another module, or one that is imported from it
    if (binding.scope !== analysis.moduleScope) return binding.scope.kind === 'module'
    if (binding.kind === 'import') return true
    const decl = analysis.declarationByName.get(binding.name)
    if (!decl) return false
    return decl.isExported || externalExportDeclIds.has(decl.id) || exposedNodes.has(decl.innerNode)
  }

  // `api.add = () => names.push('x')` hands out a function too when `api` can be reached, which may
  // only be known after another one is followed
  let pendingStores = getStoreSites(analysis, readImportedModule, isOpaquePackage)
  let reachedStores: StoreSite[]
  do {
    reachedStores = pendingStores.filter(({node, bindings, target}) => {
      if (target === 'global') return true
      if (target === 'variable') return [...bindings].some(isReachable)
      // Packages such as `sanity` get whole schemas in declarations, which are followed above
      return analysis.program.body.some(
        (stmt) => isExecutableStatement(stmt) && isNodeInside(node, stmt),
      )
    })
    pendingStores = pendingStores.filter((store) => !reachedStores.includes(store))
    for (const value of reachedStores.flatMap(({values}) => values)) {
      collectExposedCallables(value, null)
    }
    followReferences()
  } while (reachedStores.length > 0)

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
      // What runs when the chunk loads changes the same object for both. A function only does that
      // when nothing outside the validation bundle can call it.
      const isExposed =
        externalExportDeclIds.has(enclosingDecl.id) ||
        isInsideAnySpan(site.node, externalExposedFnSpans)
      if (isExposed && !runsOnLoad(site, enclosingDecl.innerNode)) {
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

    // 4. Inside a kept top-level executable statement -> runs on load in BOTH Studio and validation
    // bundle, except for the functions that it hands out
    if (
      enclosingStmt &&
      isExecutableStatement(enclosingStmt) &&
      keptStatements.has(enclosingStmt) &&
      !isInsideAnySpan(site.node, externalExposedFnSpans)
    ) {
      continue
    }

    // The same goes for the initializer of a kept declaration
    if (enclosingDecl && runsOnLoad(site, enclosingDecl.innerNode)) continue

    // 5. Inside a kept declaration or inline callable exposed for external callers
    if (
      (enclosingDecl && externalExportDeclIds.has(enclosingDecl.id)) ||
      isInsideAnySpan(site.node, externalExposedFnSpans)
    ) {
      const reason = enclosingDecl
        ? `in '${enclosingDecl.names[0]}', which is exported for callers outside the validation bundle`
        : enclosingStmt?.type === 'ExportDefaultDeclaration'
          ? `in 'default export', which is exported for callers outside the validation bundle`
          : 'in a function that is stored where callers outside the validation bundle can reach it'
      for (const b of affected) {
        report(site.node, b.name, reason)
      }
    }
  }

  // Studio also loads the modules that only removed code imports
  const importSpans = analysis.program.body.filter(({type}) => type === 'ImportDeclaration')
  const usedNames = new Set(
    collectSubtreeReferences(analysis.program, analysis)
      .references.filter(({node}) => !isInsideAnySpan(node, importSpans))
      .map(({name}) => name),
  )
  const isTypeScript = /\.[cm]?tsx?$/.test(analysis.filePath)
  const changesByImports = findChangesByRemovedImports(
    analysis,
    resolver,
    [...watchedBindings].filter(({kind}) => kind === 'import'),
    (stmt) => {
      if (!isInsideAnySpan(stmt, removedTopLevelSpans)) return false
      if (stmt.type !== 'ImportDeclaration' || stmt.specifiers.length === 0) return true
      const names = stmt.specifiers.map(({local}) => local.name)
      // The outlined code imports what it needs, and TypeScript drops imports that are not used
      return (
        (!isTypeScript || names.some((name) => usedNames.has(name))) &&
        !names.some((name) => requiredImportNames.has(name))
      )
    },
  )
  for (const {binding, source, stmt} of changesByImports) {
    report(
      stmt,
      binding.name,
      `while '${source}' loads, which is removed from the validation bundle`,
    )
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

  // Nor is it known what a package function does with a value that code outside the bundle hands to
  // it. A function that a rule uses as well is trusted, since the rule would see a change too.
  for (const site of getMutationSites(analysis, readImportedModule, isOpaquePackage)) {
    const {node, bindings} = site
    if (isInsideAnySpan(node, outlinedSpans) || isInsideAnySpan(node, skippedSpans)) continue
    const decl = findEnclosingDeclaration(node)
    if (decl && sharedDeclIds.has(decl.id)) continue
    const root = decl?.innerNode ?? findEnclosingStatement(node)
    const isExposed =
      (decl && externalExportDeclIds.has(decl.id)) || isInsideAnySpan(node, externalExposedFnSpans)
    let reason: string
    if (isInsideAnySpan(node, propertyRemovalSpans)) {
      reason = 'inside a Studio-only schema property that is stripped from the validation bundle'
    } else if (decl && !keptDeclIds.has(decl.id)) {
      reason = `in '${decl.names[0]}', which is removed from the validation bundle`
    } else if (isExposed && root && !runsOnLoad(site, root)) {
      reason = 'in a function that callers outside the validation bundle can reach'
    } else {
      continue
    }
    for (const binding of bindings) {
      if (nonPrimitiveWatchedBindings.has(binding)) report(node, binding.name, reason)
    }
  }

  // An imported `register`, or one exported beside `names` by the module that owns it, never
  // shows up in this module's calls. Studio can still call it and change the shared constant.
  reportUncalledImportedMutators()

  return diagnostics

  function reportUncalledImportedMutators(): void {
    const moduleByScope = new Map<ModuleScopeAnalysis['moduleScope'], ModuleScopeAnalysis>()
    const followModules = (mod: ModuleScopeAnalysis | undefined): void => {
      if (!mod || moduleByScope.has(mod.moduleScope)) return
      moduleByScope.set(mod.moduleScope, mod)
      const specs = new Set(mod.imports.map((item) => item.source))
      for (const stmt of mod.program.body) {
        if (stmt.type === 'ExportAllDeclaration' && stmt.exportKind !== 'type') {
          specs.add(stmt.source.value)
        } else if (
          stmt.type === 'ExportNamedDeclaration' &&
          stmt.source &&
          stmt.exportKind !== 'type'
        ) {
          specs.add(stmt.source.value)
        }
      }
      for (const source of specs) followModules(resolver.getImportedAnalysis(mod, source))
    }
    followModules(analysis)

    const watchedSources: Array<{watched: ScopeBinding; source: ScopeBinding}> = []
    const modules = new Set<ModuleScopeAnalysis>()
    for (const watched of watchedBindings) {
      if (watched.kind !== 'import') continue
      const entry = analysis.importByLocalName.get(watched.name)
      // A namespace stands for every export, not the member the callback actually reads
      if (!entry || entry.specifier.importedName === '*') continue
      for (const source of resolver.getImportedVariables(watched, analysis)) {
        const mod = moduleByScope.get(source.scope)
        if (!mod || mod === analysis) continue
        watchedSources.push({watched, source})
        modules.add(mod)
      }
    }

    const seenNodes = new Set<Node>()
    const addModulesOf = (values: ResolvedValue[]): void => {
      for (const value of values) {
        if ('analysis' in value) modules.add(value.analysis)
      }
    }
    for (const binding of exposedImports) addModulesOf(resolver.resolveVariable(binding, analysis))
    for (const item of exposedReexports) {
      const mod = resolver.getImportedAnalysis(analysis, item.source)
      if (!mod) continue
      modules.add(mod)
      addModulesOf(resolveExported(resolver, mod, item.name))
    }
    // `export *` and `export {register} from` hand the mutator out from another file
    const seenExpanded = new Set<ModuleScopeAnalysis>()
    const expand = (mod: ModuleScopeAnalysis): void => {
      if (seenExpanded.has(mod)) return
      seenExpanded.add(mod)
      modules.add(mod)
      for (const stmt of mod.program.body) {
        let source: string | undefined
        if (stmt.type === 'ExportAllDeclaration' && !stmt.exported && stmt.exportKind !== 'type') {
          source = stmt.source.value
        } else if (
          stmt.type === 'ExportNamedDeclaration' &&
          stmt.source &&
          stmt.exportKind !== 'type'
        ) {
          source = stmt.source.value
        }
        const inner = source ? resolver.getImportedAnalysis(mod, source) : undefined
        if (inner) expand(inner)
      }
    }
    for (const mod of [...modules]) expand(mod)
    if (modules.size === 0) return

    const sites = getMutationSitesOfModules(analysis, [...modules], resolver)
    const callables = [
      ...[...exposedImports].flatMap((binding) =>
        callableNodesFrom(resolver.resolveVariable(binding, analysis), resolver, seenNodes),
      ),
      ...exposedReexports.flatMap((item) => {
        const mod = resolver.getImportedAnalysis(analysis, item.source)
        return mod
          ? callableNodesFrom(resolveExported(resolver, mod, item.name), resolver, seenNodes)
          : []
      }),
      ...[...modules].flatMap((mod) => exportedCallables(resolver, mod, new Set(), seenNodes)),
    ]
    for (const site of sites) {
      if (runsOnLoad(site, site.analysis.program)) continue
      const exposed = callables.some(
        (fn) => fn.analysis === site.analysis && isNodeInside(site.node, fn.node),
      )
      if (!exposed) continue
      for (const {watched, source} of watchedSources) {
        if (!site.bindings.has(source)) continue
        report(
          watched.declNode,
          watched.name,
          'in a function exported for callers outside the validation bundle',
        )
      }
    }
  }
}
