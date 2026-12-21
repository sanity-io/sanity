import {type Node} from 'oxc-parser'

import {getChildNodes, getMemberName, isClassNode, isFunctionNode} from './moduleEvaluation'
import {
  analyzeModuleScope,
  collectSubtreeReferences,
  extractPatternBindingNodes,
  getExportName,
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

const OBJECT_MUTATING_METHODS = new Set<string>([
  'assign',
  'defineProperties',
  'defineProperty',
  'setPrototypeOf',
])

const REFLECT_MUTATING_METHODS = new Set<string>([
  'defineProperty',
  'deleteProperty',
  'set',
  'setPrototypeOf',
])

export type ReadImportedModule = (
  fromFile: string,
  specifier: string,
) => {file: string; content: string} | undefined

export interface MutationSite {
  node: Node
  bindings: Set<ScopeBinding>
}

interface RawMutationSite {
  node: Node
  directBindings: ScopeBinding[]
}

interface CallBindingLink {
  callNode: Node
  calleeFns: Node[]
  argLinks: Array<{paramBindings: ScopeBinding[]; argBindings: ScopeBinding[]}>
}

/** The variables a value may come from: `state` for `state.names`, both for `a ?? b`, `names` for `{names}`. */
export function getSourceVariables(node: Node): Node[] {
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
    case 'ObjectExpression':
      return value.properties.flatMap((prop) => {
        if (prop.type === 'SpreadElement') return getSourceVariables(prop.argument)
        if (prop.type === 'Property') return getSourceVariables(prop.value)
        return []
      })
    case 'ArrayExpression':
      return value.elements.flatMap((el) => {
        if (!el) return []
        if (el.type === 'SpreadElement') return getSourceVariables(el.argument)
        return getSourceVariables(el)
      })
    case 'NewExpression':
      return value.arguments.flatMap((arg) =>
        arg.type === 'SpreadElement' ? getSourceVariables(arg.argument) : getSourceVariables(arg),
      )
    default:
      return []
  }
}

/** Finds all function expressions returned directly from `fn`. */
function collectReturnedFunctions(
  fn: Node,
  resolveFn: (node: Node, seen: Set<Node>) => Node[],
  seen: Set<Node>,
): Node[] {
  if (!isFunctionNode(fn)) return []
  if (fn.type === 'ArrowFunctionExpression' && fn.expression) {
    return resolveFn(fn.body, seen)
  }
  const body = fn.body
  if (!body || body.type !== 'BlockStatement') return []
  const returned: Node[] = []
  function walk(node: Node): void {
    if (isFunctionNode(node) && node !== fn) return
    if (node.type === 'ReturnStatement' && node.argument) {
      returned.push(...resolveFn(node.argument, seen))
      return
    }
    getChildNodes(node).forEach(walk)
  }
  walk(body)
  return returned
}

