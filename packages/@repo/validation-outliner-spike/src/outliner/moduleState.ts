import {type Node} from 'oxc-parser'

import {createDiagnostic, type SiteAnalysisResult} from './analyzeClosure'
import {getChildNodes, isExecutableStatement, isFunctionNode} from './moduleEvaluation'
import {
  collectSubtreeReferences,
  extractPatternBindingNodes,
  type ModuleDeclarationInfo,
  type ModuleScopeAnalysis,
  resolveBinding,
  type ScopeBinding,
  unwrapExpression,
} from './scope'

const MUTATING_METHODS = new Set<string>([
  'add',
  'clear',
  'copyWithin',
  'delete',
  'fill',
  'pop',
  'push',
  'reverse',
  'set',
  'shift',
  'sort',
  'splice',
  'unshift',
])

interface Chunk {
  declarations: ModuleDeclarationInfo[]
  callbacks: Node[]
}

/** The variables a value may come from: `state` for `state.names`, both for `a ?? b`. */
function getSourceVariables(node: Node): Node[] {
  const value = unwrapExpression(node)
  switch (value.type) {
    case 'Identifier':
      return [value]
    case 'MemberExpression':
      return getSourceVariables(value.object)
    case 'LogicalExpression':
      return [value.left, value.right].flatMap(getSourceVariables)
    case 'ConditionalExpression':
      return [value.consequent, value.alternate].flatMap(getSourceVariables)
    case 'ChainExpression':
      return getSourceVariables(value.expression)
    default:
      return []
  }
}

/**
 * Finds the variables whose contents a module changes. A change through another name counts for the
 * original too: `const list = names; list.push('x')` changes `names`. Functions of other modules
 * are not looked into.
 */
function getChangedBindings(analysis: ModuleScopeAnalysis): Set<ScopeBinding> {
  const changed = new Set<ScopeBinding>()
  const sourcesByAlias = new Map<ScopeBinding, Set<ScopeBinding>>()

  function getBindings(nodes: Node[]): ScopeBinding[] {
    return nodes.flatMap((node) => {
      if (node.type !== 'Identifier') return []
      const scope = analysis.nodeToScope.get(node) ?? analysis.moduleScope
      return resolveBinding(scope, node.name) ?? []
    })
  }

  function markChanged(node: Node): void {
    getBindings(getSourceVariables(node)).forEach((binding) => changed.add(binding))
  }

  function addAliases(aliases: ScopeBinding[], source: Node): void {
    const sources = getBindings(getSourceVariables(source))
    for (const alias of aliases) {
      const known = sourcesByAlias.get(alias) ?? new Set()
      sources.forEach((binding) => known.add(binding))
      sourcesByAlias.set(alias, known)
    }
  }

  const getPatternBindings = (pattern: Node) =>
    getBindings(extractPatternBindingNodes(pattern).map((item) => item.node))

  function addParameter(fn: Node, index: number, argument: Node): void {
    if (!isFunctionNode(fn) || !fn.params[index]) return
    const scope = analysis.nodeToScope.get(fn)
    const names = extractPatternBindingNodes(fn.params[index]).map((item) => item.name)
    addAliases(
      names.flatMap((name) => scope?.bindings.get(name) ?? []),
      argument,
    )
  }

  function visitCall(node: Extract<Node, {type: 'CallExpression'}>): void {
    const callee = unwrapExpression(node.callee)
    if (callee.type === 'Identifier') {
      const declNode = getBindings([callee])[0]?.declNode
      const fn = declNode?.type === 'VariableDeclarator' ? declNode.init : declNode
      if (fn) node.arguments.forEach((argument, index) => addParameter(fn, index, argument))
    } else if (callee.type === 'MemberExpression' && callee.property.type === 'Identifier') {
      const method = callee.property.name
      if (MUTATING_METHODS.has(method)) markChanged(callee.object)
      if (method === 'assign' && node.arguments.length > 0) markChanged(node.arguments[0])
      // `items.forEach((item) => …)` hands out what `items` holds, except for the accumulator of
      // `items.reduce((all, item) => …)`
      const firstItem = method.startsWith('reduce') ? 1 : 0
      for (const argument of node.arguments) {
        if (!isFunctionNode(argument)) continue
        for (let index = firstItem; index < argument.params.length; index++) {
          addParameter(argument, index, callee.object)
        }
      }
    }
  }

  function visit(node: Node): void {
    switch (node.type) {
      case 'AssignmentExpression': {
        const target = unwrapExpression(node.left)
        if (target.type === 'MemberExpression') markChanged(target)
        else addAliases(getPatternBindings(target), node.right)
        break
      }
      case 'AssignmentPattern':
        addAliases(getPatternBindings(node.left), node.right)
        break
      case 'CallExpression':
        visitCall(node)
        break
      case 'ForInStatement':
      case 'ForOfStatement': {
        const targets =
          node.left.type === 'VariableDeclaration'
            ? node.left.declarations.map(({id}) => id)
            : [unwrapExpression(node.left)]
        for (const target of targets) {
          if (target.type === 'MemberExpression') markChanged(target)
          // `for…in` hands out keys, which do not lead back to the object
          else if (node.type === 'ForOfStatement')
            addAliases(getPatternBindings(target), node.right)
        }
        break
      }
      case 'UnaryExpression':
      case 'UpdateExpression':
        if (node.type === 'UpdateExpression' || node.operator === 'delete') {
          const target = unwrapExpression(node.argument)
          if (target.type === 'MemberExpression') markChanged(target)
        }
        break
      case 'VariableDeclarator':
        if (node.init) addAliases(getPatternBindings(node.id), node.init)
        break
      default:
        break
    }
    getChildNodes(node).forEach(visit)
  }
  visit(analysis.program)

  // A set also visits what is added to it on the way
  for (const binding of changed) {
    sourcesByAlias.get(binding)?.forEach((source) => changed.add(source))
  }
  return changed
}

