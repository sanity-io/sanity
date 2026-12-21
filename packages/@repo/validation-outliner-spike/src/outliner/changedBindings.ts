import {type Node} from 'oxc-parser'

import {getChildNodes, getMemberName, isFunctionNode} from './moduleEvaluation'
import {
  collectSubtreeReferences,
  extractPatternBindingNodes,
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
export function getChangedBindings(analysis: ModuleScopeAnalysis): Set<ScopeBinding> {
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

  // Follows `const run = add` and `const api = {add() {}}` to a function of this module
  function resolveFunction(callee: Node, seen = new Set<Node>()): Node | undefined {
    const target = unwrapExpression(callee)
    if (isFunctionNode(target) || target.type === 'ObjectExpression') return target
    if (seen.has(target)) return undefined
    seen.add(target)
    if (target.type === 'Identifier') {
      const declNode = getBindings([target])[0]?.declNode
      if (declNode?.type !== 'VariableDeclarator') return declNode
      return declNode.init && declNode.id.type === 'Identifier'
        ? resolveFunction(declNode.init, seen)
        : undefined
    }
    if (target.type === 'MemberExpression') {
      const owner = resolveFunction(target.object, seen)
      const name = getMemberName(target)
      if (owner?.type !== 'ObjectExpression' || name === null) return undefined
      const member = owner.properties.find(
        (prop) => prop.type === 'Property' && getMemberName(prop) === name,
      )
      return member?.type === 'Property' ? resolveFunction(member.value, seen) : undefined
    }
    return undefined
  }

  function addParameter(fn: Node, index: number, argument: Node): void {
    if (!isFunctionNode(fn)) return
    const last = fn.params.at(-1)
    const param = fn.params[index] ?? (last?.type === 'RestElement' ? last : undefined)
    if (!param) return
    const scope = analysis.nodeToScope.get(fn)
    const names = extractPatternBindingNodes(param).map((item) => item.name)
    addAliases(
      names.flatMap((name) => scope?.bindings.get(name) ?? []),
      argument,
    )
  }

  function visitCall(node: Extract<Node, {type: 'CallExpression'}>): void {
    const callee = unwrapExpression(node.callee)
    const fn = resolveFunction(callee)
    if (fn) node.arguments.forEach((argument, index) => addParameter(fn, index, argument))

    const method = callee.type === 'MemberExpression' ? getMemberName(callee) : null
    if (callee.type !== 'MemberExpression' || method === null) return
    if (MUTATING_METHODS.has(method)) markChanged(callee.object)
    if (method === 'assign' && node.arguments.length > 0) markChanged(node.arguments[0])
    // `items.forEach((item) => …)` hands out what `items` holds, except for the accumulator of
    // `items.reduce((all, item) => …)`
    const firstItem = method.startsWith('reduce') ? 1 : 0
    for (const argument of node.arguments) {
      const callback = resolveFunction(argument)
      if (!callback || !isFunctionNode(callback)) continue
      for (let index = firstItem; index < callback.params.length; index++) {
        addParameter(callback, index, callee.object)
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

/** Finds a use of one of the module's own `names` in `node`. */
export function findMention(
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