/** Finds the AST node of an exported function in another local source module. */
function findExportedFunctionNodes(
  targetAnalysis: ModuleScopeAnalysis,
  importedName: string,
  readImportedModule: ReadImportedModule,
  visited: Set<string>,
): Array<{analysis: ModuleScopeAnalysis; fn: Node}> {
  const visitKey = `${targetAnalysis.filePath}#${importedName}`
  if (visited.has(visitKey)) return []
  visited.add(visitKey)

  const results: Array<{analysis: ModuleScopeAnalysis; fn: Node}> = []
  const extractFn = (node: Node, seen = new Set<Node>()): Node[] => {
    const target = unwrapExpression(node)
    if (isFunctionNode(target)) return [target]
    if (seen.has(target)) return []
    seen.add(target)
    if (target.type === 'Identifier') {
      const decl = targetAnalysis.declarationByName.get(target.name)
      if (!decl) return []
      if (decl.innerNode.type === 'FunctionDeclaration') return [decl.innerNode]
      if (decl.innerNode.type === 'VariableDeclarator' && decl.innerNode.init) {
        return extractFn(decl.innerNode.init, seen)
      }
    }
    return []
  }

  for (const decl of targetAnalysis.declarations) {
    if (!decl.exportNames.includes(importedName)) continue
    if (decl.innerNode.type === 'FunctionDeclaration') {
      results.push({analysis: targetAnalysis, fn: decl.innerNode})
    } else if (decl.innerNode.type === 'VariableDeclarator' && decl.innerNode.init) {
      for (const fn of extractFn(decl.innerNode.init)) {
        results.push({analysis: targetAnalysis, fn})
      }
    }
  }

  for (const stmt of targetAnalysis.program.body) {
    if (stmt.type === 'ExportDefaultDeclaration' && importedName === 'default') {
      for (const fn of extractFn(stmt.declaration)) {
        results.push({analysis: targetAnalysis, fn})
      }
    } else if (stmt.type === 'ExportNamedDeclaration' && !stmt.declaration && stmt.source) {
      for (const spec of stmt.specifiers) {
        if (spec.exportKind === 'type') continue
        if (getExportName(spec.exported) !== importedName) continue
        const target = readImportedModule(targetAnalysis.filePath, stmt.source.value)
        if (!target) continue
        const nextAnalysis = analyzeModuleScope(target.file, target.content)
        results.push(
          ...findExportedFunctionNodes(
            nextAnalysis,
            getExportName(spec.local),
            readImportedModule,
            visited,
          ),
        )
      }
    } else if (
      stmt.type === 'ExportAllDeclaration' &&
      stmt.exportKind !== 'type' &&
      !stmt.exported &&
      importedName !== 'default'
    ) {
      const target = readImportedModule(targetAnalysis.filePath, stmt.source.value)
      if (!target) continue
      const nextAnalysis = analyzeModuleScope(target.file, target.content)
      results.push(
        ...findExportedFunctionNodes(nextAnalysis, importedName, readImportedModule, visited),
      )
    }
  }

  return results
}

function getMutatedParamIndices(
  fromFile: string,
  specifier: string,
  importedName: string,
  readImportedModule: ReadImportedModule,
  visited = new Set<string>(),
): Set<number> {
  const target = readImportedModule(fromFile, specifier)
  if (!target) return new Set()
  const targetAnalysis = analyzeModuleScope(target.file, target.content)
  const exportedFns = findExportedFunctionNodes(
    targetAnalysis,
    importedName,
    readImportedModule,
    visited,
  )
  const mutatedIndices = new Set<number>()
  for (const {analysis: fnAnalysis, fn} of exportedFns) {
    if (!isFunctionNode(fn)) continue
    const fnChanged = getChangedBindings(fnAnalysis, readImportedModule, visited)
    const fnScope = fnAnalysis.nodeToScope.get(fn)
    if (!fnScope) continue
    fn.params.forEach((param, index) => {
      const names = extractPatternBindingNodes(param).map((item) => item.name)
      const isMutated = names.some((name) => {
        const binding = fnScope.bindings.get(name)
        return binding !== undefined && fnChanged.has(binding)
      })
      if (isMutated) {
        mutatedIndices.add(index)
      }
    })
  }
  return mutatedIndices
}

/**
 * Finds every AST site in `analysis` that mutates a variable's contents, along with the full
 * transitive set of `ScopeBinding`s affected (through aliases, wrapper objects, loops, callbacks,
 * `call`/`apply`/`bind`, returned functions, and imported local helpers).
 */
