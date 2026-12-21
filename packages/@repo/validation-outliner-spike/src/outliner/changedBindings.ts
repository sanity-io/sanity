import {type Node} from 'oxc-parser'

import {
  getChildNodes,
  getMemberName,
  getReturnedNodes,
  isClassNode,
  isFunctionNode,
} from './astNodes'
import {
  getThisContexts,
  HELD_VALUE_METHODS,
  type ModuleNode,
  type ReadImportedModule,
  type ResolvedValue,
  ValueResolver,
} from './resolveValue'
import {
  collectSubtreeReferences,
  extractPatternBindingNodes,
  getPatternTargets,
  type ModuleScopeAnalysis,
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

// Built-in methods that keep or compare a function they are given, but do not call it
const NOT_CALLING_METHODS = new Set<string>([
  'add',
  'at',
  'concat',
  'delete',
  'fill',
  'get',
  'has',
  'includes',
  'indexOf',
  'join',
  'lastIndexOf',
  'push',
  'set',
  'splice',
  'unshift',
  'with',
])

export interface MutationSite {
  node: Node
  bindings: Set<ScopeBinding>
  /** Whether it only prepares the change, as `names.push.bind(names)` does. */
  isBind?: boolean
}

/** Code that keeps values somewhere, such as `api.add = add` or `handlers.push(add)`. */
export interface StoreSite {
  /** The code, which may be in another module. */
  node: Node
  /** The variables that hold the values afterwards, from any module. */
  bindings: Set<ScopeBinding>
  /** Whether the values end up in a global object or are handed to an opaque package. */
  target: 'global' | 'package' | 'variable'
  /** What is stored, when it is written in the module that was asked about. */
  values: Node[]
}

interface TrackedStore extends Pick<StoreSite, 'node' | 'target'> {
  bindings: ScopeBinding[]
  values: ModuleNode[]
}

interface MutationAnalysis {
  sites: MutationSite[]
  /** Includes the sites in other modules. */
  allSites: TrackedSite[]
  getStoreSites: () => StoreSite[]
}

/** A mutation or a call that leads to one, in any of the modules that were read. */
export interface TrackedSite extends MutationSite {
  analysis: ModuleScopeAnalysis
}

/** A call after `call`, `apply` and `bind` have been worked out. */
interface Invocation {
  /** What is called, such as `names.push`. */
  target: ModuleNode
  args: ModuleNode[]
  receiver?: ModuleNode
}

interface CallLink {
  analysis: ModuleScopeAnalysis
  callNode: Node
  callees: ModuleNode[]
  argLinks: Array<{paramBindings: ScopeBinding[]; argBindings: ScopeBinding[]}>
}

/** The arguments that a list, map or set holds after a call of its method `name`. */
function getStoredItems(name: string, args: ModuleNode[]): ModuleNode[] {
  switch (name) {
    case 'add':
    case 'push':
    case 'unshift':
      return args
    case 'fill':
      return args.slice(0, 1)
    case 'set':
      return args.slice(1)
    case 'splice':
      return args.slice(2)
    default:
      return []
  }
}

/**
 * The variables a value may come from: `state` for `state.names`, both for `a ?? b`, `names` for
 * `{names}`. `this`, calls and `new` are kept, since what they stand for depends on the code around them.
 */
function getSourceVariables(node: Node): Node[] {
  const value = unwrapExpression(node)
  switch (value.type) {
    case 'CallExpression':
    case 'Identifier':
    case 'Super':
    case 'ThisExpression':
      return [value]
    case 'MemberExpression':
      return getMemberName(value) === 'length' ? [] : getSourceVariables(value.object)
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
      return [
        value,
        ...value.arguments.flatMap((arg) =>
          getSourceVariables(arg.type === 'SpreadElement' ? arg.argument : arg),
        ),
      ]
    default:
      return []
  }
}

/**
 * Finds every AST site in `analysis` that mutates a variable's contents, or assigns to a top-level
 * one, along with all variables that this affects: through aliases, wrapper objects, loops,
 * callbacks, methods, `call`/`apply`/`bind` and returned functions. Functions from other source
 * modules are followed the same way, so a site can also be a call that changes something elsewhere.
 *
 * With `isOpaquePackage`, handing a value to a function of such a package counts as well.
 */
export function getMutationSites(
  root: ModuleScopeAnalysis,
  readImportedModule?: ReadImportedModule,
  isOpaquePackage?: (source: string) => boolean,
): MutationSite[] {
  return analyzeMutations(root, readImportedModule, isOpaquePackage).sites
}

/** Finds the places that keep a value of `root`, also through parameters and other modules. */
export function getStoreSites(
  root: ModuleScopeAnalysis,
  readImportedModule?: ReadImportedModule,
  isOpaquePackage?: (source: string) => boolean,
): StoreSite[] {
  return analyzeMutations(root, readImportedModule, isOpaquePackage).getStoreSites()
}

/** Finds the mutations in `modules`, which come from `resolver`, next to those in `root`. */
export function getMutationSitesOfModules(
  root: ModuleScopeAnalysis,
  modules: ModuleScopeAnalysis[],
  resolver: ValueResolver,
): TrackedSite[] {
  const {allSites} = analyzeMutations(root, undefined, undefined, resolver, modules)
  return allSites.filter(({analysis}) => modules.includes(analysis))
}

function analyzeMutations(
  root: ModuleScopeAnalysis,
  readImportedModule?: ReadImportedModule,
  isOpaquePackage: (source: string) => boolean = () => false,
  resolver = new ValueResolver(root, readImportedModule),
  otherModules: ModuleScopeAnalysis[] = [],
): MutationAnalysis {
  const changed = new Set<ScopeBinding>()
  // Changed themselves, but not what they hold, such as a sorted `[...names]`
  const changedContainers = new Set<ScopeBinding>()
  const sourcesByAlias = new Map<ScopeBinding, Set<ScopeBinding>>()
  const linkedImports = new Set<ScopeBinding>()
  // Also the modules whose functions are called from here
  const modules = new Set<ModuleScopeAnalysis>([root, ...otherModules])
  let rawSites: Array<TrackedSite & {affectsSources: boolean}> = []
  let callLinks: CallLink[] = []
  let stores: TrackedStore[] = []
  const bindCalls = new Set<Node>()

  function addAliases(aliases: ScopeBinding[], sources: ScopeBinding[]): void {
    for (const alias of aliases) {
      const known = sourcesByAlias.get(alias) ?? new Set()
      sources.forEach((binding) => known.add(binding))
      sourcesByAlias.set(alias, known)
    }
  }

  function getSources(
    value: Node,
    analysis: ModuleScopeAnalysis,
    active = new Set<Node>(),
  ): ScopeBinding[] {
    return getSourceVariables(value).flatMap((node): ScopeBinding[] => {
      if (node.type === 'Identifier') {
        const binding = resolver.getBinding(node.name, node, analysis)
        if (!binding) return []
        if (binding.kind === 'import' && !linkedImports.has(binding)) {
          linkedImports.add(binding)
          addAliases([binding], resolver.getImportedVariables(binding, analysis))
        }
        return [binding]
      }
      if (node.type === 'NewExpression') {
        // What the fields and the constructor of the class store in the new object
        return resolver.resolve(node.callee, analysis).flatMap((value) => {
          if (value.kind !== 'class') return []
          const contexts = getThisContexts(value.analysis).byOwner.get(value.node)
          return contexts?.get('construction')?.binding ?? []
        })
      }
      if (node.type !== 'CallExpression') {
        const context = getThisContexts(analysis).byNode.get(node)
        return context ? [context.binding] : []
      }
      if (active.has(node)) return []
      active.add(node)
      const callee = unwrapExpression(node.callee)
      const functions = resolver
        .resolve(callee, analysis)
        .filter((target) => target.kind === 'function')
      if (functions.length > 0) {
        return functions.flatMap((target) =>
          getReturnedNodes(target.node).flatMap((item) =>
            getSources(item, target.analysis, active),
          ),
        )
      }
      if (callee.type !== 'MemberExpression') return []
      const isObjectHelper = callee.object.type === 'Identifier' && callee.object.name === 'Object'
      const held = isObjectHelper ? node.arguments[0] : callee.object
      return held && HELD_VALUE_METHODS.has(getMemberName(callee) ?? '')
        ? getSources(held, analysis, active)
        : []
    })
  }

  /**
   * Whether `root` can change without changing what it was made from, as `const copy = [...names]`
   * and `state.copies` for `const state = {copies: []}`.
   */
  function isNewContainer(root: Node, analysis: ModuleScopeAnalysis): boolean {
    const node = unwrapExpression(root)
    if (node.type === 'MemberExpression') {
      const name = getMemberName(node)
      if (name === null || !isNewContainer(node.object, analysis)) return false
      const values = resolver
        .resolve(node.object, analysis)
        .map((owner) => resolver.getMemberNodes(owner, name))
      return (
        values.length > 0 &&
        values.every(
          (nodes) => nodes?.length && nodes.every((item) => createsValue(item.node, item.analysis)),
        )
      )
    }
    if (node.type !== 'Identifier') return false
    const binding = resolver.getBinding(node.name, node, analysis)
    return (
      binding?.declNode.type === 'VariableDeclarator' &&
      binding.declNode.id.type === 'Identifier' &&
      !binding.mutated &&
      binding.declNode.init !== null &&
      createsValue(binding.declNode.init, analysis)
    )
  }

  /** Whether `root` is a new value, also one from a function such as `() => [...names]`. */
  function createsValue(
    root: Node,
    analysis: ModuleScopeAnalysis,
    active = new Set<Node>(),
  ): boolean {
    const node = unwrapExpression(root)
    if (isNewValue(node)) return true
    if (node.type !== 'CallExpression' || active.has(node)) return false
    active.add(node)
    const targets = resolver
      .resolve(node.callee, analysis)
      .filter(({kind}) => !['bound', 'global', 'member'].includes(kind))
    return (
      targets.length > 0 &&
      targets.every(
        (target) =>
          target.kind === 'function' &&
          getReturnedNodes(target.node).every((item) =>
            createsValue(item, target.analysis, active),
          ),
      )
    )
  }

  /** What `call` runs, or binds when it is a call of `bind`. */
  function getInvocation(
    call: Extract<Node, {type: 'CallExpression'}>,
    analysis: ModuleScopeAnalysis,
  ): Invocation {
    const callee = unwrapExpression(call.callee)
    const toValue = (node: Node): ModuleNode => ({analysis, node})
    const args = call.arguments.map((arg) => (arg.type === 'SpreadElement' ? arg.argument : arg))
    const getApplied = (list: Node | undefined): ModuleNode[] => {
      const applied = list && unwrapExpression(list)
      if (applied?.type !== 'ArrayExpression') return applied ? [toValue(applied)] : []
      return applied.elements
        .filter((el) => el !== null)
        .map((el) => toValue(el.type === 'SpreadElement' ? el.argument : el))
    }
    const isReflectApply = resolver
      .resolve(callee, analysis)
      .some(
        (value) =>
          value.kind === 'member' &&
          value.name === 'apply' &&
          isGlobal('Reflect', value.ownerValues),
      )
    if (isReflectApply && args[0]) {
      return {
        target: toValue(args[0]),
        receiver: args[1] && toValue(args[1]),
        args: getApplied(args[2]),
      }
    }
    if (callee.type !== 'MemberExpression') {
      return {target: toValue(callee), args: args.map(toValue)}
    }
    const method = resolver.getFunctionMethod(callee, analysis)
    if (method === 'call' || method === 'apply' || method === 'bind') {
      return {
        target: toValue(callee.object),
        receiver: args[0] && toValue(args[0]),
        args: method === 'apply' ? getApplied(args[1]) : args.slice(1).map(toValue),
      }
    }
    return {target: toValue(callee), receiver: toValue(callee.object), args: args.map(toValue)}
  }

  function visitModule(analysis: ModuleScopeAnalysis): void {
    const contexts = getThisContexts(analysis)

    const getPatternBindings = (pattern: Node) =>
      extractPatternBindingNodes(pattern).flatMap(({name, node}) => {
        return resolver.getBinding(name, node, analysis) ?? []
      })

    /** Records a change to anything that `value` holds. */
    function markChanged(value: Node, node: Node, from = analysis): void {
      const bindings = getSources(value, from)
      if (bindings.length === 0) return
      bindings.forEach((binding) => changed.add(binding))
      rawSites.push({analysis, node, bindings: new Set(bindings), affectsSources: true})
    }

    /** Records a change to `container` itself, such as `names.sort()` or `state.limit = 1`. */
    function markContainerChanged(container: Node, node: Node, from = analysis): void {
      if (createsValue(container, from)) return
      if (!isNewContainer(container, from)) {
        markChanged(container, node, from)
        return
      }
      const bindings = getSources(container, from)
      bindings.forEach((binding) => changedContainers.add(binding))
      rawSites.push({analysis, node, bindings: new Set(bindings), affectsSources: false})
    }

    /** Records that `container` keeps `values`, as in `handlers.set(name, run)`. */
    function markStored(container: ModuleNode, values: ModuleNode[], node: Node): void {
      const isGlobal = getSourceVariables(container.node).some(
        (item) =>
          item.type === 'Identifier' && !resolver.getBinding(item.name, item, container.analysis),
      )
      const bindings = getSources(container.node, container.analysis)
      stores.push({node, bindings, target: isGlobal ? 'global' : 'variable', values})
      // `lists[0].push('x')` changes `names` after `lists.push(names)`
      if (!isNewContainer(container.node, container.analysis)) return
      for (const {analysis: from, node: value} of values) {
        if (!isShallowCopy(value)) addAliases(bindings, getSources(value, from))
      }
    }

    function markAssigned(targets: ScopeBinding[], node: Node): void {
      const bindings = targets.filter(({scope}) => scope.kind === 'module')
      if (bindings.length === 0) return
      rawSites.push({analysis, node, bindings: new Set(bindings), affectsSources: false})
    }

    function linkParameter(
      callee: ModuleNode,
      index: number,
      argument: ModuleNode,
      argLinks: CallLink['argLinks'],
    ): void {
      const {node: fn} = callee
      if (!isFunctionNode(fn)) return
      // `this` can be declared as the first parameter
      const params = fn.params.filter(
        (item) => !(item.type === 'Identifier' && item.name === 'this'),
      )
      const last = params.at(-1)
      const param = params[index] ?? (last?.type === 'RestElement' ? last : undefined)
      if (!param) return
      const scope = callee.analysis.nodeToScope.get(fn)
      const paramBindings = extractPatternBindingNodes(param).flatMap(
        ({name}) => scope?.bindings.get(name) ?? [],
      )
      const pattern = param.type === 'RestElement' ? undefined : param
      paramBindings.forEach((binding) => resolver.addLaterValue(binding, {...argument, pattern}))
      const argBindings = getSources(argument.node, argument.analysis)
      if (paramBindings.length === 0 || argBindings.length === 0) return
      addAliases(paramBindings, argBindings)
      argLinks.push({paramBindings, argBindings})
    }

    function linkCall(
      callNode: Node,
      callees: ModuleNode[],
      args: ModuleNode[],
      receiver?: ModuleNode,
    ): void {
      if (callees.length === 0) return
      const argLinks: CallLink['argLinks'] = []
      for (const callee of callees) {
        modules.add(callee.analysis)
        args.forEach((argument, index) => linkParameter(callee, index, argument, argLinks))
        const context = getThisContexts(callee.analysis).byNode.get(callee.node)
        if (!receiver || !context || context.kind === 'construction') continue
        const argBindings = getSources(receiver.node, receiver.analysis)
        addAliases([context.binding], argBindings)
        if (context.kind === 'call') resolver.addLaterValue(context.binding, receiver)
        argLinks.push({paramBindings: [context.binding], argBindings})
      }
      callLinks.push({analysis, callNode, callees, argLinks})
    }

    /** Follows a call of `values`, which is also known to change something for some built-ins. */
    function linkInvocation(
      callNode: Node,
      {target, args, receiver}: Invocation,
      values = resolver.resolve(target.node, target.analysis),
      active = new Set<Node>(),
    ): void {
      const functions = values.filter((value) => value.kind === 'function')
      linkCall(
        callNode,
        functions.filter(({isBound}) => !isBound),
        args,
        receiver,
      )
      if (values.some((value) => value.kind === 'external' && isOpaquePackage(value.source))) {
        args.forEach((argument) => markChanged(argument.node, callNode, argument.analysis))
        stores.push({node: callNode, bindings: [], target: 'package', values: args})
      }
      for (const value of values) {
        if (value.kind !== 'bound' || active.has(value.node)) continue
        const bound = getInvocation(value.node, value.analysis)
        linkInvocation(
          callNode,
          {...bound, args: [...bound.args, ...args]},
          undefined,
          new Set([...active, value.node]),
        )
      }

      // `assign(names)` from a package that is otherwise known to be pure
      if (values.some((value) => value.kind === 'external' && value.importedName === 'assign')) {
        markArgumentChanged(callNode, args)
      }
      // `setTimeout(add, 0, names)` and `each(names, add)`
      if (values.some(({kind}) => kind === 'external' || kind === 'global')) {
        const getItems = (callback: ModuleNode) =>
          args.filter((arg) => arg !== callback && getSources(arg.node, arg.analysis).length > 0)
        const callbacks = args.filter((arg) => getItems(arg).length > 0)
        linkCallbacks(callNode, callbacks, getItems, active)
      }
      for (const value of values) {
        if (value.kind === 'member') followMember(callNode, value, args, receiver, active)
      }
    }

    function markArgumentChanged(callNode: Node, [changedArg, ...rest]: ModuleNode[]): void {
      if (!changedArg) return
      markContainerChanged(changedArg.node, callNode, changedArg.analysis)
      markStored(changedArg, rest, callNode)
    }

    /** Follows a call of a member that no code declares, such as `names.push` or `Object.assign`. */
    function followMember(
      callNode: Node,
      {name, owner, ownerValues}: Extract<ResolvedValue, {kind: 'member'}>,
      args: ModuleNode[],
      receiver: ModuleNode | undefined,
      active: Set<Node>,
    ): void {
      if (MUTATING_METHODS.has(name) && receiver) {
        markContainerChanged(receiver.node, callNode, receiver.analysis)
        const items = getStoredItems(name, args)
        markStored(receiver, items, callNode)
        storeItems(receiver, items)
      }
      const isPackage = ownerValues.some((value) => value.kind === 'external')
      const isMutatingHelper =
        // `_.assign(names)`, like `assign(names)` above
        (name === 'assign' && isPackage) ||
        (OBJECT_MUTATING_METHODS.has(name) && isGlobal('Object', ownerValues)) ||
        (REFLECT_MUTATING_METHODS.has(name) && isGlobal('Reflect', ownerValues))
      if (isMutatingHelper) markArgumentChanged(callNode, args)
      if (isMutatingHelper && name === 'assign') storeMembers(args)

      if (NOT_CALLING_METHODS.has(name)) return
      // `items.forEach((item) => …)` hands out what `items` holds. The accumulator of
      // `items.reduce((all, item) => …, initial)` is the initial value instead.
      const items = receiver ?? owner
      const isReducer = name.startsWith('reduce')
      // `Array.from(items, (item) => …)` and `_.each(items, (item) => …)` get them as an argument
      const isHelper = isPackage || ownerValues.some((value) => value.kind === 'global')
      if (isHelper) {
        linkCallbacks(
          callNode,
          args,
          (callback) => args.filter((item) => item !== callback),
          active,
        )
        return
      }
      linkCallbacks(callNode, args, () => (items ? [items] : []), active, {
        // `items.forEach(names.add, names)`
        receiver: isReducer ? undefined : args[1],
        first: isReducer ? args[1] : undefined,
      })
    }

    /** Follows the functions in `args`, any parameter of which may be one of the items. */
    function linkCallbacks(
      callNode: Node,
      args: ModuleNode[],
      getItems: (callback: ModuleNode) => ModuleNode[],
      active: Set<Node>,
      {first, receiver}: {first?: ModuleNode; receiver?: ModuleNode} = {},
    ): void {
      for (const argument of args) {
        if (active.has(argument.node)) continue
        const items = getItems(argument)
        for (const callback of resolver.resolve(argument.node, argument.analysis)) {
          if (!['bound', 'function', 'member'].includes(callback.kind)) continue
          const count = callback.kind === 'function' ? callback.node.params.length : 1
          for (const item of items.length > 0 ? items : [undefined]) {
            const received = Array.from({length: count}, (_, index) =>
              index === 0 && first ? first : item,
            ).filter((value) => value !== undefined)
            linkInvocation(
              callNode,
              {target: argument, args: received, receiver},
              [callback],
              new Set([...active, argument.node]),
            )
          }
        }
      }
    }

    /** `handlers.push(run)` makes `run` one of the values of `handlers`, or of `api.handlers`. */
    function storeItems(list: ModuleNode, items: ModuleNode[]): void {
      const target = unwrapExpression(list.node)
      if (target.type === 'MemberExpression') {
        for (const owner of resolver.resolve(target.object, list.analysis)) {
          const name = getMemberName(target)
          items.forEach((item) => resolver.addLaterMember(owner, name, item, true))
        }
      }
      if (target.type !== 'Identifier') return
      const binding = resolver.getBinding(target.name, target, list.analysis)
      if (!binding) return
      items.forEach((item) => resolver.addLaterValue(binding, item))
    }

    /** `Object.assign(api, {run})` makes `run` a member of `api`. */
    function storeMembers([target, ...sources]: ModuleNode[]): void {
      const owners = target ? resolver.resolve(target.node, target.analysis) : []
      for (const source of sources) {
        for (const value of resolver.resolve(source.node, source.analysis)) {
          if (value.kind !== 'object') continue
          for (const prop of value.node.properties) {
            if (prop.type !== 'Property') continue
            const member = {analysis: value.analysis, node: prop.value}
            owners.forEach((owner) => resolver.addLaterMember(owner, getMemberName(prop), member))
          }
        }
      }
    }

    function visitCall(node: Extract<Node, {type: 'CallExpression'}>): void {
      const invocation = getInvocation(node, analysis)
      const {target, args} = invocation
      if (resolver.getFunctionMethod(node.callee, analysis) === 'bind') bindCalls.add(node)
      if (target.node.type === 'Super') {
        const bases = resolver.resolve(target.node, analysis)
        const constructors = bases.flatMap((base) =>
          resolver.getConstructors(base.kind === 'instance' ? {...base, kind: 'class'} : base),
        )
        linkCall(node, constructors, args)
        return
      }
      linkInvocation(node, invocation)
    }

    function visitClass(node: Node): void {
      const ofClass = contexts.byOwner.get(node)
      const staticBinding = ofClass?.get('static')?.binding
      if (staticBinding && isClassNode(node)) {
        for (const member of node.body.body) {
          if (member.type !== 'PropertyDefinition' || !member.static || !member.value) continue
          addAliases([staticBinding], getSources(member.value, analysis))
        }
      }
      const construction = ofClass?.get('construction')?.binding
      if (!construction) return
      // What a constructor stores is there for the methods, also in a class that extends this one
      const instance = ofClass?.get('instance')?.binding
      if (instance) addAliases([instance], [construction])
      for (const value of resolver.resolve(node, analysis)) {
        if (value.kind !== 'class' || !value.node.superClass) continue
        for (const base of resolver.resolve(value.node.superClass, analysis)) {
          if (base.kind !== 'class') continue
          const inherited = getThisContexts(base.analysis).byOwner.get(base.node)
          const binding = inherited?.get('construction')?.binding
          if (binding) addAliases([construction], [binding])
        }
      }
      if (!isClassNode(node)) return
      for (const member of node.body.body) {
        if (member.type === 'PropertyDefinition' && !member.static && member.value) {
          addAliases([construction], getSources(member.value, analysis))
        }
        if (member.type !== 'MethodDefinition' || member.kind !== 'constructor') continue
        for (const param of member.value.params) {
          if (param.type !== 'TSParameterProperty') continue
          const scope = analysis.nodeToScope.get(member.value)
          const names = extractPatternBindingNodes(param)
          addAliases(
            [construction],
            names.flatMap(({name}) => scope?.bindings.get(name) ?? []),
          )
        }
      }
    }

    function visitAssignment(node: Extract<Node, {type: 'AssignmentExpression'}>): void {
      const target = unwrapExpression(node.left)
      if (target.type !== 'MemberExpression') {
        const bindings = getPatternBindings(target)
        addAliases(bindings, getSources(node.right, analysis))
        markAssigned(bindings, node)
        for (const member of getPatternTargets(target)) {
          if (member.type !== 'MemberExpression') continue
          const container = {analysis, node: member.object}
          markStored(container, [{analysis, node: node.right}], node)
          markContainerChanged(member.object, node)
        }
        stores.push({node, bindings, target: 'variable', values: [{analysis, node: node.right}]})
        bindings.forEach((binding) =>
          resolver.addLaterValue(binding, {analysis, node: node.right, pattern: target}),
        )
        return
      }
      for (const owner of resolver.resolve(target.object, analysis)) {
        resolver.addLaterMember(owner, getMemberName(target), {analysis, node: node.right})
      }
      markStored({analysis, node: target.object}, [{analysis, node: node.right}], node)
      // In `api.add = function () { … }`, `this` is `api`
      for (const value of resolver.resolve(node.right, analysis)) {
        if (value.kind !== 'function') continue
        const context = getThisContexts(value.analysis).byNode.get(value.node)
        if (context?.kind !== 'call') continue
        addAliases([context.binding], getSources(target.object, analysis))
        resolver.addLaterValue(context.binding, {analysis, node: target.object})
      }
      // `this.names = names` in a constructor stores a value on an object that is still new
      const context = contexts.byNode.get(unwrapExpression(target.object))
      if (context?.kind === 'construction') {
        addAliases([context.binding], getSources(node.right, analysis))
      } else {
        markContainerChanged(target.object, node)
      }
    }

    function visit(node: Node): void {
      switch (node.type) {
        case 'AssignmentExpression':
          visitAssignment(node)
          break
        case 'AssignmentPattern': {
          const bindings = getPatternBindings(node.left)
          addAliases(bindings, getSources(node.right, analysis))
          bindings.forEach((binding) =>
            resolver.addLaterValue(binding, {analysis, node: node.right, pattern: node.left}),
          )
          break
        }
        case 'CallExpression':
          visitCall(node)
          break
        case 'ClassDeclaration':
        case 'ClassExpression':
          visitClass(node)
          break
        case 'NewExpression': {
          const args = node.arguments.map((arg) => ({
            analysis,
            node: arg.type === 'SpreadElement' ? arg.argument : arg,
          }))
          const values = resolver.resolve(node.callee, analysis)
          linkCall(
            node,
            values.flatMap((value) => resolver.getConstructors(value)),
            args,
          )
          linkInvocation(
            node,
            {target: {analysis, node: node.callee}, args},
            values.filter((value) => value.kind === 'external'),
          )
          break
        }
        case 'ForInStatement':
        case 'ForOfStatement': {
          const isDeclared = node.left.type === 'VariableDeclaration'
          const targets =
            node.left.type === 'VariableDeclaration'
              ? node.left.declarations.map(({id}) => id)
              : [unwrapExpression(node.left)]
          for (const target of targets) {
            for (const member of getPatternTargets(target)) {
              if (member.type === 'MemberExpression') markContainerChanged(member.object, node)
            }
            const bindings = getPatternBindings(target)
            if (!isDeclared) markAssigned(bindings, node)
            // `for…in` hands out keys, which do not lead back to the object
            if (node.type !== 'ForOfStatement') continue
            addAliases(bindings, getSources(node.right, analysis))
            bindings.forEach((binding) =>
              resolver.addLaterValue(binding, {analysis, node: node.right, pattern: target}),
            )
          }
          break
        }
        case 'ObjectExpression': {
          const binding = contexts.byOwner.get(node)?.get('object')?.binding
          if (binding) addAliases([binding], getSources(node, analysis))
          break
        }
        case 'TaggedTemplateExpression': {
          const receiver =
            node.tag.type === 'MemberExpression' ? {analysis, node: node.tag.object} : undefined
          const args = [node.quasi, ...node.quasi.expressions].map((arg) => ({analysis, node: arg}))
          linkInvocation(node, {target: {analysis, node: node.tag}, args, receiver})
          break
        }
        case 'UnaryExpression':
        case 'UpdateExpression':
          if (node.type === 'UpdateExpression' || node.operator === 'delete') {
            const target = unwrapExpression(node.argument)
            if (target.type === 'MemberExpression') markContainerChanged(target.object, node)
            else if (node.type === 'UpdateExpression')
              markAssigned(getPatternBindings(target), node)
          }
          break
        case 'VariableDeclarator':
          if (node.init) addAliases(getPatternBindings(node.id), getSources(node.init, analysis))
          break
        default:
          break
      }
      getChildNodes(node).forEach(visit)
    }
    visit(analysis.program)
  }

  // A function passed as an argument can only be followed once its call has been seen
  let knownValues = -1
  while (knownValues !== resolver.laterValueCount) {
    knownValues = resolver.laterValueCount
    rawSites = []
    callLinks = []
    stores = []
    for (const analysis of modules) visitModule(analysis)
  }

  function expandSources(initial: Iterable<ScopeBinding>): Set<ScopeBinding> {
    const out = new Set<ScopeBinding>(initial)
    for (const binding of out) {
      sourcesByAlias.get(binding)?.forEach((source) => out.add(source))
    }
    return out
  }

  // A change through an alias also changes what the alias stands for
  const allChanged = new Set([...expandSources(changed), ...changedContainers])

  const sites: TrackedSite[] = rawSites.map(({analysis, node, bindings, affectsSources}) => ({
    analysis,
    node,
    bindings: affectsSources ? expandSources(bindings) : bindings,
  }))

  // Record callsites whose argument flows into a mutated parameter
  for (const {analysis, callNode, argLinks} of callLinks) {
    const affected = argLinks
      .filter(({paramBindings}) => paramBindings.some((binding) => allChanged.has(binding)))
      .flatMap(({argBindings}) => argBindings)
    if (affected.length > 0) {
      sites.push({analysis, node: callNode, bindings: expandSources(affected)})
    }
  }

  // Propagate mutations from functions to their callsites (e.g. `export const register = () => pushX()`
  // or `export const register = getAdder()`)
  const siteByCall = new Map(sites.map((site) => [site.node, site]))
  let isStable = false
  while (!isStable) {
    isStable = true
    const mutationsByCallee = new Map<Node, Set<ScopeBinding>>()
    for (const callee of callLinks.flatMap(({callees}) => callees)) {
      if (mutationsByCallee.has(callee.node)) continue
      const inside = sites.filter(
        ({analysis, node}) =>
          analysis === callee.analysis &&
          node.start >= callee.node.start &&
          node.end <= callee.node.end,
      )
      const bindings = inside.flatMap((site) =>
        [...site.bindings].filter(({scope}) => scope.kind === 'module'),
      )
      mutationsByCallee.set(callee.node, new Set(bindings))
    }
    for (const {analysis, callNode, callees} of callLinks) {
      const propagated = callees.flatMap(({node}) => [...(mutationsByCallee.get(node) ?? [])])
      if (propagated.length === 0) continue
      const site = siteByCall.get(callNode) ?? {analysis, node: callNode, bindings: new Set()}
      if (!siteByCall.has(callNode)) {
        siteByCall.set(callNode, site)
        sites.push(site)
      }
      const before = site.bindings.size
      propagated.forEach((binding) => site.bindings.add(binding))
      if (site.bindings.size > before) isStable = false
    }
  }

  // Another module changes its own variable, which has another name here
  const importedVariables = [...root.moduleScope.bindings.values()]
    .filter(({kind}) => kind === 'import')
    .map((binding) => ({binding, variables: resolver.getImportedVariables(binding, root)}))
  for (const site of sites) site.isBind = bindCalls.has(site.node)
  const ownSites = sites.filter(({analysis}) => analysis === root)
  for (const {bindings} of ownSites) {
    for (const {binding, variables} of importedVariables) {
      if (variables.some((variable) => bindings.has(variable))) bindings.add(binding)
    }
  }

  /** The code in `root` that `value` stands for, which is an argument when it is a parameter. */
  function getOwnValues({node: value, analysis}: ModuleNode): Node[] {
    const node = unwrapExpression(value)
    if (node.type === 'Identifier') {
      const binding = resolver.getBinding(node.name, node, analysis)
      if (analysis === root && binding?.scope === root.moduleScope) return [node]
      return resolver
        .resolve(node, analysis)
        .flatMap((item) => ('node' in item && item.analysis === root ? [item.node] : []))
    }
    const items =
      node.type === 'ObjectExpression'
        ? node.properties.map((prop) => (prop.type === 'Property' ? prop.value : prop.argument))
        : node.type === 'ArrayExpression'
          ? node.elements.map((el) => (el?.type === 'SpreadElement' ? el.argument : el))
          : []
    const inner = items.flatMap((item) => (item ? getOwnValues({analysis, node: item}) : []))
    return analysis === root ? [node, ...inner] : inner
  }

  return {
    sites: ownSites,
    allSites: sites,
    getStoreSites: () =>
      stores.map(({node, bindings, target, values}) => ({
        node,
        bindings: expandSources(bindings),
        target,
        values: values.flatMap(getOwnValues),
      })),
  }
}

function isGlobal(name: string, values: ResolvedValue[]): boolean {
  return values.some((value) => value.kind === 'global' && value.name === name)
}

/** Whether `root` only has the items of other values, as in `[...names]` and `{...settings}`. */
function isShallowCopy(root: Node): boolean {
  const node = unwrapExpression(root)
  const items =
    node.type === 'ArrayExpression'
      ? node.elements
      : node.type === 'ObjectExpression'
        ? node.properties
        : []
  return items.length > 0 && items.every((item) => item?.type === 'SpreadElement')
}

/** A value that did not exist before, such as an object literal that holds others. */
function isNewValue(root: Node): boolean {
  const node = unwrapExpression(root)
  return (
    node.type === 'ArrayExpression' ||
    node.type === 'NewExpression' ||
    node.type === 'ObjectExpression'
  )
}

/**
 * Finds the variables whose contents a module changes. A change through another name counts for the
 * original too: `const list = names; list.push('x')` changes `names`.
 */
export function getChangedBindings(
  analysis: ModuleScopeAnalysis,
  readImportedModule?: ReadImportedModule,
): Set<ScopeBinding> {
  const result = new Set<ScopeBinding>()
  for (const site of getMutationSites(analysis, readImportedModule)) {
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
