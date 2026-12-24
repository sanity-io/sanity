import {type Node} from 'oxc-parser'

import {
  type FunctionNode,
  getChildNodes,
  getMemberName,
  getParameters,
  isFunctionNode,
} from './astNodes'
import {RULE_CALLBACK_METHODS} from './globals'
import {type ModuleNode, type ReadImportedModule, ValueResolver} from './resolveValue'
import {
  collectSubtreeReferences,
  extractPatternBindingNodes,
  getExportName,
  getStaticPropertyName,
  getStaticStringKey,
  type LexicalScope,
  type ModuleScopeAnalysis,
  resolveBinding,
  type ScopeBinding,
  unwrapExpression,
} from './scope'

interface Mention {
  node: Node
  analysis: ModuleScopeAnalysis
}

const TYPE_ONLY_NODES = new Set<string>([
  'TSInterfaceDeclaration',
  'TSTypeAliasDeclaration',
  'TSTypeAnnotation',
  'TSTypeParameterDeclaration',
  'TSTypeParameterInstantiation',
])

const ITEM_CALLBACK_METHODS = new Set([
  'every',
  'filter',
  'find',
  'findIndex',
  'flatMap',
  'forEach',
  'map',
  'some',
])

/** Context properties that hold content, whose fields may be called anything. */
const CONTENT_PROPERTIES = new Set(['document', 'parent'])

interface MentionOptions {
  readImportedModule?: ReadImportedModule
  /** The context of a `hidden` callback also holds the field value, as `value`. */
  isHiddenCallback: boolean
}

type References = ReturnType<typeof collectSubtreeReferences>['references']

/**
 * A position that receives the validated value or a part of the document (`content`), or the
 * context of a `hidden` callback (`context`).
 */
type KnownArgument = `${'content' | 'context'}:${number}`

interface KnownCall {
  callee: Node
  knownArguments: KnownArgument[]
}

interface KnownFunction extends ModuleNode {
  node: FunctionNode
  knownParameters: KnownArgument[]
}

/**
 * Finds a read of anything called `currentUser` in `root` or in the code it refers to, also in
 * other source modules. It does not ask where the value comes from, so that it still finds reads
 * the context tracking lost. Only fields of the validated value and document are left out.
 */
