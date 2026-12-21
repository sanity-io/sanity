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
  type ModuleNode,
  type ReadImportedModule,
  type ResolvedValue,
  ValueResolver,
} from './resolveValue'
import {
  collectSubtreeReferences,
  extractPatternBindingNodes,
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
const STORING_METHODS = new Set<string>(['add', 'push', 'unshift'])
const NOT_CALLING_METHODS = new Set<string>([
  ...STORING_METHODS,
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
  'set',
  'splice',
  'with',
])

export interface MutationSite {
  node: Node
  bindings: Set<ScopeBinding>
}

/** A mutation or a call that leads to one, in any of the modules that were read. */
interface TrackedSite extends MutationSite {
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

// `registry.get(key)` and `Object.values(registry)` hand out what `registry` holds
const HELD_VALUE_METHODS = new Set<string>([
  'at',
  'entries',
  'find',
  'findLast',
  'get',
  'pop',
  'shift',
  'values',
])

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
  isOpaquePackage: (source: string) => boolean = () => false,
): MutationSite[] {
  const resolver = new ValueResolver(root, readImportedModule)
  const changed = new Set<ScopeBinding>()
  // Changed themselves, but not what they hold, such as a sorted `[...names]`
  const changedContainers = new Set<ScopeBinding>()
  const sourcesByAlias = new Map<ScopeBinding, Set<ScopeBinding>>()
  const linkedImports = new Set<ScopeBinding>()
  // Also the modules whose functions are called from here
  const modules = new Set<ModuleScopeAnalysis>([root])
  let rawSites: Array<TrackedSite & {affectsSources: boolean}> = []
  let callLinks: CallLink[] = []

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

  // `const copy = [...names]`, which can change without changing `names`
  function isNewContainer(root: Node, analysis: ModuleScopeAnalysis): boolean {
    const node = unwrapExpression(root)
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
    const targets = resolver.resolve(node.callee, analysis).filter(({kind}) => kind !== 'bound')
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

  /** The member that `root` reads, also through `const {push} = names` or `const push = names.push`. */
  function getMethod(
    {node: root, analysis}: ModuleNode,
    active = new Set<Node>(),
  ): {name: string; owner: ModuleNode} | null {
    const node = unwrapExpression(root)
    if (node.type === 'MemberExpression') {
      const name = getMemberName(node)
      return name === null ? null : {name, owner: {analysis, node: node.object}}
    }
    if (node.type !== 'Identifier') return null
    const binding = resolver.getBinding(node.name, node, analysis)
    const declaration = binding?.declNode
    if (declaration?.type !== 'VariableDeclarator' || !declaration.init) return null
    if (active.has(declaration)) return null
    active.add(declaration)
    const {id, init} = declaration
    if (id.type === 'Identifier') return getMethod({analysis, node: init}, active)
    if (id.type !== 'ObjectPattern') return null
    for (const prop of id.properties) {
      if (prop.type !== 'Property') continue
      const value = prop.value.type === 'AssignmentPattern' ? prop.value.left : prop.value
      const name = getMemberName(prop)
      if (value.type === 'Identifier' && value.name === node.name && name !== null) {
        return {name, owner: {analysis, node: init}}
      }
    }
    return null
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
    if (callee.type !== 'MemberExpression') {
      return {target: toValue(callee), args: args.map(toValue)}
    }
    const method = resolver.getFunctionMethod(callee, analysis)
    const owner = unwrapExpression(callee.object)
    if (method === 'apply' && owner.type === 'Identifier' && owner.name === 'Reflect' && args[0]) {
      return {
        target: toValue(args[0]),
        receiver: args[1] && toValue(args[1]),
        args: getApplied(args[2]),
      }
    }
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
      const last = fn.params.at(-1)
      const param = fn.params[index] ?? (last?.type === 'RestElement' ? last : undefined)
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

      const method = getMethod(target)
      if (!method) return
      const {name, owner} = method
      // `registry.add(name)` is only known to change `registry` when `add` is not declared here
      if (MUTATING_METHODS.has(name) && functions.length === 0 && receiver) {
        markContainerChanged(receiver.node, callNode, receiver.analysis)
      }
      const object = unwrapExpression(owner.node)
      const isPackage = resolver
        .resolve(object, owner.analysis)
        .some((value) => value.kind === 'external')
      const isMutatingHelper =
        // `_.assign(names)` from a package that is otherwise known to be pure
        (name === 'assign' && isPackage) ||
        (object.type === 'Identifier' &&
          ((object.name === 'Object' && OBJECT_MUTATING_METHODS.has(name)) ||
            (object.name === 'Reflect' && REFLECT_MUTATING_METHODS.has(name))))
      if (isMutatingHelper && args.length > 0) {
        markContainerChanged(args[0].node, callNode, args[0].analysis)
      }
    }

    /** `handlers.push(run)` makes `run` one of the values of `handlers`. */
    function storeItems(list: ModuleNode | undefined, items: ModuleNode[]): void {
      if (!list) return
      const target = unwrapExpression(list.node)
      if (target.type !== 'Identifier') return
      const binding = resolver.getBinding(target.name, target, list.analysis)
      if (!binding) return
      items.forEach((item) => resolver.addLaterValue(binding, item))
    }

    function visitCall(node: Extract<Node, {type: 'CallExpression'}>): void {
      const invocation = getInvocation(node, analysis)
      const {target, args} = invocation
      if (target.node.type === 'Super') {
        const bases = resolver.resolve(target.node, analysis)
        const constructors = bases.flatMap((base) =>
          resolver.getConstructors(base.kind === 'instance' ? {...base, kind: 'class'} : base),
        )
        linkCall(node, constructors, args)
        return
      }
      linkInvocation(node, invocation)

      // `items.forEach((item) => …)` hands out what `items` holds. The accumulator of
      // `items.reduce((all, item) => …, initial)` is the initial value instead.
      const method = getMethod(target)
      const isDeclared = resolver
        .resolve(target.node, target.analysis)
        .some((value) => value.kind === 'function')
      if (!method || isDeclared) return
      if (STORING_METHODS.has(method.name)) storeItems(invocation.receiver, args)
      if (NOT_CALLING_METHODS.has(method.name)) return
      const items = invocation.receiver ?? method.owner
      const initial = method.name.startsWith('reduce') ? args[1] : undefined
      for (const argument of args) {
        const callbacks = resolver.resolve(argument.node, argument.analysis)
        for (const callback of callbacks) {
          if (callback.kind !== 'function' && callback.kind !== 'bound') continue
          const count = callback.kind === 'function' ? callback.node.params.length : 1
          const received = Array.from({length: count}, (_, index) =>
            index === 0 && initial ? initial : items,
          )
          linkInvocation(node, {target: argument, args: received}, [callback])
        }
      }
    }

    function visitClass(node: Node): void {
      const ofClass = contexts.byOwner.get(node)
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
        bindings.forEach((binding) =>
          resolver.addLaterValue(binding, {analysis, node: node.right, pattern: target}),
        )
        return
      }
      for (const owner of resolver.resolve(target.object, analysis)) {
        resolver.addLaterMember(owner, getMemberName(target), {analysis, node: node.right})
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
            if (target.type === 'MemberExpression') {
              markContainerChanged(target.object, node)
              continue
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
  const ownSites = sites.filter(({analysis}) => analysis === root)
  for (const {bindings} of ownSites) {
    for (const {binding, variables} of importedVariables) {
      if (variables.some((variable) => bindings.has(variable))) bindings.add(binding)
    }
  }
  return ownSites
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
