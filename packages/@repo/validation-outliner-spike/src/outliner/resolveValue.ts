import {type Node} from 'oxc-parser'

import {
  type ClassNode,
  type FunctionNode,
  getChildNodes,
  getMemberName,
  getReturnedNodes,
  isClassNode,
  isFunctionNode,
} from './astNodes'
import {
  analyzeModuleScope,
  extractPatternBindingNodes,
  getExportName,
  getStaticPropertyName,
  type LexicalScope,
  type ModuleScopeAnalysis,
  resolveBinding,
  type ScopeBinding,
  unwrapExpression,
} from './scope'

export type ReadImportedModule = (
  fromFile: string,
  specifier: string,
) => {file: string; content: string} | undefined

type CallNode = Extract<Node, {type: 'CallExpression'}>
type ObjectNode = Extract<Node, {type: 'ObjectExpression'}>

export interface ModuleNode {
  analysis: ModuleScopeAnalysis
  node: Node
}

/** Methods of strings, arrays, sets and maps that return `true` or `false`. */
const PREDICATE_METHODS = new Set<string>([
  'endsWith',
  'every',
  'has',
  'includes',
  'isArray',
  'some',
  'startsWith',
  'test',
])

/** Whether `name` is annotated as a boolean, also through `{flag}: {flag: boolean}`. */
function isDeclaredBoolean(pattern: Node, name: string): boolean {
  const target = pattern.type === 'AssignmentPattern' ? pattern.left : pattern
  if (target.type !== 'Identifier' && target.type !== 'ObjectPattern') return false
  const type = target.typeAnnotation?.typeAnnotation
  if (target.type === 'Identifier') return type?.type === 'TSBooleanKeyword'
  if (type?.type !== 'TSTypeLiteral') return false
  const key = target.properties.flatMap((prop) =>
    prop.type === 'Property' &&
    extractPatternBindingNodes(prop.value).some((item) => item.name === name)
      ? [getStaticPropertyName(prop)]
      : [],
  )[0]
  return type.members.some(
    (member) =>
      member.type === 'TSPropertySignature' &&
      !member.computed &&
      member.key.type === 'Identifier' &&
      member.key.name === key &&
      member.typeAnnotation?.typeAnnotation.type === 'TSBooleanKeyword',
  )
}

/**
 * What a name or expression stands for. `external` is anything from a module that is not read.
 * `fn.bind(value)` gives a `bound` value for the call of `bind`, next to `fn` itself if it is known.
 * `member` is one that no code declares, such as `names.push`, with what it is read from if known.
 * `global` is a name that is not declared either, such as `Object`.
 */
export type ResolvedValue =
  | {kind: 'function'; analysis: ModuleScopeAnalysis; node: FunctionNode; isBound?: boolean}
  | {kind: 'bound'; analysis: ModuleScopeAnalysis; node: CallNode}
  | {kind: 'object'; analysis: ModuleScopeAnalysis; node: ObjectNode}
  | {kind: 'class' | 'instance'; analysis: ModuleScopeAnalysis; node: ClassNode}
  | {kind: 'namespace'; analysis: ModuleScopeAnalysis}
  | {kind: 'external'; source: string; importedName: string}
  | {kind: 'member'; name: string; owner?: ModuleNode; ownerValues: ResolvedValue[]}
  | {kind: 'global'; name: string}

// `registry.get(key)` and `Object.values(registry)` hand out what `registry` holds
export const HELD_VALUE_METHODS = new Set<string>([
  'at',
  'entries',
  'find',
  'findLast',
  'get',
  'pop',
  'shift',
  'values',
])

const COLLECTIONS = new Set<string>(['Array', 'Map', 'Set', 'WeakMap', 'WeakSet'])

const GLOBAL_OBJECTS = new Set<string>(['globalThis', 'self', 'window'])

/**
 * What `this` is in some code. In a constructor or a field value it is an object that nothing else
 * can see yet, so that is kept apart from `this` in the other methods.
 */
export interface ThisContext {
  /** `call` is for a plain function, where it depends on the call. */
  kind: 'call' | 'construction' | 'instance' | 'object' | 'static'
  owner: ClassNode | FunctionNode | ObjectNode
  /** Stands for `this`, so that it can be tracked like a variable. */
  binding: ScopeBinding
}

interface ThisContexts {
  /** By `this` and `super` expression, and by method. */
  byNode: Map<Node, ThisContext>
  byOwner: Map<Node, Map<ThisContext['kind'], ThisContext>>
}