export function findCurrentUserMention(
  root: Node,
  rootAnalysis: ModuleScopeAnalysis,
  {readImportedModule, isHiddenCallback}: MentionOptions,
): Mention | null {
  const resolver = new ValueResolver(rootAnalysis, readImportedModule)
  const visited = new Map<Node, Set<string>>()
  const visitedExports = new Set<string>()
  const hiddenContexts = new Set<Node>()
  if (isHiddenCallback) {
    for (const {kind, ...callback} of resolver.resolve(root, rootAnalysis)) {
      if (kind !== 'function' || !('node' in callback) || !isFunctionNode(callback.node)) continue
      addPattern(hiddenContexts, getParameters(callback.node)[0])
    }
  }

  function searchExport(from: ModuleScopeAnalysis, source: string, name: string): Mention | null {
    const analysis = resolver.getImportedAnalysis(from, source)
    const visitKey = `${analysis?.filePath}#${name}`
    if (!analysis || visitedExports.has(visitKey)) return null
    visitedExports.add(visitKey)

    for (const decl of analysis.declarations) {
      if (name !== '*' && !decl.exportNames.includes(name)) continue
      if (name === '*' && decl.exportNames.length === 0) continue
      const found = search(decl.innerNode, analysis)
      if (found) return found
    }
    for (const stmt of analysis.program.body) {
      let found: Mention | null = null
      if (stmt.type === 'ExportDefaultDeclaration' && (name === 'default' || name === '*')) {
        found = search(stmt.declaration, analysis)
      } else if (stmt.type === 'ExportAllDeclaration' && stmt.exportKind !== 'type') {
        const exported = stmt.exported ? getExportName(stmt.exported) : null
        if (exported === null || exported === name || name === '*') {
          found = searchExport(analysis, stmt.source.value, exported === null ? name : '*')
        }
      } else if (stmt.type === 'ExportNamedDeclaration' && stmt.exportKind !== 'type') {
        for (const spec of stmt.specifiers) {
          if (name !== '*' && getExportName(spec.exported) !== name) continue
          const localName = getExportName(spec.local)
          const imported = analysis.importByLocalName.get(localName)
          if (stmt.source) found ??= searchExport(analysis, stmt.source.value, localName)
          else if (imported) {
            const {importInfo, specifier} = imported
            found ??= searchExport(analysis, importInfo.source, specifier.importedName)
          }
        }
      }
      if (found) return found
    }
    return null
  }

  /**
   * The functions that `node` calls through `binding`, or `null` when it may do more with it than
   * calling functions that are known.
   */
  function getKnownFunctions(
    binding: ScopeBinding,
    calls: Map<ScopeBinding, KnownCall[]>,
    references: References,
    node: Node,
    analysis: ModuleScopeAnalysis,
  ): KnownFunction[] | null {
    const known = calls.get(binding) ?? []
    // A function that is also passed around may be called with anything
    const uses = references.filter((ref) => ref.resolvedBinding === binding).length
    if (known.length !== uses || binding.mutated) return null
    const functions: KnownFunction[] = []
    for (const {callee, knownArguments} of known) {
      const owners =
        callee.type === 'MemberExpression' ? resolver.resolve(callee.object, analysis) : []
      // Other methods of `helpers` may call this one with something else
      if (owners.some((owner) => 'node' in owner && usesThis(owner.node))) return null
      const values = resolver.resolve(callee, analysis)
      if (values.length === 0) return null
      for (const value of values) {
        if (value.kind !== 'function') return null
        // A function from a factory can use what the factory was called with
        const factory = getEnclosingFunction(value.node, value.analysis)
        const isAround = factory && contains(factory, node)
        const isInside = contains(node, value.node)
        if (factory && !(value.analysis === analysis && (isAround || isInside))) return null
        functions.push({...value, knownParameters: knownArguments})
      }
    }
    return functions
  }

  // `knownParameters` are the positions in which every call passes content or the context
  function search(
    node: Node,
    analysis: ModuleScopeAnalysis,
    knownParameters: KnownArgument[] = [],
  ): Mention | null {
    const visitedWith = visited.get(node) ?? new Set()
    if (visitedWith.has(knownParameters.join())) return null
    visited.set(node, visitedWith.add(knownParameters.join()))

    const {references} = collectSubtreeReferences(node, analysis)
    const bindings = new Set(references.flatMap(({resolvedBinding}) => resolvedBinding ?? []))
    const isInside = ({declNode}: ScopeBinding) => contains(node, declNode)
    const contentPatterns = new Set<Node>()
    const contextPatterns = new Set(hiddenContexts)
    const addKnownParameters = (fn: FunctionNode, positions: KnownArgument[]) => {
      for (const position of positions) {
        const [holds, index] = position.split(':')
        addPattern(
          holds === 'content' ? contentPatterns : contextPatterns,
          getParameters(fn)[Number(index)],
        )
      }
    }
    if (isFunctionNode(node)) addKnownParameters(node, knownParameters)

    // What the functions declared in here receive is known once their calls have been seen
    let found: ReturnType<typeof findMentionsInside>
    let knownPatterns: number
    do {
      knownPatterns = contentPatterns.size + contextPatterns.size
      found = findMentionsInside(node, analysis, contentPatterns, contextPatterns)
      const received = new Map<FunctionNode, KnownArgument[]>()
      const unknown: Node[] = []
      for (const binding of bindings) {
        if (!isInside(binding)) continue
        const functions = getKnownFunctions(binding, found.calls, references, node, analysis)
        if (!functions) {
          unknown.push(binding.declNode)
          continue
        }
        for (const {node: fn, knownParameters: positions} of functions) {
          const others = received.get(fn) ?? positions
          received.set(
            fn,
            positions.filter((position) => others.includes(position)),
          )
        }
      }
      for (const [fn, positions] of received) {
        // With `const run = check`, what `run` receives says nothing about a call of `check`
        const factory = getEnclosingFunction(fn, analysis)
        const isUnknown = unknown.some(
          (decl) => contains(decl, fn) && !(factory && contains(decl, factory)),
        )
        if (isUnknown) continue
        addKnownParameters(fn, positions)
      }
    } while (contentPatterns.size + contextPatterns.size > knownPatterns)
    if (found.mentions.length > 0) return {node: found.mentions[0], analysis}

    for (const binding of bindings) {
      if (isInside(binding)) continue
      const functions = getKnownFunctions(binding, found.calls, references, node, analysis)
      let mention: Mention | null = null
      if (functions) {
        for (const fn of functions) mention ??= search(fn.node, fn.analysis, fn.knownParameters)
      } else if (binding.kind === 'import') {
        const imported = analysis.importByLocalName.get(binding.name)
        if (imported) {
          const {importInfo, specifier} = imported
          mention = searchExport(analysis, importInfo.source, specifier.importedName)
        }
      } else {
        mention = search(binding.declNode, analysis)
      }
      if (mention) return mention
    }
    return null
  }

  return search(root, rootAnalysis)
}