export function getMutationSites(
  analysis: ModuleScopeAnalysis,
  readImportedModule?: ReadImportedModule,
  visitedImports = new Set<string>(),
): MutationSite[] {
  const changed = new Set<ScopeBinding>()
  const sourcesByAlias = new Map<ScopeBinding, Set<ScopeBinding>>()
  const rawSites: RawMutationSite[] = []
  const callLinks: CallBindingLink[] = []

  function getBindings(nodes: Node[]): ScopeBinding[] {
    return nodes.flatMap((node) => {
      if (node.type !== 'Identifier') return []
      const scope = analysis.nodeToScope.get(node) ?? analysis.moduleScope
      return resolveBinding(scope, node.name) ?? []
    })
  }

  function markChanged(targetNode: Node, siteNode: Node): void {
    const directBindings = getBindings(getSourceVariables(targetNode))
    if (directBindings.length === 0) return
    directBindings.forEach((binding) => changed.add(binding))
    rawSites.push({node: siteNode, directBindings})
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

  // Follows `const run = add`, `const api = {add() {}}`, `const run = getAdder()`, and `fn.bind(...)`
  function resolveFunctions(callee: Node, seen = new Set<Node>()): Node[] {
    const target = unwrapExpression(callee)
    if (isFunctionNode(target) || isClassNode(target) || target.type === 'ObjectExpression') {
      return [target]
    }
    if (seen.has(target)) return []
    seen.add(target)
    if (target.type === 'Identifier') {
      const declNode = getBindings([target])[0]?.declNode
      if (!declNode) return []
      if (declNode.type !== 'VariableDeclarator') return [declNode]
      return declNode.init && declNode.id.type === 'Identifier'
        ? resolveFunctions(declNode.init, seen)
        : []
    }
    if (target.type === 'MemberExpression') {
      const name = getMemberName(target)
      if (name === 'bind') {
        return resolveFunctions(target.object, seen)
      }
      const owners = resolveFunctions(target.object, seen)
      if (name === null) return []
      const matched: Node[] = []
      for (const owner of owners) {
        if (owner.type !== 'ObjectExpression') continue
        const member = owner.properties.find(
          (prop) => prop.type === 'Property' && getMemberName(prop) === name,
        )
        if (member?.type === 'Property') {
          matched.push(...resolveFunctions(member.value, seen))
        }
      }
      return matched
    }
    if (target.type === 'CallExpression') {
      const innerCallee = unwrapExpression(target.callee)
      if (innerCallee.type === 'MemberExpression' && getMemberName(innerCallee) === 'bind') {
        return resolveFunctions(innerCallee.object, seen)
      }
      const calledFns = resolveFunctions(target.callee, seen)
      return calledFns.flatMap((fn) => collectReturnedFunctions(fn, resolveFunctions, seen))
    }
    return []
  }

  /** The code `new callee()` runs: constructors and instance field values, also inherited ones. */
  function resolveConstructors(callee: Node, seen = new Set<Node>()): Node[] {
    return resolveFunctions(callee).flatMap((target) => {
      if (isFunctionNode(target)) return [target]
      if (!isClassNode(target) || seen.has(target)) return []
      seen.add(target)
      const own = target.body.body.flatMap((member): Node[] => {
        if (member.type === 'MethodDefinition') {
          return member.kind === 'constructor' ? [member.value] : []
        }
        if (member.type !== 'PropertyDefinition' || member.static || !member.value) return []
        return isFunctionNode(unwrapExpression(member.value)) ? [] : [member.value]
      })
      return target.superClass ? [...own, ...resolveConstructors(target.superClass, seen)] : own
    })
  }

  function addParameter(
    fn: Node,
    index: number,
    argument: Node,
    argLinks?: Array<{paramBindings: ScopeBinding[]; argBindings: ScopeBinding[]}>,
  ): void {
    if (!isFunctionNode(fn)) return
    const last = fn.params.at(-1)
    const param = fn.params[index] ?? (last?.type === 'RestElement' ? last : undefined)
    if (!param) return
    const scope = analysis.nodeToScope.get(fn)
    const names = extractPatternBindingNodes(param).map((item) => item.name)
    const paramBindings = names.flatMap((name) => scope?.bindings.get(name) ?? [])
    addAliases(paramBindings, argument)
    if (argLinks) {
      const argBindings = getBindings(getSourceVariables(argument))
      if (paramBindings.length > 0 && argBindings.length > 0) {
        argLinks.push({paramBindings, argBindings})
      }
    }
  }

  function checkImportedHelperCall(calleeNode: Node, args: Node[], callNode: Node): void {
    if (!readImportedModule) return
    const target = unwrapExpression(calleeNode)
    let specifier: string | undefined
    let importedName: string | undefined

    if (target.type === 'Identifier') {
      const binding = getBindings([target])[0]
      if (binding?.kind === 'import') {
        const entry = analysis.importByLocalName.get(target.name)
        if (entry) {
          specifier = entry.importInfo.source
          importedName = entry.specifier.importedName
        }
      }
    } else if (target.type === 'MemberExpression') {
      const propName = getMemberName(target)
      const obj = unwrapExpression(target.object)
      if (propName && obj.type === 'Identifier') {
        const binding = getBindings([obj])[0]
        if (binding?.kind === 'import') {
          const entry = analysis.importByLocalName.get(obj.name)
          if (entry && entry.specifier.importedName === '*') {
            specifier = entry.importInfo.source
            importedName = propName
          }
        }
      }
    }

    if (!specifier || !importedName) return
    const mutatedIndices = getMutatedParamIndices(
      analysis.filePath,
      specifier,
      importedName,
      readImportedModule,
      new Set(visitedImports),
    )
    for (const index of mutatedIndices) {
      const arg = args[index]
      if (arg) markChanged(arg, callNode)
    }
  }

  function linkCallArguments(
    calleeNode: Node,
    args: Node[],
    callNode: Node,
    fns: Node[] = resolveFunctions(calleeNode).filter(isFunctionNode),
  ): void {
    const argLinks: CallBindingLink['argLinks'] = []
    for (const fn of fns) {
      args.forEach((argument, index) => addParameter(fn, index, argument, argLinks))
    }
    if (fns.length > 0) {
      callLinks.push({callNode, calleeFns: fns, argLinks})
    } else {
      checkImportedHelperCall(calleeNode, args, callNode)
    }
  }

  function visitCall(node: Extract<Node, {type: 'CallExpression'}>): void {
    const callee = unwrapExpression(node.callee)
    const method = callee.type === 'MemberExpression' ? getMemberName(callee) : null

    if (
      callee.type === 'MemberExpression' &&
      (method === 'call' || method === 'apply' || method === 'bind')
    ) {
      const targetFn = unwrapExpression(callee.object)
      // e.g. `Array.prototype.push.call(names, 'x')` or `[].splice.apply(names, [0, 1])`
      if (
        targetFn.type === 'MemberExpression' &&
        MUTATING_METHODS.has(getMemberName(targetFn) ?? '') &&
        node.arguments.length > 0
      ) {
        markChanged(node.arguments[0], node)
      }
      if (method === 'call' || method === 'bind') {
        linkCallArguments(targetFn, node.arguments.slice(1), node)
      } else if (method === 'apply') {
        const secondArg = node.arguments[1] ? unwrapExpression(node.arguments[1]) : undefined
        const applyArgs: Node[] =
          secondArg?.type === 'ArrayExpression'
            ? secondArg.elements.filter((el) => el !== null)
            : secondArg
              ? [secondArg]
              : []
        linkCallArguments(targetFn, applyArgs, node)
      }
      return
    }

    linkCallArguments(callee, node.arguments, node)

    if (callee.type !== 'MemberExpression' || method === null) return
    if (MUTATING_METHODS.has(method)) markChanged(callee.object, node)

    const receiver = unwrapExpression(callee.object)
    if (
      receiver.type === 'Identifier' &&
      receiver.name === 'Object' &&
      OBJECT_MUTATING_METHODS.has(method) &&
      node.arguments.length > 0
    ) {
      markChanged(node.arguments[0], node)
    }
    if (
      receiver.type === 'Identifier' &&
      receiver.name === 'Reflect' &&
      REFLECT_MUTATING_METHODS.has(method) &&
      node.arguments.length > 0
    ) {
      markChanged(node.arguments[0], node)
    }
    if (method === 'assign' && node.arguments.length > 0) {
      markChanged(node.arguments[0], node)
    }

    // `items.forEach((item) => …)` hands out what `items` holds, except for the accumulator of
    // `items.reduce((all, item) => …)`
    const firstItem = method.startsWith('reduce') ? 1 : 0
    for (const argument of node.arguments) {
      const callbacks = resolveFunctions(argument).filter(isFunctionNode)
      for (const callback of callbacks) {
        const argLinks: Array<{paramBindings: ScopeBinding[]; argBindings: ScopeBinding[]}> = []
        for (let index = firstItem; index < callback.params.length; index++) {
          addParameter(callback, index, callee.object, argLinks)
        }
        callLinks.push({callNode: node, calleeFns: [callback], argLinks})
      }
    }
  }

  function visit(node: Node): void {
    switch (node.type) {
      case 'AssignmentExpression': {
        const target = unwrapExpression(node.left)
        if (target.type === 'MemberExpression') markChanged(target, node)
        else addAliases(getPatternBindings(target), node.right)
        break
      }
      case 'AssignmentPattern':
        addAliases(getPatternBindings(node.left), node.right)
        break
      case 'CallExpression':
        visitCall(node)
        break
      case 'NewExpression':
        linkCallArguments(node.callee, node.arguments, node, resolveConstructors(node.callee))
        break
      case 'ForInStatement':
      case 'ForOfStatement': {
        const targets =
          node.left.type === 'VariableDeclaration'
            ? node.left.declarations.map(({id}) => id)
            : [unwrapExpression(node.left)]
        for (const target of targets) {
          if (target.type === 'MemberExpression') markChanged(target, node)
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
          if (target.type === 'MemberExpression') markChanged(target, node)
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

  // Propagate changed bindings transitively through aliases
  for (const binding of changed) {
    sourcesByAlias.get(binding)?.forEach((source) => changed.add(source))
  }

  function expandSources(initial: ScopeBinding[]): Set<ScopeBinding> {
    const out = new Set<ScopeBinding>(initial)
    for (const binding of out) {
      sourcesByAlias.get(binding)?.forEach((source) => out.add(source))
    }
    return out
  }

  const sites: MutationSite[] = rawSites.map((raw) => ({
    node: raw.node,
    bindings: expandSources(raw.directBindings),
  }))

  // Record callsites whose argument flows into a mutated parameter
  for (const link of callLinks) {
    const callMutated = new Set<ScopeBinding>()
    for (const {paramBindings, argBindings} of link.argLinks) {
      if (paramBindings.some((pb) => changed.has(pb))) {
        for (const b of expandSources(argBindings)) callMutated.add(b)
      }
    }
    if (callMutated.size > 0) {
      sites.push({node: link.callNode, bindings: callMutated})
    }
  }

  // Propagate mutations from local functions to their callsites (e.g. `export const register = () => pushX()`
  // or `export const register = getAdder()`)
  let changedSize = -1
  while (changedSize !== sites.length) {
    changedSize = sites.length
    const mutationsByFn = new Map<Node, Set<ScopeBinding>>()
    for (const link of callLinks) {
      for (const fn of link.calleeFns) {
        if (mutationsByFn.has(fn)) continue
        const fnMutations = new Set<ScopeBinding>()
        for (const site of sites) {
          if (site.node.start >= fn.start && site.node.end <= fn.end) {
            for (const b of site.bindings) {
              if (b.scope === analysis.moduleScope) fnMutations.add(b)
            }
          }
        }
        mutationsByFn.set(fn, fnMutations)
      }
    }
    for (const link of callLinks) {
      const propagated = new Set<ScopeBinding>()
      for (const fn of link.calleeFns) {
        mutationsByFn.get(fn)?.forEach((b) => propagated.add(b))
      }
      if (propagated.size === 0) continue
      const existing = sites.find((s) => s.node === link.callNode)
      if (existing) {
        const before = existing.bindings.size
        propagated.forEach((b) => existing.bindings.add(b))
        if (existing.bindings.size > before) changedSize = -1
      } else {
        sites.push({node: link.callNode, bindings: propagated})
      }
    }
  }

  return sites
}

/**
 * Finds the variables whose contents a module changes. A change through another name counts for the
 * original too: `const list = names; list.push('x')` changes `names`.
 */
export function getChangedBindings(
  analysis: ModuleScopeAnalysis,
  readImportedModule?: ReadImportedModule,
  visitedImports?: Set<string>,
): Set<ScopeBinding> {
  const result = new Set<ScopeBinding>()
  for (const site of getMutationSites(analysis, readImportedModule, visitedImports)) {
    site.bindings.forEach((binding) => result.add(binding))
  }
  return result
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