const thisContextsByAnalysis = new WeakMap<ModuleScopeAnalysis, ThisContexts>()

export function getThisContexts(analysis: ModuleScopeAnalysis): ThisContexts {
  const known = thisContextsByAnalysis.get(analysis)
  if (known) return known
  const contexts: ThisContexts = {byNode: new Map(), byOwner: new Map()}
  thisContextsByAnalysis.set(analysis, contexts)

  function getContext(owner: ThisContext['owner'], kind: ThisContext['kind']): ThisContext {
    const ofOwner = contexts.byOwner.get(owner) ?? new Map<ThisContext['kind'], ThisContext>()
    contexts.byOwner.set(owner, ofOwner)
    const scope: LexicalScope = analysis.nodeToScope.get(owner) ?? analysis.moduleScope
    const context = ofOwner.get(kind) ?? {
      kind,
      owner,
      // A scope of its own keeps it from counting as a variable of the module
      binding: {
        name: 'this',
        kind: 'param',
        declNode: owner,
        scope: {...scope, kind: 'function', bindings: new Map()},
        mutated: false,
      },
    }
    ofOwner.set(kind, context)
    return context
  }

  function walkFunction(fn: FunctionNode, context: ThisContext | null): void {
    if (context) contexts.byNode.set(fn, context)
    getChildNodes(fn).forEach((child) => walk(child, context))
  }

  function walk(node: Node, context: ThisContext | null): void {
    if (node.type === 'ThisExpression' || node.type === 'Super') {
      if (context) contexts.byNode.set(node, context)
      return
    }
    if (isClassNode(node)) {
      if (node.superClass) walk(node.superClass, context)
      for (const member of node.body.body) {
        if (member.type === 'MethodDefinition') {
          walk(member.key, context)
          const kind = member.static
            ? 'static'
            : member.kind === 'constructor'
              ? 'construction'
              : 'instance'
          if (isFunctionNode(member.value)) walkFunction(member.value, getContext(node, kind))
        } else if (member.type === 'PropertyDefinition') {
          walk(member.key, context)
          if (!member.value) continue
          const value = unwrapExpression(member.value)
          // A function in a field only runs once the object is there
          const kind = member.static
            ? 'static'
            : isFunctionNode(value)
              ? 'instance'
              : 'construction'
          if (isFunctionNode(value)) walkFunction(value, getContext(node, kind))
          else walk(value, getContext(node, kind))
        } else {
          getChildNodes(member).forEach((child) => walk(child, getContext(node, 'static')))
        }
      }
      return
    }
    if (node.type === 'ObjectExpression') {
      for (const prop of node.properties) {
        const value = prop.type === 'Property' ? unwrapExpression(prop.value) : null
        if (prop.type === 'Property' && value?.type === 'FunctionExpression') {
          walk(prop.key, context)
          walkFunction(value, getContext(node, 'object'))
        } else {
          walk(prop, context)
        }
      }
      return
    }
    if (node.type === 'FunctionDeclaration' || node.type === 'FunctionExpression') {
      walkFunction(node, getContext(node, 'call'))
      return
    }
    getChildNodes(node).forEach((child) => walk(child, context))
  }

  walk(analysis.program, null)
  return contexts
}

/** A value assigned to `pattern`, which is only set when it is not a plain name. */
interface LaterValue extends ModuleNode {
  pattern?: Node
}

interface FoundExport extends ModuleNode {
  binding?: ScopeBinding
  /** Set for `export * as name from` a module that is read. */
  namespace?: ModuleScopeAnalysis
  /** Set when the export comes from a module that is not read. */
  source?: string
  /** Set for `export * from` a module that is not read, which may not have the name. */
  isGuess?: boolean
}

interface LaterMember {
  name: string | null
  value: ModuleNode
  /** Whether the member holds the value, as after `api.handlers.push(run)`. */
  isItem: boolean
}

/** Leaves out code that is there twice, such as what both sides of a condition return. */
function uniqueValues(values: ResolvedValue[]): ResolvedValue[] {
  const seen = new Map<Node, Set<string>>()
  return values.filter((value) => {
    if (!('node' in value)) return true
    const key = `${value.kind}:${value.kind === 'function' && value.isBound}`
    const keys = seen.get(value.node) ?? new Set()
    seen.set(value.node, keys)
    return !keys.has(key) && keys.add(key)
  })
}