function contains(outer: Node, inner: Node): boolean {
  return outer.start <= inner.start && outer.end >= inner.end
}

/** Whether `node` or a function inside it reads `this`. */
export function usesThis(node: Node): boolean {
  return node.type === 'ThisExpression' || getChildNodes(node).some(usesThis)
}

function getEnclosingFunction(node: FunctionNode, analysis: ModuleScopeAnalysis): Node | null {
  let scope: LexicalScope | null = analysis.nodeToScope.get(node)?.parent ?? null
  while (scope && scope.kind !== 'function') scope = scope.parent
  return scope?.node ?? null
}

function addPattern(patterns: Set<Node>, pattern: Node | undefined): void {
  // `...args` also holds the arguments after this one
  if (!pattern || pattern.type === 'RestElement') return
  patterns.add(pattern)
  if (pattern.type === 'AssignmentPattern') patterns.add(pattern.left)
}

/**
 * Finds the mentions in `root` itself, and the calls in it. `contentPatterns` are the parameters
 * and patterns that receive content, and `contextPatterns` the ones that receive the context of a
 * `hidden` callback. The ones found on the way are added.
 */
function findMentionsInside(
  root: Node,
  analysis: ModuleScopeAnalysis,
  contentPatterns: Set<Node>,
  contextPatterns: Set<Node>,
): {mentions: Node[]; calls: Map<ScopeBinding, KnownCall[]>} {
  const mentions: Node[] = []
  const calls = new Map<ScopeBinding, KnownCall[]>()

  function getBinding(node: Extract<Node, {type: 'Identifier'}>): ScopeBinding | null {
    return resolveBinding(analysis.nodeToScope.get(node) ?? analysis.moduleScope, node.name)
  }

  function isContentProperty(name: string | null, owner: Node): boolean {
    if (name === null) return false
    if (CONTENT_PROPERTIES.has(name)) return true
    return name === 'value' && (contextPatterns.has(owner) || isHiddenContext(owner))
  }

  function isHiddenContext(node: Node, seen = new Set<ScopeBinding>()): boolean {
    const target = unwrapExpression(node)
    if (target.type !== 'Identifier') return false
    const binding = getBinding(target)
    if (!binding || binding.mutated || seen.has(binding)) return false
    seen.add(binding)
    const {declNode} = binding
    if (declNode.type !== 'VariableDeclarator') return contextPatterns.has(declNode)
    return (
      declNode.id.type === 'Identifier' &&
      declNode.init !== null &&
      isHiddenContext(declNode.init, seen)
    )
  }

  /** Whether `node` is the value passed to a `custom` callback, or part of the document. */
  function isContent(node: Node, seen = new Set<ScopeBinding>()): boolean {
    const target = unwrapExpression(node)
    if (target.type === 'ChainExpression') return isContent(target.expression, seen)
    if (target.type === 'LogicalExpression') {
      return isContent(target.left, seen) && isContent(target.right, seen)
    }
    if (target.type === 'ObjectExpression') return target.properties.length === 0
    if (target.type === 'MemberExpression') {
      return (
        isContentProperty(getMemberName(target), target.object) || isContent(target.object, seen)
      )
    }
    if (target.type !== 'Identifier') return false
    const binding = getBinding(target)
    if (!binding || binding.mutated || seen.has(binding)) return false
    seen.add(binding)
    const {declNode, name} = binding
    if (contentPatterns.has(declNode)) return true
    // `const author = value.author`, or `{document}` in the parameters or a declaration
    if (declNode.type !== 'VariableDeclarator') return holdsContent(declNode, name)
    if (!declNode.init) return false
    return isContent(declNode.init, seen) || holdsContent(declNode.id, name)
  }

  /** Whether `pattern` takes `name` from a property that holds content. */
  function holdsContent(pattern: Node, name: string): boolean {
    const target = pattern.type === 'AssignmentPattern' ? pattern.left : pattern
    if (target.type !== 'ObjectPattern') return false
    return target.properties.some(
      (prop) =>
        prop.type === 'Property' &&
        extractPatternBindingNodes(prop.value).some((item) => item.name === name) &&
        (isContentProperty(getStaticPropertyName(prop), target) || holdsContent(prop.value, name)),
    )
  }

  function recordCall(target: Node, knownArguments: KnownArgument[]): void {
    const callee = unwrapExpression(target)
    // `check.bind(value)` passes its arguments on in other positions
    if (callee.type === 'MemberExpression' && getMemberName(callee) === 'bind') return
    let owner = callee
    while (owner.type === 'MemberExpression') owner = unwrapExpression(owner.object)
    const binding = owner.type === 'Identifier' ? getBinding(owner) : null
    if (!binding) return
    calls.set(binding, [...(calls.get(binding) ?? []), {callee, knownArguments}])
  }

  function visitCall(node: Extract<Node, {type: 'CallExpression'}>): void {
    const callee = unwrapExpression(node.callee)
    const [first] = node.arguments
    const callback = first && unwrapExpression(first)
    if (callee.type === 'MemberExpression' && callback) {
      const method = getMemberName(callee) ?? ''
      // The first argument is the validated value, or an item of a list in the content
      if (
        RULE_CALLBACK_METHODS.has(method) ||
        (ITEM_CALLBACK_METHODS.has(method) && isContent(callee.object))
      ) {
        if (isFunctionNode(callback)) addPattern(contentPatterns, getParameters(callback)[0])
        else recordCall(callback, ['content:0'])
      }
    }
    const spread = node.arguments.findIndex((arg) => arg.type === 'SpreadElement')
    const positional = spread < 0 ? node.arguments : node.arguments.slice(0, spread)
    recordCall(
      callee,
      positional.flatMap((arg, index): KnownArgument[] => {
        if (isContent(arg)) return [`content:${index}`]
        return isHiddenContext(arg) ? [`context:${index}`] : []
      }),
    )
  }

  function visit(node: Node): void {
    if (TYPE_ONLY_NODES.has(node.type)) return
    switch (node.type) {
      case 'TSAsExpression':
      case 'TSSatisfiesExpression':
      case 'TSTypeAssertion':
        visit(node.expression)
        return
      case 'Literal':
      case 'TemplateLiteral':
        if (getStaticStringKey(node) === 'currentUser') mentions.push(node)
        break
      case 'MemberExpression':
        if (getMemberName(node) !== 'currentUser') break
        if (!isContent(node.object)) mentions.push(node)
        visit(node.object)
        return
      case 'ObjectPattern':
        for (const prop of node.properties) {
          const name = getStaticPropertyName(prop)
          if (
            prop.type === 'Property' &&
            (contentPatterns.has(node) || isContentProperty(name, node))
          ) {
            addPattern(contentPatterns, prop.value)
          } else if (name === 'currentUser') {
            mentions.push(prop)
          }
        }
        visitProperties(node.properties)
        return
      case 'ObjectExpression':
        // Writing a property of that name reads nothing
        visitProperties(node.properties)
        return
      case 'VariableDeclarator':
        if (node.init && isContent(node.init)) addPattern(contentPatterns, node.id)
        if (node.init && isHiddenContext(node.init)) addPattern(contextPatterns, node.id)
        break
      case 'CallExpression':
        visitCall(node)
        break
      default:
        break
    }
    getChildNodes(node).forEach(visit)
  }

  /** Visits the values, and the keys that are not known. */
  function visitProperties(properties: Node[]): void {
    for (const prop of properties) {
      if (prop.type !== 'Property') {
        visit(prop)
        continue
      }
      if (getStaticPropertyName(prop) === null) visit(prop.key)
      visit(prop.value)
    }
  }

  visit(root)
  return {mentions, calls}
}