function findMention(
  node: Node,
  names: Set<string>,
  analysis: ModuleScopeAnalysis,
  ignored: Node[] = [],
): Node | undefined {
  return collectSubtreeReferences(node, analysis).references.find(
    (ref) =>
      names.has(ref.name) &&
      ref.resolvedBinding?.scope === analysis.moduleScope &&
      !ignored.some((span) => ref.node.start >= span.start && ref.node.end <= span.end),
  )?.node
}

/** The names of `decl` and of every declaration in the chunk that reaches it. */
function getAccessors(
  decl: ModuleDeclarationInfo,
  chunk: Chunk,
  analysis: ModuleScopeAnalysis,
): ModuleDeclarationInfo[] {
  const accessors = [decl]
  const names = new Set(decl.names)
  let previousCount = 0
  while (previousCount !== accessors.length) {
    previousCount = accessors.length
    for (const other of chunk.declarations) {
      if (accessors.includes(other) || !findMention(other.innerNode, names, analysis)) continue
      accessors.push(other)
      other.names.forEach((name) => names.add(name))
    }
  }
  return accessors
}

// The chunk has its own copy of each declaration it needs. For a value that changes, the copy and
// the original only agree while a single side of the split can reach the value.
function findOutsideAccess(
  decl: ModuleDeclarationInfo,
  chunk: Chunk,
  analysis: ModuleScopeAnalysis,
  changedBindings: Set<ScopeBinding>,
): Node | undefined {
  const isChanged = decl.names.some((name) => {
    const binding = analysis.moduleScope.bindings.get(name)
    return binding && (binding.mutated || changedBindings.has(binding))
  })
  // Setup code that mentions the value may change it in a way that is not recognised above
  const setupCode = analysis.program.body.filter((stmt) => isExecutableStatement(stmt))
  if (!isChanged) {
    const names = new Set(decl.names)
    return setupCode.map((stmt) => findMention(stmt, names, analysis)).find(Boolean)
  }

  const accessors = getAccessors(decl, chunk, analysis)
  const exported = accessors.find((accessor) => accessor.isExported)
  if (exported) return exported.innerNode

  const names = new Set(accessors.flatMap((accessor) => accessor.names))
  const outsideCode = [
    ...setupCode,
    ...analysis.program.body.filter((stmt) => stmt.type === 'ExportDefaultDeclaration'),
    ...analysis.declarations
      .filter((other) => !chunk.declarations.includes(other))
      .map((other) => other.innerNode),
  ]
  return outsideCode
    .map((node) => findMention(node, names, analysis, chunk.callbacks))
    .find(Boolean)
}

/**
 * Leaves callbacks in place when outlining them would split module state in two. Callbacks that only
 * share state with each other are fine, because they end up in the same chunk. That also means one
 * callback that stays behind can hold back others, so this repeats until nothing changes.
 */
export function keepSharedStateInPlace(
  results: SiteAnalysisResult[],
  analysis: ModuleScopeAnalysis,
  changedBindings = getChangedBindings(analysis),
): SiteAnalysisResult[] {
  const outlined = results.filter((result) => result.extractable)
  const chunk: Chunk = {
    declarations: analysis.declarations.filter((decl) =>
      outlined.some((result) => result.requiredDeclarationIds.has(decl.id)),
    ),
    callbacks: outlined.map((result) => result.site.callbackNode),
  }
  const conflicts = new Map<ModuleDeclarationInfo, Node>()
  for (const decl of chunk.declarations) {
    const node = findOutsideAccess(decl, chunk, analysis, changedBindings)
    if (node) conflicts.set(decl, node)
  }
  if (conflicts.size === 0) return results

  const next = results.map((result) => {
    const conflict = [...conflicts].find(([decl]) => result.requiredDeclarationIds.has(decl.id))
    if (!result.extractable || !conflict) return result
    const [decl, node] = conflict
    const name = decl.names[0]
    const diagnostic = createDiagnostic(analysis, node, {
      code: 'IMPURE_MODULE_INITIALIZER',
      severity: 'error',
      bindingName: name,
      message: `Validation callback '${result.site.fieldPathHint}' uses '${name}', which can change and is also used outside the outlined code. The outlined copy would get out of step.`,
      suggestion:
        'Build the value in its declaration, or move it and the code that changes it to a module of their own and import it.',
    })
    return {...result, extractable: false, diagnostics: [...result.diagnostics, diagnostic]}
  })
  return keepSharedStateInPlace(next, analysis, changedBindings)
}