/** Follows names, members, calls and imports to the functions, classes and objects they stand for. */
export class ValueResolver {
  /** Values a variable or parameter gets after its declaration. */
  readonly #laterValues = new Map<ScopeBinding, LaterValue[]>()
  /** Values stored on an object or class after its declaration, as in `api.run = push`. */
  readonly #laterMembers = new Map<Node, LaterMember[]>()
  readonly #analyses = new Map<string, ModuleScopeAnalysis>()
  readonly #readImportedModule: ReadImportedModule | undefined
  #laterValueCount = 0
  /** What `resolve` found for each node when there were `#resolvedCount` later values. */
  readonly #resolved = new Map<Node, ResolvedValue[]>()
  #resolvedCount = 0
  /** Nodes that lead back to themselves. What is found on the way there is incomplete. */
  readonly #recursive = new Set<Node>()

  constructor(root: ModuleScopeAnalysis, readImportedModule?: ReadImportedModule) {
    this.#analyses.set(root.filePath, root)
    this.#readImportedModule = readImportedModule
  }

  get laterValueCount(): number {
    return this.#laterValueCount
  }

  addLaterValue(binding: ScopeBinding, value: LaterValue): void {
    const values = this.#laterValues.get(binding) ?? []
    if (values.some(({node}) => node === value.node)) return
    values.push(value)
    this.#laterValues.set(binding, values)
    this.#laterValueCount++
  }

  addLaterMember(
    owner: ResolvedValue,
    name: string | null,
    value: ModuleNode,
    isItem = false,
  ): void {
    if (owner.kind !== 'object' && owner.kind !== 'class' && owner.kind !== 'instance') return
    const members = this.#laterMembers.get(owner.node) ?? []
    if (members.some((item) => item.value.node === value.node && item.name === name)) return
    members.push({name, value, isItem})
    this.#laterMembers.set(owner.node, members)
    this.#laterValueCount++
  }

  getBinding(name: string, node: Node, analysis: ModuleScopeAnalysis): ScopeBinding | null {
    return resolveBinding(analysis.nodeToScope.get(node) ?? analysis.moduleScope, name)
  }

  getImportedAnalysis(from: ModuleScopeAnalysis, source: string): ModuleScopeAnalysis | undefined {
    const file = this.#readImportedModule?.(from.filePath, source)
    if (!file) return undefined
    const analysis = this.#analyses.get(file.file) ?? analyzeModuleScope(file.file, file.content)
    this.#analyses.set(file.file, analysis)
    return analysis
  }

  resolve(root: Node, analysis: ModuleScopeAnalysis, active = new Set<Node>()): ResolvedValue[] {
    const node = unwrapExpression(root)
    if (isFunctionNode(node)) return [{kind: 'function', analysis, node}]
    if (isClassNode(node)) return [{kind: 'class', analysis, node}]
    if (node.type === 'ObjectExpression') return [{kind: 'object', analysis, node}]
    if (active.has(node)) {
      this.#recursive.add(node)
      return []
    }
    if (this.#resolvedCount !== this.#laterValueCount) {
      this.#resolved.clear()
      this.#resolvedCount = this.#laterValueCount
    }
    const known = this.#resolved.get(node)
    if (known) return known
    active.add(node)
    const values = uniqueValues(this.#resolveActive(node, analysis, active))
    active.delete(node)
    this.#recursive.delete(node)
    if (this.#recursive.size === 0) this.#resolved.set(node, values)
    return values
  }

  #resolveActive(node: Node, analysis: ModuleScopeAnalysis, active: Set<Node>): ResolvedValue[] {
    const resolveAll = (nodes: Node[]) =>
      nodes.flatMap((item) => this.resolve(item, analysis, active))
    switch (node.type) {
      case 'Identifier': {
        const binding = this.getBinding(node.name, node, analysis)
        return binding
          ? this.resolveVariable(binding, analysis, active)
          : [{kind: 'global', name: node.name}]
      }
      case 'ThisExpression':
      case 'Super': {
        const context = getThisContexts(analysis).byNode.get(node)
        if (!context) return []
        const {owner} = context
        if (isFunctionNode(owner)) return this.resolveVariable(context.binding, analysis, active)
        if (!isClassNode(owner)) return [{kind: 'object', analysis, node: owner}]
        const kind = context.kind === 'static' ? 'class' : 'instance'
        if (node.type === 'ThisExpression') return [{kind, analysis, node: owner}]
        if (!owner.superClass) return []
        return this.resolve(owner.superClass, analysis, active).map((value) =>
          value.kind === 'class' ? {...value, kind} : value,
        )
      }
      // Any item, since `run` in `for (const run of [push, sort])` stands for each of them
      case 'ArrayExpression':
        return resolveAll(
          node.elements
            .filter((item) => item !== null)
            .map((item) => (item.type === 'SpreadElement' ? item.argument : item)),
        )
      case 'ChainExpression':
        return resolveAll([node.expression])
      case 'LogicalExpression':
        return resolveAll([node.left, node.right])
      case 'ConditionalExpression':
        return resolveAll([node.consequent, node.alternate])
      case 'AssignmentExpression':
        return resolveAll([node.right])
      case 'SequenceExpression':
        return resolveAll(node.expressions.slice(-1))
      case 'MemberExpression': {
        const name = getMemberName(node) ?? this.#getConstantKey(node, analysis)
        const owners = this.resolve(node.object, analysis, active)
        return this.#getMembers(owners, name, {analysis, node: node.object}, active)
      }
      case 'NewExpression':
        return this.resolve(node.callee, analysis, active).flatMap((value) =>
          value.kind === 'class'
            ? [{...value, kind: 'instance'}]
            : value.kind === 'global' && COLLECTIONS.has(value.name)
              ? resolveAll(node.arguments)
              : [],
        )
      case 'CallExpression': {
        const callee = unwrapExpression(node.callee)
        if (this.getFunctionMethod(callee, analysis, active) === 'bind') {
          const targets =
            callee.type === 'MemberExpression' ? this.resolve(callee.object, analysis, active) : []
          return [
            ...targets.flatMap((value): ResolvedValue[] => {
              if (!('analysis' in value) && value.kind !== 'external') return []
              if (value.kind === 'bound') return []
              return [value.kind === 'function' ? {...value, isBound: true} : value]
            }),
            {kind: 'bound', analysis, node},
          ]
        }
        return this.resolve(callee, analysis, active).flatMap((value) => {
          if (value.kind === 'function') {
            return getReturnedNodes(value.node).flatMap((item) =>
              this.resolve(item, value.analysis, active),
            )
          }
          if (value.kind !== 'member' || !HELD_VALUE_METHODS.has(value.name)) return []
          const isObjectHelper = value.ownerValues.some(
            (owner) => owner.kind === 'global' && owner.name === 'Object',
          )
          if (!isObjectHelper) return value.ownerValues
          return resolveAll(node.arguments.slice(0, 1)).flatMap((item) =>
            this.getMember(item, null, active),
          )
        })
      }
      default:
        return []
    }
  }

  /**
   * The name of the `Function` method that `callee` reads, unless an object, class or module has a
   * member of its own with that name, as in `api.call(names)`.
   */
  getFunctionMethod(
    callee: Node,
    analysis: ModuleScopeAnalysis,
    active = new Set<Node>(),
  ): 'apply' | 'bind' | 'call' | null {
    const node = unwrapExpression(callee)
    const name = node.type === 'MemberExpression' ? getMemberName(node) : null
    if (node.type !== 'MemberExpression') return null
    if (name !== 'apply' && name !== 'bind' && name !== 'call') return null
    const isDeclared = this.resolve(node.object, analysis, active).some((owner) => {
      if (owner.kind === 'function' || owner.kind === 'bound' || owner.kind === 'member') {
        return false
      }
      if (owner.kind === 'external') return owner.importedName === '*'
      return this.getMember(owner, name, active).length > 0
    })
    return isDeclared ? null : name
  }

  resolveVariable(
    binding: ScopeBinding,
    analysis: ModuleScopeAnalysis,
    active = new Set<Node>(),
  ): ResolvedValue[] {
    const later = (this.#laterValues.get(binding) ?? []).flatMap(({pattern, ...value}) => {
      const values = this.resolve(value.node, value.analysis, active)
      // The pattern may be for each item of the value, so which item it reads is not known
      return pattern ? this.#resolvePattern(pattern, binding.name, values, active, value) : values
    })
    return [...this.#resolveDeclaration(binding, analysis, active), ...later]
  }

  #resolveDeclaration(
    {declNode, kind, name}: ScopeBinding,
    analysis: ModuleScopeAnalysis,
    active: Set<Node>,
  ): ResolvedValue[] {
    if (kind === 'import') {
      const entry = analysis.importByLocalName.get(name)
      if (!entry) return []
      const {source} = entry.importInfo
      return this.#resolveImport(source, entry.specifier.importedName, analysis, active)
    }
    if (isFunctionNode(declNode) || isClassNode(declNode)) {
      return kind === 'param' ? [] : this.resolve(declNode, analysis, active)
    }
    if (declNode.type !== 'VariableDeclarator' || !declNode.init) return []
    return this.#resolvePattern(declNode.id, name, {analysis, node: declNode.init}, active)
  }

  /** What `name` gets when `value` is assigned to `pattern`, as in `const {push} = api`. */
  #resolvePattern(
    pattern: Node,
    name: string,
    value: ModuleNode | ResolvedValue[],
    active: Set<Node>,
    source = Array.isArray(value) ? undefined : value,
  ): ResolvedValue[] {
    const values = () =>
      Array.isArray(value) ? value : this.resolve(value.node, value.analysis, active)
    const hasName = (item: Node) =>
      extractPatternBindingNodes(item).some((bindingNode) => bindingNode.name === name)

    if (pattern.type === 'AssignmentPattern') {
      return this.#resolvePattern(pattern.left, name, value, active, source)
    }
    if (pattern.type === 'ObjectPattern') {
      const property = pattern.properties.find((prop) =>
        hasName(prop.type === 'Property' ? prop.value : prop),
      )
      if (property?.type !== 'Property') return values()
      const members = this.#getMembers(values(), getMemberName(property), source, active)
      return this.#resolvePattern(property.value, name, members, active)
    }
    if (pattern.type === 'ArrayPattern') {
      const index = pattern.elements.findIndex((item) => item && hasName(item))
      const element = pattern.elements[index]
      if (!element) return []
      if (element.type === 'RestElement') return values()
      // The values of an array are those of all its items, so look for the right one first
      const list = Array.isArray(value) ? null : unwrapExpression(value.node)
      const item =
        list?.type === 'ArrayExpression' &&
        !list.elements.slice(0, index + 1).some((el) => el?.type === 'SpreadElement')
          ? list.elements[index]
          : undefined
      return this.#resolvePattern(
        element,
        name,
        item && !Array.isArray(value) ? {analysis: value.analysis, node: item} : values(),
        active,
      )
    }
    return values()
  }

  #resolveImport(
    source: string,
    importedName: string,
    from: ModuleScopeAnalysis,
    active: Set<Node>,
  ): ResolvedValue[] {
    const target = this.getImportedAnalysis(from, source)
    if (!target) return [{kind: 'external', source, importedName}]
    if (importedName === '*') return [{kind: 'namespace', analysis: target}]
    return this.#resolveExport(target, importedName, active)
  }

  #resolveExport(
    from: ModuleScopeAnalysis,
    exportName: string,
    active: Set<Node>,
  ): ResolvedValue[] {
    return this.#findExport(from, exportName).flatMap((found): ResolvedValue[] => {
      if (found.source !== undefined) {
        return [{kind: 'external', source: found.source, importedName: exportName}]
      }
      if (found.namespace) return [{kind: 'namespace', analysis: found.namespace}]
      return found.binding
        ? this.resolveVariable(found.binding, found.analysis, active)
        : this.resolve(found.node, found.analysis, active)
    })
  }

  /** Whether `root` is certainly not a function, such as a flag or a comparison. */
  isPlainValue(root: Node, analysis: ModuleScopeAnalysis, active = new Set<Node>()): boolean {
    const node = unwrapExpression(root)
    if (active.has(node)) return false
    active.add(node)
    const isPlain = (item: Node) => this.isPlainValue(item, analysis, active)
    switch (node.type) {
      case 'ArrayExpression':
      case 'BinaryExpression':
      case 'Literal':
      case 'ObjectExpression':
      case 'TemplateLiteral':
      case 'UnaryExpression':
        return true
      case 'ChainExpression':
        return isPlain(node.expression)
      case 'LogicalExpression':
        return isPlain(node.left) && isPlain(node.right)
      case 'ConditionalExpression':
        return isPlain(node.consequent) && isPlain(node.alternate)
      case 'CallExpression': {
        const callee = unwrapExpression(node.callee)
        const targets = this.resolve(callee, analysis).filter(
          ({kind}) => !['bound', 'global', 'member'].includes(kind),
        )
        if (targets.length > 0) {
          return targets.every(
            (target) =>
              target.kind === 'function' &&
              getReturnedNodes(target.node).every((item) =>
                this.isPlainValue(item, target.analysis, active),
              ),
          )
        }
        return callee.type === 'MemberExpression'
          ? PREDICATE_METHODS.has(getMemberName(callee) ?? '')
          : callee.type === 'Identifier' &&
              callee.name === 'Boolean' &&
              !this.getBinding(callee.name, callee, analysis)
      }
      case 'MemberExpression':
        return this.#isPlainMember(node, analysis, active)
      case 'Identifier': {
        const binding = this.getBinding(node.name, node, analysis)
        if (!binding) return node.name === 'undefined'
        const variables =
          binding.kind === 'import'
            ? this.#findImport(binding, analysis)
            : [{analysis, node, binding}]
        return (
          variables.length > 0 &&
          variables.every((found) =>
            found.binding
              ? this.#isPlainVariable(found.binding, found.analysis, active)
              : found.source === undefined && this.isPlainValue(found.node, found.analysis, active),
          )
        )
      }
      default:
        return false
    }
  }

  #isPlainVariable(
    {declNode, mutated, name}: ScopeBinding,
    analysis: ModuleScopeAnalysis,
    active: Set<Node>,
  ): boolean {
    const target = declNode.type === 'VariableDeclarator' ? declNode.id : declNode
    if (isDeclaredBoolean(target, name)) return true
    if (declNode.type !== 'VariableDeclarator' || target.type !== 'Identifier') return false
    return !mutated && declNode.init !== null && this.isPlainValue(declNode.init, analysis, active)
  }

  #isPlainMember(
    node: Extract<Node, {type: 'MemberExpression'}>,
    analysis: ModuleScopeAnalysis,
    active: Set<Node>,
  ): boolean {
    const name = getMemberName(node)
    if (name === 'length') return true
    // `process.env.NAME` and `import.meta.env.NAME`
    const owner = unwrapExpression(node.object)
    if (owner.type === 'MemberExpression' && getMemberName(owner) === 'env') {
      const root = unwrapExpression(owner.object)
      if (root.type === 'MetaProperty') return true
      if (root.type === 'Identifier' && root.name === 'process') return true
    }
    if (name === null) return false
    const owners = this.resolve(owner, analysis)
    return (
      owners.length > 0 &&
      owners.every((value) => {
        if (value.kind === 'namespace') {
          const found = this.#findExport(value.analysis, name)
          return (
            found.length > 0 &&
            found.every(
              (item) => item.binding && this.#isPlainVariable(item.binding, item.analysis, active),
            )
          )
        }
        if (value.kind !== 'object' || this.#laterMembers.has(value.node)) return false
        const props = value.node.properties.filter(
          (prop) => prop.type === 'SpreadElement' || [name, null].includes(getMemberName(prop)),
        )
        return (
          props.length > 0 &&
          props.every(
            (prop) =>
              prop.type === 'Property' && this.isPlainValue(prop.value, value.analysis, active),
          )
        )
      })
    )
  }

  #findImport(binding: ScopeBinding, analysis: ModuleScopeAnalysis): FoundExport[] {
    const entry = analysis.importByLocalName.get(binding.name)
    const target = entry && this.getImportedAnalysis(analysis, entry.importInfo.source)
    return target ? this.#findExport(target, entry.specifier.importedName) : []
  }

  /** The variables that an imported name stands for in the modules that declare them. */
  getImportedVariables(binding: ScopeBinding, analysis: ModuleScopeAnalysis): ScopeBinding[] {
    const entry = analysis.importByLocalName.get(binding.name)
    const target = entry && this.getImportedAnalysis(analysis, entry.importInfo.source)
    if (!target) return []
    const {importedName} = entry.specifier
    if (importedName === '*') return this.#getAllVariables(target)
    return this.#findImport(binding, analysis).flatMap((found) => {
      if (found.namespace) return this.#getAllVariables(found.namespace)
      return found.binding ?? []
    })
  }

  #getAllVariables(analysis: ModuleScopeAnalysis): ScopeBinding[] {
    return [...analysis.moduleScope.bindings.values()].filter(({kind}) => kind !== 'import')
  }

  #findExport(
    analysis: ModuleScopeAnalysis,
    name: string,
    seen = new Set<string>(),
  ): FoundExport[] {
    const key = `${analysis.filePath}#${name}`
    if (seen.has(key)) return []
    seen.add(key)

    const follow = (source: string, importedName: string, node: Node): FoundExport[] => {
      const target = this.getImportedAnalysis(analysis, source)
      if (!target) return [{analysis, node, source}]
      if (importedName === '*') return [{analysis, node, namespace: target}]
      return this.#findExport(target, importedName, seen)
    }
    const followVariable = (local: string, node: Node): FoundExport[] => {
      const imported = analysis.importByLocalName.get(local)
      if (imported) return follow(imported.importInfo.source, imported.specifier.importedName, node)
      const binding = analysis.moduleScope.bindings.get(local)
      return binding ? [{analysis, node, binding}] : []
    }

    const found = analysis.program.body.flatMap((stmt): FoundExport[] => {
      if (stmt.type === 'ExportDefaultDeclaration') {
        if (name !== 'default') return []
        const value = unwrapExpression(stmt.declaration)
        const found = value.type === 'Identifier' ? followVariable(value.name, value) : []
        return found.length > 0 ? found : [{analysis, node: stmt.declaration}]
      }
      if (stmt.type === 'ExportAllDeclaration' && stmt.exportKind !== 'type') {
        if (stmt.exported) {
          return getExportName(stmt.exported) === name ? follow(stmt.source.value, '*', stmt) : []
        }
        const passedOn = name === 'default' ? [] : follow(stmt.source.value, name, stmt)
        return passedOn.map((item) => (item.source === undefined ? item : {...item, isGuess: true}))
      }
      if (stmt.type !== 'ExportNamedDeclaration' || stmt.exportKind === 'type') return []
      if (stmt.declaration) {
        const {declaration} = stmt
        const names =
          declaration.type === 'VariableDeclaration'
            ? declaration.declarations.flatMap(({id}) =>
                extractPatternBindingNodes(id).map((item) => item.name),
              )
            : 'id' in declaration && declaration.id && 'name' in declaration.id
              ? [declaration.id.name]
              : []
        return names.includes(name) ? followVariable(name, declaration) : []
      }
      return stmt.specifiers.flatMap((spec) => {
        if (spec.exportKind === 'type' || getExportName(spec.exported) !== name) return []
        const local = getExportName(spec.local)
        return stmt.source ? follow(stmt.source.value, local, spec) : followVariable(local, spec)
      })
    })
    // Every `export *` is searched, so a package only counts when nothing else has the name
    const known = found.filter(({isGuess}) => !isGuess)
    return known.length > 0 ? known : found
  }

  /** The name that `names[key]` reads when `key` is a constant string. */
  #getConstantKey(
    {computed, property}: Extract<Node, {type: 'MemberExpression'}>,
    analysis: ModuleScopeAnalysis,
  ): string | null {
    const key = unwrapExpression(property)
    if (!computed || key.type !== 'Identifier') return null
    const binding = this.getBinding(key.name, key, analysis)
    if (!binding || binding.mutated || binding.declNode.type !== 'VariableDeclarator') return null
    const {id, init} = binding.declNode
    const value = init && unwrapExpression(init)
    const isString = value?.type === 'Literal' && typeof value.value === 'string'
    return id.type === 'Identifier' && isString ? String(value.value) : null
  }

  /** Reads a member of `source`, which stands for `owners`, also when no code declares it. */
  #getMembers(
    owners: ResolvedValue[],
    name: string | null,
    source: ModuleNode | undefined,
    active: Set<Node>,
  ): ResolvedValue[] {
    const members = owners.flatMap((owner) => this.getMember(owner, name, active))
    const isDeclared = members.some(({kind}) => kind !== 'external')
    return isDeclared || name === null
      ? members
      : [...members, {kind: 'member', name, owner: source, ownerValues: owners}]
  }

  /**
   * Reads a member. Without a name, as in `api[key]`, it can be any of them. An array stands for
   * its items already, so reading an index changes nothing.
   */
  getMember(owner: ResolvedValue, name: string | null, active = new Set<Node>()): ResolvedValue[] {
    if (owner.kind === 'member') return []
    if (owner.kind === 'global') {
      return GLOBAL_OBJECTS.has(owner.name) && name !== null ? [{kind: 'global', name}] : []
    }
    const isIndex = name === null && owner.kind !== 'external' && owner.kind !== 'namespace'
    const later = 'node' in owner ? (this.#laterMembers.get(owner.node) ?? []) : []
    return [
      ...(isIndex ? [owner] : []),
      ...this.#getDeclaredMember(owner, name, active),
      ...later
        .filter((member) => name === null || member.name === null || member.name === name)
        .flatMap(({value}) => this.resolve(value.node, value.analysis, active)),
    ]
  }

  /** The code of the values that `name` of `owner` can have, if all of them are known. */
  getMemberNodes(owner: ResolvedValue, name: string): ModuleNode[] | undefined {
    if (owner.kind !== 'object' && owner.kind !== 'instance') return undefined
    const {analysis, node} = owner
    const members =
      node.type === 'ObjectExpression'
        ? node.properties
        : node.body.body.filter((member) => !('static' in member && member.static))
    const nodes: ModuleNode[] = []
    for (const member of members) {
      if (member.type === 'SpreadElement') return undefined
      const isField = member.type === 'Property' || member.type === 'PropertyDefinition'
      if (!isField || ![name, null].includes(getMemberName(member))) continue
      if (member.value) nodes.push({analysis, node: member.value})
    }
    for (const member of this.#laterMembers.get(node) ?? []) {
      if (!member.isItem && [name, null].includes(member.name)) nodes.push(member.value)
    }
    return nodes
  }

  #getDeclaredMember(
    owner: ResolvedValue,
    name: string | null,
    active: Set<Node>,
  ): ResolvedValue[] {
    if (owner.kind === 'external') {
      const isNamespace = owner.importedName === '*' && name !== null
      return [isNamespace ? {...owner, importedName: name} : owner]
    }
    if (owner.kind === 'function') return name === 'bind' ? [owner] : []
    if (owner.kind === 'bound' || owner.kind === 'global' || owner.kind === 'member') return []
    const {analysis} = owner
    if (owner.kind === 'namespace') {
      return name === null
        ? this.#getAllVariables(analysis).flatMap((variable) =>
            this.resolveVariable(variable, analysis, active),
          )
        : this.#resolveExport(analysis, name, active)
    }
    if (owner.kind === 'object') {
      return owner.node.properties.flatMap((prop) => {
        if (prop.type === 'SpreadElement') {
          return this.resolve(prop.argument, analysis, active).flatMap((value) =>
            this.getMember(value, name, active),
          )
        }
        return name === null || [name, null].includes(getMemberName(prop))
          ? this.resolve(prop.value, analysis, active)
          : []
      })
    }
    const isStatic = owner.kind === 'class'
    const own = owner.node.body.body.flatMap((member) => {
      if (member.type !== 'MethodDefinition' && member.type !== 'PropertyDefinition') return []
      if (member.static !== isStatic || !member.value) return []
      if (member.type === 'MethodDefinition' && member.kind !== 'method') return []
      if (name !== null && ![name, null].includes(getMemberName(member))) return []
      return this.resolve(member.value, analysis, active)
    })
    if ((own.length > 0 && name !== null) || !owner.node.superClass) return own
    const inherited = this.resolve(owner.node.superClass, analysis, active).flatMap((value) =>
      this.getMember(value.kind === 'class' ? {...value, kind: owner.kind} : value, name, active),
    )
    return [...own, ...inherited]
  }

  /**
   * The code that `new callee()` runs: constructors and the values of instance fields. A class
   * without a constructor passes its arguments on to the one it inherits.
   */
  getConstructors(value: ResolvedValue, seen = new Set<Node>()): ModuleNode[] {
    if (value.kind === 'function') return [value]
    if (value.kind !== 'class' || seen.has(value.node)) return []
    seen.add(value.node)
    const {analysis, node} = value
    let hasConstructor = false
    const own = node.body.body.flatMap((member): ModuleNode[] => {
      if (member.type === 'MethodDefinition' && member.kind === 'constructor') {
        hasConstructor = true
        return [{analysis, node: member.value}]
      }
      if (member.type !== 'PropertyDefinition' || member.static || !member.value) return []
      return isFunctionNode(unwrapExpression(member.value)) ? [] : [{analysis, node: member.value}]
    })
    if (hasConstructor || !node.superClass) return own
    return [
      ...own,
      ...this.resolve(node.superClass, analysis).flatMap((base) =>
        this.getConstructors(base, seen),
      ),
    ]
  }
}
