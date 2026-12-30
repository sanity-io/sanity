import path from 'node:path'

import {type Node, parseSync, visitorKeys} from 'oxc-parser'
import {RolldownMagicString} from 'rolldown'

import {getChildNodes} from './astNodes'
import {getChangedBindings} from './changedBindings'
import {
  type ContextCurrentUserIssue,
  findHiddenContextCurrentUserIssue,
  findValidationContextCurrentUserIssues,
} from './contextCurrentUser'
import {getSchemaKeyName, getStaticStringProperty} from './detectSites'
import {
  computeLineColumn,
  FORBIDDEN_DOM_GLOBALS,
  getForbiddenGlobalThisAccess,
  IMPURE_STUDIO_OR_HOOK_NAMES,
  isForbiddenUiSpecifier,
  isStudioBindingName,
  REACT_HOOK_NAME_RE,
} from './globals'
import {isExecutableStatement} from './moduleEvaluation'
import {findMutationsOutsideValidationBundle} from './moduleState'
import {type ReadImportedModule, ValueResolver} from './resolveValue'
import {
  collectSubtreeReferences,
  findChunkImportOffset,
  getExportName,
  inferOxcLang,
  isAstNode,
  type ModuleDeclarationInfo,
  type ModuleScopeAnalysis,
  resolveBinding,
  type ScopeBinding,
  unwrapExpression,
} from './scope'
import {type Span, stripTypesFromSlice} from './stripTypes'
import {type OutlinedSite, type OutlinerDiagnostic, type RemovedExports} from './types'

const UI_ONLY_SCHEMA_PROPS = new Set<string>([
  '__experimental_search',
  'blockEditor',
  'component',
  'components',
  'deprecated',
  'description',
  'diffComponent',
  'fieldset',
  'fieldsets',
  'group',
  'groups',
  'icon',
  'initialValue',
  'orderings',
  'preview',
  'readOnly',
  'renderMembers',
  'studioUrl',
])

// Options that `@sanity/validation` turns into rules
const VALIDATED_OPTIONS = new Set<string>([
  'accept',
  'allowRelative',
  'dateFormat',
  'list',
  'scheme',
  'timeFormat',
])

// What an entry of `to` can have, in a reference to another dataset
const REFERENCE_TARGET_PROPS = new Set<string>([
  '__experimental_search',
  'description',
  'icon',
  'name',
  'preview',
  'title',
  'type',
])

// What an entry of `groups` or `fieldsets` can have
const GROUP_PROPS = new Set<string>([
  'default',
  'description',
  'group',
  'hidden',
  'i18n',
  'icon',
  'name',
  'options',
  'readOnly',
  'title',
])

const SANITY_DEFINE_HELPERS = new Set<string>([
  'defineArrayMember',
  'defineConfig',
  'defineField',
  'defineType',
  'typed',
])

export interface CallsiteReplacement {
  site: OutlinedSite
  replacementCode: string
}

function findTrailingCommaEnd(source: string, afterOffset: number): number {
  let i = afterOffset
  while (i < source.length) {
    const ch = source.charCodeAt(i)
    if (ch === 32 || ch === 9 || ch === 10 || ch === 13) {
      i++
      continue
    }
    if (ch === 47 /* '/' */ && i + 1 < source.length) {
      const next = source.charCodeAt(i + 1)
      if (next === 47 /* '//' */) {
        i += 2
        while (i < source.length && source.charCodeAt(i) !== 10) i++
        continue
      }
      if (next === 42 /* '/*' */) {
        const closeIdx = source.indexOf('*/', i + 2)
        if (closeIdx === -1) return afterOffset
        i = closeIdx + 2
        continue
      }
    }
    if (ch === 44 /* ',' */) {
      return i + 1
    }
    return afterOffset
  }
  return afterOffset
}

function isPureStringLikeExpression(node: Node): boolean {
  if (node.type === 'Literal') {
    return typeof node.value === 'string'
  }
  if (node.type === 'TemplateLiteral') {
    return node.expressions.every((expr) => isPureStringLikeExpression(expr))
  }
  return false
}

interface ProjectionContext {
  analysis: ModuleScopeAnalysis
  defineHelperNames: Set<string>
  callsiteSpans: Span[]
  skippedPropertySpans: Span[]
  skippedElementSpans: Span[]
  /** Declarations that cannot run on a server, each with the reason. */
  taintedDecls: Map<string, string>
  /** Why an import cannot run on a server, or `null` when it can. */
  getImportTaint: (localName: string) => string | null
  /** The exports that the projection of a schema file no longer has. */
  getRemovedExportsOfFile: (target: {file: string; content: string}) => RemovedExports
  resolver: ValueResolver
  /** The objects that only serve as `options`, see `findOptionObjects`. */
  optionObjects: Set<Node>
  /** `hidden` callbacks of groups and fieldsets that cannot run on a server. */
  unsafeGroupCallbacks: Map<Node, UnsafeGroupCallback>
  /** The local variable or function that each value ends up in, see `findLocalOwners`. */
  localOwners: Map<Node, ScopeBinding>
  readImportedModule?: ReadImportedModule
  /** Why a rule that stays in the schema cannot run on a server, or `null` when it can. */
  getUnsafeRuleReason: (rule: Node) => string | null
}

interface UnsafeGroupCallback {
  prop: Node
  group: Node
  reason: string
}

interface Taint {
  node: Node
  reason: string
}

/** The expressions a value may come from: both for `strict ? a : b`, none for `undefined`. */
function getPossibleValues(node: Node): Node[] {
  const value = unwrapExpression(node)
  if (value.type === 'ConditionalExpression') {
    return [value.consequent, value.alternate].flatMap(getPossibleValues)
  }
  if (value.type === 'LogicalExpression') {
    // The left side of `strict && rule` is only used when it is falsy, so when it is not a rule or object
    const sides = value.operator === '&&' ? [value.right] : [value.left, value.right]
    return sides.flatMap(getPossibleValues)
  }
  if (value.type === 'Literal') return []
  if (value.type === 'Identifier' && value.name === 'undefined') return []
  return [value]
}

interface RuleSource {
  node: Node
  /** Set for a list of rules that is followed by value, as in `[...shared]`. */
  list?: 'constant' | 'changed'
}

function getRuleSources(
  item: Node,
  analysis: ModuleScopeAnalysis,
  readImportedModule?: ReadImportedModule,
): RuleSource[] {
  const followed = new Set<Node>()

  function getListSources(list: Node): RuleSource[] {
    return getPossibleValues(list).flatMap((node): RuleSource[] => {
      if (node.type === 'ArrayExpression') {
        return node.elements.flatMap((element) => (element ? getItemSources(element) : []))
      }
      if (node.type !== 'Identifier') return [{node, list: 'constant'}]
      const scope = analysis.nodeToScope.get(node) ?? analysis.moduleScope
      const binding = resolveBinding(scope, node.name)
      if (!binding || binding.declNode.type !== 'VariableDeclarator') {
        return [{node, list: 'constant'}]
      }
      if (binding.mutated || getChangedBindings(analysis, readImportedModule).has(binding)) {
        return [{node, list: 'changed'}]
      }
      const {id, init} = binding.declNode
      if (id.type !== 'Identifier' || !init || followed.has(init)) return [{node, list: 'constant'}]
      followed.add(init)
      return getListSources(init)
    })
  }

  function getItemSources(node: Node): RuleSource[] {
    return node.type === 'SpreadElement'
      ? getListSources(node.argument)
      : getPossibleValues(node).map((callback) => ({node: callback}))
  }

  return getItemSources(item)
}

/**
 * Finds the objects that `options` stands for, written in place or held in constants. A constant that
 * is exported or also used for something else is left out, because its readers would get an object
 * without the parts that are stripped.
 */
function findOptionObjects(analysis: ModuleScopeAnalysis): Set<Node> {
  const {references} = collectSubtreeReferences(analysis.program, analysis)
  const bindingByNode = new Map(references.map((ref) => [ref.node, ref.resolvedBinding]))
  /** The constants that each object is reached through. */
  const routes = new Map<Node, Set<ScopeBinding>>()
  const followed = new Set<Node>()

  function follow(node: Node, route: ScopeBinding[]): void {
    for (const value of getPossibleValues(node)) {
      if (value.type === 'ObjectExpression') {
        routes.set(value, new Set([...(routes.get(value) ?? []), ...route]))
        for (const prop of value.properties) {
          if (prop.type === 'SpreadElement') follow(prop.argument, route)
        }
      } else if (value.type === 'Identifier') {
        const binding = bindingByNode.get(value)
        if (!binding || binding.mutated || route.includes(binding)) continue
        const {declNode} = binding
        if (declNode.type !== 'VariableDeclarator' || declNode.id.type !== 'Identifier') continue
        if (!declNode.init) continue
        followed.add(value)
        follow(declNode.init, [...route, binding])
      }
    }
  }

  function visit(node: Node): void {
    if (node.type === 'Property' && getSchemaKeyName(node, analysis) === 'options') {
      follow(node.value, [])
    }
    getChildNodes(node).forEach(visit)
  }
  visit(analysis.program)

  const usedElsewhere = new Set<ScopeBinding | null>()
  for (const {node, resolvedBinding} of references) {
    const declNode = resolvedBinding?.declNode
    const isDeclaration = declNode?.type === 'VariableDeclarator' && declNode.id === node
    if (!isDeclaration && !followed.has(node)) usedElsewhere.add(resolvedBinding)
  }
  for (const {isExported, names} of analysis.declarations) {
    if (!isExported) continue
    for (const name of names) usedElsewhere.add(resolveBinding(analysis.moduleScope, name))
  }
  return new Set(
    [...routes].flatMap(([object, route]) =>
      [...route].some((binding) => usedElsewhere.has(binding)) ? [] : [object],
    ),
  )
}

function isFunctionNode(node: Node): node is Extract<Node, {type: 'ArrowFunctionExpression'}> {
  return (
    node.type === 'ArrowFunctionExpression' ||
    node.type === 'FunctionExpression' ||
    node.type === 'FunctionDeclaration'
  )
}

function getReturnedValues(fn: Node): Node[] {
  if (!isFunctionNode(fn) || !fn.body) return []
  if (fn.body.type !== 'BlockStatement') return [fn.body]
  const values: Node[] = []
  const visit = (node: Node): void => {
    if (isFunctionNode(node)) return
    if (node.type === 'ReturnStatement' && node.argument) values.push(node.argument)
    getChildNodes(node).forEach(visit)
  }
  visit(fn.body)
  return values
}

/**
 * Maps the values that only end up in a variable or function inside a declaration to that variable
 * or function. A value that may go elsewhere too, such as an argument of a call, has no owner.
 */
function findLocalOwners(analysis: ModuleScopeAnalysis): Map<Node, ScopeBinding> {
  const owners = new Map<Node, ScopeBinding>()

  function own(node: Node, owner: ScopeBinding): void {
    for (const value of getPossibleValues(node)) {
      owners.set(value, owner)
      if (value.type === 'ArrayExpression') {
        for (const item of value.elements) {
          if (item) own(item.type === 'SpreadElement' ? item.argument : item, owner)
        }
      } else if (value.type === 'ObjectExpression') {
        for (const prop of value.properties) {
          own(prop.type === 'SpreadElement' ? prop.argument : prop.value, owner)
        }
      } else if (value.type === 'CallExpression') {
        const callee = unwrapExpression(value.callee)
        if (callee.type === 'Identifier' || isFunctionNode(callee)) own(callee, owner)
      } else {
        for (const returned of getReturnedValues(value)) own(returned, owner)
      }
    }
  }

  function visit(node: Node): void {
    if (
      (node.type === 'VariableDeclarator' || node.type === 'FunctionDeclaration') &&
      node.id?.type === 'Identifier'
    ) {
      const scope = analysis.nodeToScope.get(node) ?? analysis.moduleScope
      const binding = resolveBinding(scope, node.id.name)
      if (binding?.declNode === node && binding.scope !== analysis.moduleScope) {
        if (node.type !== 'VariableDeclarator') own(node, binding)
        else if (node.init) own(node.init, binding)
      }
    }
    getChildNodes(node).forEach(visit)
  }
  visit(analysis.program)
  return owners
}

/** Finds the variables and functions inside declarations that hold an unsafe group or fieldset. */
function findUnsafeLocals(
  context: ProjectionContext,
  isIgnored: (node: Node) => boolean,
): Map<ScopeBinding, string> {
  const {analysis, localOwners, unsafeGroupCallbacks} = context
  const unsafeLocals = new Map<ScopeBinding, string>()
  for (const [callback, {group, reason}] of unsafeGroupCallbacks) {
    const owner = localOwners.get(group)
    if (owner && !isIgnored(callback)) unsafeLocals.set(owner, reason)
  }
  if (unsafeLocals.size === 0) return unsafeLocals

  const {references} = collectSubtreeReferences(analysis.program, analysis)
  // Visits what is added on the way too
  for (const [local, reason] of unsafeLocals) {
    for (const {node, resolvedBinding} of references) {
      if (resolvedBinding !== local || isDeclarationName(node, local) || isIgnored(node)) continue
      const owner = localOwners.get(node)
      if (owner && !unsafeLocals.has(owner)) {
        unsafeLocals.set(owner, `depends on '${local.name}', which ${reason}`)
      }
    }
  }
  return unsafeLocals
}

function isDeclarationName(node: Node, {declNode}: ScopeBinding): boolean {
  return 'id' in declNode && declNode.id === node
}

/** A `hidden` callback or rule that cannot run on a server and was stripped from the projection. */
interface RefusedSite {
  kind: 'hidden' | 'rule' | 'unsafe-rule'
  node: Node
  propStart: number
  propEnd: number
  fieldPath: string
  reason: string
}

interface ValueReplacement {
  start: number
  end: number
  code: string
}

/** Finds the first thing in `root` that cannot run on a server, leaving out `ignoredSpans`. */
function findTaint(
  root: Node,
  context: ProjectionContext,
  ignoredSpans: Span[] = [],
): Taint | null {
  const {analysis, defineHelperNames, getImportTaint, taintedDecls} = context
  const sub = collectSubtreeReferences(root, analysis)
  const isStripped = (node: Node) => isInsideAnySpan(node.start, node.end, ignoredSpans)

  // What is held by a variable inside `root` only matters where that variable is used
  const isInRoot = (node: Node) => node.start >= root.start && node.end <= root.end
  const isHeldInRoot = (node: Node) => {
    const owner = context.localOwners.get(node)
    return owner !== undefined && isInRoot(owner.declNode)
  }
  const heldCallbacks: Node[] = []
  for (const [node, {group, reason}] of context.unsafeGroupCallbacks) {
    if (!isInRoot(node) || isStripped(node)) continue
    if (!isHeldInRoot(group)) return {node, reason}
    heldCallbacks.push(node)
  }
  const unsafeLocals = findUnsafeLocals(context, isStripped)
  const isIgnored = (node: Node) =>
    isStripped(node) || isInsideAnySpan(node.start, node.end, heldCallbacks)

  const jsx = sub.jsxNodes.find((node) => !isIgnored(node))
  if (jsx) return {node: jsx, reason: 'contains JSX'}

  for (const access of sub.memberAccesses) {
    const forbidden = getForbiddenGlobalThisAccess(access)
    if (forbidden && !isIgnored(access.node)) {
      return {node: access.node, reason: `reads browser global '${forbidden}'`}
    }
  }

  // `helpers.isCompact`, where `helpers` stands for a module that lost this export
  for (const {object, key, node} of sub.propertyReads) {
    if (isIgnored(node)) continue
    for (const owner of context.resolver.resolve(object, analysis)) {
      if (owner.kind !== 'namespace') continue
      const {filePath: file, source: content} = owner.analysis
      const reason = context.getRemovedExportsOfFile({file, content}).get(key)
      if (reason)
        return {node, reason: `uses '${key}' from '${path.basename(file)}', which ${reason}`}
    }
  }

  for (const {name, node, resolvedBinding} of sub.references) {
    if (isIgnored(node) || defineHelperNames.has(name)) continue
    if (!resolvedBinding) {
      if (FORBIDDEN_DOM_GLOBALS.has(name)) {
        return {node, reason: `reads browser global '${name}'`}
      }
      if (IMPURE_STUDIO_OR_HOOK_NAMES.has(name)) {
        return {node, reason: `uses Studio binding '${name}'`}
      }
    } else if (resolvedBinding.kind === 'import') {
      const reason = getImportTaint(name)
      if (reason) return {node, reason}
      if (isStudioBindingName(name) || REACT_HOOK_NAME_RE.test(name)) {
        return {node, reason: `uses Studio binding '${name}'`}
      }
    } else if (resolvedBinding.kind === 'module-decl') {
      const reason = taintedDecls.get(name)
      if (reason) return {node, reason: `depends on '${name}', which ${reason}`}
    } else {
      const reason = unsafeLocals.get(resolvedBinding)
      if (reason && !isDeclarationName(node, resolvedBinding) && !isHeldInRoot(node)) {
        return {node, reason: `depends on '${name}', which ${reason}`}
      }
    }
  }
  return null
}

// Data such as `{description: 'Too long'}` uses the same keys as a schema type, so Studio-only
// properties are only removed unseen from objects that are clearly part of a schema definition.
function looksLikeSchemaType(node: Node, analysis: ModuleScopeAnalysis): boolean {
  if (node.type !== 'ObjectExpression') return false
  const keys = new Set(node.properties.map((prop) => getSchemaKeyName(prop, analysis)))
  return keys.has('type') && ['name', 'components', 'fields', 'of'].some((key) => keys.has(key))
}

function mayBeReferenceTarget(
  node: Extract<Node, {type: 'ObjectExpression'}>,
  analysis: ModuleScopeAnalysis,
): boolean {
  return node.properties.every((prop) => {
    const key = getSchemaKeyName(prop, analysis)
    return prop.type === 'SpreadElement' || (key !== null && REFERENCE_TARGET_PROPS.has(key))
  })
}

/** A spread may hold anything, also the `name`. */
function looksLikeGroup(
  node: Extract<Node, {type: 'ObjectExpression'}>,
  analysis: ModuleScopeAnalysis,
): boolean {
  const props = node.properties.filter((prop) => prop.type === 'Property')
  const keys = props.map((prop) => getSchemaKeyName(prop, analysis))
  return (
    (keys.includes('name') || props.length < node.properties.length) &&
    keys.every((key) => key !== null && GROUP_PROPS.has(key))
  )
}

function isExactCallsiteProperty(prop: Node, callsiteSpans: Span[]): boolean {
  if (prop.type !== 'Property') return false
  for (const cs of callsiteSpans) {
    if (
      (prop.start === cs.start && prop.end === cs.end) ||
      (prop.value.start === cs.start && prop.value.end === cs.end)
    ) {
      return true
    }
  }
  return false
}

function isInsideAnySpan(start: number, end: number, containers: Span[]): boolean {
  for (const c of containers) {
    if (start >= c.start && end <= c.end) {
      return true
    }
  }
  return false
}

function collectDefineHelperBindings(analysis: ModuleScopeAnalysis): Set<string> {
  const names = new Set<string>()
  for (const [localName, entry] of analysis.importByLocalName.entries()) {
    if (
      (entry.importInfo.source === 'sanity' || entry.importInfo.source === '@sanity/types') &&
      SANITY_DEFINE_HELPERS.has(entry.specifier.importedName)
    ) {
      names.add(localName)
    }
  }
  return names
}

function collectStrippedPropertyAndDefineEdits(
  root: Node,
  context: ProjectionContext,
): {
  propertyRemovalSpans: Span[]
  valueReplacements: ValueReplacement[]
  refusedSites: RefusedSite[]
  defineUnwraps: Array<{
    callStart: number
    argStart: number
    argEnd: number
    callEnd: number
  }>
} {
  const {analysis, callsiteSpans, defineHelperNames, resolver} = context
  const propertyRemovalSpans: Span[] = []
  const valueReplacements: ValueReplacement[] = []
  const refusedSites: RefusedSite[] = []
  const defineUnwraps: Array<{
    callStart: number
    argStart: number
    argEnd: number
    callEnd: number
  }> = []

  function removeProperty(prop: Node): void {
    propertyRemovalSpans.push({
      start: prop.start,
      end: findTrailingCommaEnd(analysis.source, prop.end),
    })
  }

  function removeTaintedParts(prop: Node): void {
    if (prop.type !== 'Property' || !findTaint(prop.value, context)) return
    const value = unwrapExpression(prop.value)
    const items = value.type === 'ArrayExpression' ? value.elements : [value]
    const objects = items.flatMap((item) => {
      const object = item && unwrapExpression(item)
      return object?.type === 'ObjectExpression' ? [object] : []
    })
    if (objects.length === items.length) {
      for (const nested of objects.flatMap((object) => object.properties)) {
        removeTaintedParts(nested)
      }
    } else {
      removeProperty(prop)
    }
  }

  // `options.list` is also a rule. An item allows its `value`, or the whole item when it has none or
  // the type is an object. So only an `icon` next to a `value` is known to be for the Studio alone.
  // The rest is left in place, so that the type is reported instead of being validated against
  // another list than in the Studio.
  function stripListIcons(list: Node): void {
    const value = unwrapExpression(list)
    if (value.type !== 'ArrayExpression') return
    for (const element of value.elements) {
      const item = element && unwrapExpression(element)
      if (item?.type !== 'ObjectExpression') continue
      const keys = item.properties.map((prop) => getSchemaKeyName(prop, analysis))
      if (!keys.includes('value') || keys.includes('_type')) continue
      item.properties
        .filter((prop, index) => keys[index] === 'icon' && findTaint(prop, context))
        .forEach(removeProperty)
    }
  }

  function stripPreview(prop: Extract<Node, {type: 'Property'}>, isReferenceTarget: boolean): void {
    const val = unwrapExpression(prop.value)
    if (val.type === 'ObjectExpression') {
      // Preserve `preview` (and its pure `select`) so `validateSchema()` passes for
      // `crossDatasetReference` and `globalDocumentReference` targets, while dropping UI-only
      // `prepare` / `component` or tainted sub-properties.
      for (const previewProp of val.properties) {
        if (previewProp.type !== 'Property') continue
        const previewKey = getSchemaKeyName(previewProp, analysis)
        if (
          (isReferenceTarget && (previewKey === 'prepare' || previewKey === 'component')) ||
          findTaint(previewProp.value, context)
        ) {
          removeProperty(previewProp)
        }
      }
      return
    }
    if (findTaint(prop.value, context)) {
      // The whole property, as `{preview}` and `{preview() {}}` have no value to replace
      valueReplacements.push({start: prop.start, end: prop.end, code: 'preview: {}'})
    }
  }

  function refuseSite(
    kind: RefusedSite['kind'],
    node: Node,
    prop: Node,
    pathSegments: string[],
    propName: string,
    reason: string,
  ): void {
    // Objects shared between types carry no type name, so the declaration name locates them
    const enclosing =
      pathSegments.length > 0
        ? undefined
        : analysis.declarations.find(
            (d) => prop.start >= d.innerNode.start && prop.end <= d.innerNode.end,
          )?.names[0]
    refusedSites.push({
      kind,
      node,
      propStart: prop.start,
      propEnd: prop.end,
      fieldPath: [...(enclosing ? [enclosing] : pathSegments), propName].join('.'),
      reason,
    })
  }

  function findRuleIssues(
    {node, list}: RuleSource,
    kind: 'validation' | 'slug-isUnique',
  ): ContextCurrentUserIssue[] {
    const {readImportedModule} = context
    if (!list) {
      return findValidationContextCurrentUserIssues({
        callbackNode: node,
        kind,
        analysis,
        readImportedModule,
      })
    }
    // A list stands for its items here. It has none when it is empty or cannot be followed.
    const rules = resolver.resolve(node, analysis)
    const isKnown =
      list === 'constant' &&
      (rules.length > 0
        ? rules.every((rule) => rule.kind === 'function')
        : resolver.isPlainValue(node, analysis))
    if (!isKnown) {
      const label = analysis.source.slice(node.start, node.end)
      return [
        {
          kind: 'context-escape',
          node,
          bindingName: label,
          reason: `spreads '${label}', which cannot be analyzed for 'currentUser' access`,
        },
      ]
    }
    return rules.flatMap((rule) =>
      rule.kind === 'function'
        ? findValidationContextCurrentUserIssues({
            callbackNode: rule.node,
            kind,
            analysis: rule.analysis,
            readImportedModule,
          }).map((issue) => (rule.analysis === analysis ? issue : {...issue, node}))
        : [],
    )
  }

  // Rules that site detection did not recognize (in objects spread or shared into a schema type, or
  // under a computed key) would otherwise reach the server unanalyzed. Returns `true` when the
  // whole property was removed.
  function refuseUnoutlinedRules(
    prop: Extract<Node, {type: 'Property'}>,
    keyName: string | null,
    pathSegments: string[],
  ): boolean {
    const analyzedSpans = [
      ...callsiteSpans,
      ...context.skippedPropertySpans,
      ...context.skippedElementSpans,
    ]
    if (isExactCallsiteProperty(prop, analyzedSpans)) return false

    const value = unwrapExpression(prop.value)
    const items =
      value.type === 'ArrayExpression'
        ? value.elements.filter((item) => item !== null)
        : [prop.value]
    const refused: Node[] = []
    for (const item of items) {
      if (analyzedSpans.some((span) => item.start === span.start && item.end === span.end)) {
        continue
      }
      const callback = unwrapExpression(item)
      const sources = getRuleSources(callback, analysis, context.readImportedModule)
      const kind = keyName === 'isUnique' ? 'slug-isUnique' : 'validation'
      const issues = sources.flatMap((source) => findRuleIssues(source, kind))
      // A dynamic key may hold anything, so only an actual read is reported for it
      const issue =
        keyName === null
          ? (issues.find((i) => i.kind === 'currentUser-read') ??
            findHiddenContextCurrentUserIssue({
              valueNode: callback,
              analysis,
              readImportedModule: context.readImportedModule,
            }))
          : issues[0]
      const propName = keyName ?? '[computed]'
      if (issue && (keyName !== null || issue.kind === 'currentUser-read')) {
        refuseSite('rule', issue.node, prop, pathSegments, propName, issue.reason)
        refused.push(item)
        continue
      }
      if (keyName === null && !sources.some(({node}) => isSharedCallback(node))) continue

      const reason = sources
        .map(({node}) => context.getUnsafeRuleReason(node))
        .find((found) => found !== null)
      if (reason) {
        refuseSite('unsafe-rule', callback, prop, pathSegments, propName, reason)
        refused.push(item)
      }
    }

    if (refused.length === 0) return false
    if (refused.length === items.length) {
      removeProperty(prop)
      return true
    }
    refused.forEach(removeProperty)
    return false
  }

  // `const onlyInBrowser = {hidden: () => …}` is not a schema type, but may be spread into one. What
  // a component or a hook creates is not.
  function isSharedCallback(node: Node): boolean {
    for (let scope = analysis.nodeToScope.get(node) ?? null; scope !== null; scope = scope.parent) {
      if (scope.kind === 'function' && /^(?:use)?[A-Z]/.test(scope.nameHint)) return false
    }
    return resolver.resolve(node, analysis).some((value) => value.kind === 'function')
  }

  function stripOption(prop: Extract<Node, {type: 'Property'}>, pathSegments: string[]): void {
    if (isExactCallsiteProperty(prop, callsiteSpans)) return
    const keyName = getSchemaKeyName(prop, analysis)
    if (
      (keyName === 'isUnique' || keyName === null) &&
      refuseUnoutlinedRules(prop, keyName, pathSegments)
    ) {
      return
    }
    if (keyName === 'isUnique') {
      if (isExactCallsiteProperty(prop, context.skippedPropertySpans)) removeProperty(prop)
      return
    }
    if (keyName === 'list') {
      stripListIcons(prop.value)
    } else if (keyName !== null && !VALIDATED_OPTIONS.has(keyName)) {
      removeTaintedParts(prop)
    }
  }

  function visit(
    node: Node,
    insideSchemaType: boolean,
    pathSegments: string[],
    inReferenceTo: boolean,
  ): void {
    if (
      node.type === 'TSInterfaceDeclaration' ||
      node.type === 'TSTypeAliasDeclaration' ||
      node.type === 'TSTypeAnnotation'
    ) {
      return
    }

    if (
      node.type === 'CallExpression' &&
      node.callee.type === 'Identifier' &&
      defineHelperNames.has(node.callee.name) &&
      node.arguments.length >= 1 &&
      !isInsideAnySpan(node.start, node.end, propertyRemovalSpans)
    ) {
      const firstArg = node.arguments[0]
      if (firstArg.type !== 'SpreadElement') {
        defineUnwraps.push({
          callStart: node.start,
          argStart: firstArg.start,
          argEnd: firstArg.end,
          callEnd: node.end,
        })
      }
      for (const argument of node.arguments) visit(argument, true, pathSegments, inReferenceTo)
      return
    }

    if (node.type === 'ObjectExpression' && context.optionObjects.has(node)) {
      for (const prop of node.properties) {
        if (prop.type === 'Property') stripOption(prop, pathSegments)
        else visit(prop, insideSchemaType, pathSegments, inReferenceTo)
      }
      return
    }

    if (node.type === 'ObjectExpression') {
      const isSchemaType = insideSchemaType || looksLikeSchemaType(node, analysis)
      const objName = getStaticStringProperty(node, 'name')
      const objType = getStaticStringProperty(node, 'type')
      const segment = objName ?? objType
      const nextPath = isSchemaType && segment ? [...pathSegments, segment] : pathSegments

      for (const prop of node.properties) {
        if (prop.type !== 'Property') {
          visit(prop, isSchemaType, nextPath, inReferenceTo)
          continue
        }
        const keyName = getSchemaKeyName(prop, analysis)

        if (
          (keyName === 'validation' || keyName === 'isUnique' || keyName === null) &&
          refuseUnoutlinedRules(prop, keyName, nextPath)
        ) {
          continue
        }

        if (keyName === 'validation') {
          if (isExactCallsiteProperty(prop, context.skippedPropertySpans)) {
            removeProperty(prop)
          } else {
            const val = unwrapExpression(prop.value)
            if (val.type === 'ArrayExpression' && context.skippedElementSpans.length > 0) {
              const nonNull = val.elements.filter((el) => el !== null)
              const skippedEls = nonNull.filter((el) =>
                context.skippedElementSpans.some(
                  (span) => el.start === span.start && el.end === span.end,
                ),
              )
              if (skippedEls.length > 0 && skippedEls.length === nonNull.length) {
                removeProperty(prop)
              } else {
                for (const el of skippedEls) {
                  removeProperty(el)
                }
              }
            }
          }
          // Outlined validation callsites are replaced directly; refused ones were stripped above.
          continue
        }

        if (isExactCallsiteProperty(prop, callsiteSpans)) {
          continue
        }

        // `crossDatasetReference` and `globalDocumentReference` require a plain-object `preview`
        // config on every `to` target to pass `validateSchema()`. An object that is not clearly part
        // of a schema type may be such a target, however it gets there and from whichever file.
        if (
          keyName === 'preview' &&
          (inReferenceTo ||
            !isSchemaType ||
            (!insideSchemaType && mayBeReferenceTarget(node, analysis)))
        ) {
          stripPreview(prop, inReferenceTo)
          continue
        }

        if (
          keyName &&
          UI_ONLY_SCHEMA_PROPS.has(keyName) &&
          (isSchemaType || findTaint(prop.value, context))
        ) {
          removeProperty(prop)
          continue
        }

        if (keyName === 'hidden') {
          const taint = findTaint(prop.value, context)
          // A `currentUser` read is refused in any object, as it may be spread into a schema type
          const issue = taint
            ? isSchemaType || isSharedCallback(prop.value)
              ? taint
              : null
            : findHiddenContextCurrentUserIssue({
                valueNode: prop.value,
                analysis,
                readImportedModule: context.readImportedModule,
              })
          if (issue && !isSchemaType && looksLikeGroup(node, analysis)) {
            // Only the Studio reads it when this is used in `groups` or `fieldsets`, which are stripped.
            // Anything else that uses the object depends on the callback, so it is dropped with it.
            context.unsafeGroupCallbacks.set(prop.value, {prop, group: node, reason: issue.reason})
          } else if (issue) {
            refuseSite('hidden', issue.node, prop, nextPath, 'hidden', issue.reason)
            // Exclude this property from the declaration's generic taint check so the specific
            // `IMPURE_HIDDEN_CALLBACK` diagnostic is always reported with its type and field path.
            removeProperty(prop)
          }
          continue
        }

        if (
          keyName === 'title' &&
          !isPureStringLikeExpression(prop.value) &&
          findTaint(prop.value, context)
        ) {
          removeProperty(prop)
          continue
        }

        const childInReferenceTo = inReferenceTo || (isSchemaType && keyName === 'to')
        const childPath = keyName === 'options' ? [...nextPath, 'options'] : nextPath
        visit(prop.value, isSchemaType, childPath, childInReferenceTo)
      }
      return
    }

    const keys = visitorKeys[node.type]
    if (!keys) return
    for (const key of keys) {
      if (
        key === 'typeAnnotation' ||
        key === 'returnType' ||
        key === 'typeParameters' ||
        key === 'typeArguments'
      ) {
        continue
      }
      const child: unknown = Reflect.get(node, key)
      if (Array.isArray(child)) {
        for (const item of child) {
          if (isAstNode(item)) visit(item, insideSchemaType, pathSegments, inReferenceTo)
        }
      } else if (isAstNode(child)) {
        visit(child, insideSchemaType, pathSegments, inReferenceTo)
      }
    }
  }

  visit(root, false, [], false)
  return {propertyRemovalSpans, valueReplacements, refusedSites, defineUnwraps}
}

export function buildValidationOnlySchemaCode(options: {
  filePath: string
  chunkImportSpecifier: string
  analysis: ModuleScopeAnalysis
  replacements: CallsiteReplacement[]
  /** The exports that the projection of a relative import no longer has. */
  getRemovedExports: (specifier: string) => RemovedExports
  getRemovedExportsOfFile: ProjectionContext['getRemovedExportsOfFile']
  sharedDeclIds?: Set<number>
  sharedExportNameByLocal?: Map<string, string>
  requiredImportNames?: Set<string>
  outlinedSites?: OutlinedSite[]
  skippedSites?: OutlinedSite[]
  readImportedModule?: ReadImportedModule
  getUnsafeRuleReason: (rule: Node) => string | null
}): {
  code: string
  removedExports: RemovedExports
  diagnostics: OutlinerDiagnostic[]
} {
  const {
    filePath,
    chunkImportSpecifier,
    analysis,
    getRemovedExports,
    getRemovedExportsOfFile,
    replacements,
    sharedDeclIds = new Set<number>(),
    sharedExportNameByLocal = new Map<string, string>(),
    requiredImportNames = new Set<string>(),
    outlinedSites = [],
    skippedSites = [],
    readImportedModule,
    getUnsafeRuleReason,
  } = options
  const source = analysis.source

  const callsiteSpans: Span[] = replacements.map((r) => ({
    start: r.site.replaceStart,
    end: r.site.replaceEnd,
  }))
  const skippedPropertySpans: Span[] = skippedSites
    .filter((s) => s.kind === 'validation' || s.kind === 'slug-isUnique')
    .map((s) => ({start: s.replaceStart, end: s.replaceEnd}))
  const skippedElementSpans: Span[] = skippedSites
    .filter((s) => s.kind === 'validation-item')
    .map((s) => ({start: s.replaceStart, end: s.replaceEnd}))

  const defineHelperNames = collectDefineHelperBindings(analysis)

  const context: ProjectionContext = {
    analysis,
    defineHelperNames,
    callsiteSpans,
    skippedPropertySpans,
    skippedElementSpans,
    taintedDecls: new Map(),
    getRemovedExportsOfFile,
    resolver: new ValueResolver(analysis, readImportedModule),
    optionObjects: findOptionObjects(analysis),
    unsafeGroupCallbacks: new Map(),
    localOwners: findLocalOwners(analysis),
    readImportedModule,
    getUnsafeRuleReason,
    getImportTaint: (localName) => {
      const entry = analysis.importByLocalName.get(localName)
      if (!entry || defineHelperNames.has(localName)) return null
      const {source: from} = entry.importInfo
      if (isForbiddenUiSpecifier(from)) return `uses '${localName}' from '${from}'`
      const reason = getRemovedExports(from).get(entry.specifier.importedName)
      return reason ? `uses '${localName}' from '${from}', which ${reason}` : null
    },
  }
  const {taintedDecls} = context
  const diagnostics: OutlinerDiagnostic[] = []

  // Rules inside a removed declaration would stop running without anyone noticing
  const reportDroppedRules = (node: Node, name: string, taint: Taint) => {
    const count = callsiteSpans.filter((s) => s.start >= node.start && s.end <= node.end).length
    if (count === 0) return
    const {line, column} = computeLineColumn(source, taint.node.start)
    diagnostics.push({
      code: 'VALIDATION_DROPPED',
      severity: 'error',
      file: analysis.filePath,
      line,
      column,
      bindingName: name,
      sourceSnippet: source.slice(
        taint.node.start,
        Math.min(taint.node.end, taint.node.start + 80),
      ),
      message: `'${name}' cannot be part of a server or worker schema because it ${taint.reason}, so ${count} validation callback(s) in it would be lost.`,
      suggestion:
        "Move the Studio-only code into a property such as 'components' or 'readOnly', or out of the schema type.",
    })
  }

  // Compute UI-tainted declarations iteratively (fixed-point propagation),
  // ignoring spans that will be stripped (`UI_ONLY_SCHEMA_PROPS`, `callsiteSpans`, `defineHelperNames`).
  let changed = true
  while (changed) {
    changed = false
    for (const decl of analysis.declarations) {
      if (sharedDeclIds.has(decl.id) || decl.names.every((n) => taintedDecls.has(n))) {
        continue
      }
      const stripped = collectStrippedPropertyAndDefineEdits(decl.innerNode, context)
      const taint = findTaint(decl.innerNode, context, [
        ...stripped.propertyRemovalSpans,
        ...stripped.valueReplacements,
        ...callsiteSpans,
      ])
      if (taint) {
        for (const name of decl.names) taintedDecls.set(name, taint.reason)
        changed = true
        reportDroppedRules(decl.innerNode, decl.names[0], taint)
      }
    }
  }

  // Collect schema UI property removals & defineType/defineField unwraps across the whole program
  const {propertyRemovalSpans, valueReplacements, refusedSites, defineUnwraps} =
    collectStrippedPropertyAndDefineEdits(analysis.program, context)

  const ignoredSpans: Span[] = [...propertyRemovalSpans, ...valueReplacements, ...callsiteSpans]

  // Where such a callback is still part of the projection, only stripped properties used its group
  for (const {prop} of context.unsafeGroupCallbacks.values()) {
    if (isInsideAnySpan(prop.start, prop.end, propertyRemovalSpans)) continue
    propertyRemovalSpans.push({start: prop.start, end: findTrailingCommaEnd(source, prop.end)})
  }
  const strippedSpans = [...ignoredSpans, ...propertyRemovalSpans]

  // Determine reachable top-level declarations and imports from non-tainted exports
  const keptDeclIds = new Set<number>()
  const keptImportNames = new Set<string>()
  const neededSharedNames = new Set<string>()
  const workQueue: ModuleDeclarationInfo[] = []

  const enqueueDecl = (decl: ModuleDeclarationInfo | undefined) => {
    if (!decl) return
    if (sharedDeclIds.has(decl.id)) {
      for (const name of decl.names) {
        if (sharedExportNameByLocal.has(name)) neededSharedNames.add(name)
      }
      return
    }
    if (keptDeclIds.has(decl.id)) return
    if (decl.names.some((n) => taintedDecls.has(n))) return
    keptDeclIds.add(decl.id)
    workQueue.push(decl)
  }

  for (const decl of analysis.declarations) {
    if (decl.isExported && !decl.names.some((n) => taintedDecls.has(n))) {
      enqueueDecl(decl)
    }
  }

  const traceReferences = (node: Node) => {
    for (const ref of collectSubtreeReferences(node, analysis).references) {
      if (isInsideAnySpan(ref.node.start, ref.node.end, strippedSpans)) continue
      if (ref.resolvedBinding?.kind === 'module-decl') {
        if (sharedExportNameByLocal.has(ref.name)) {
          neededSharedNames.add(ref.name)
        }
        enqueueDecl(analysis.declarationByName.get(ref.name))
      } else if (ref.resolvedBinding?.kind === 'import' && !defineHelperNames.has(ref.name)) {
        keptImportNames.add(ref.name)
      }
    }
  }

  // Also trace bare `export default ...` expressions, `export { ... }` statements and setup code
  const keptStatements = new Set<Node>()
  const removedExports = new Map<string, string>()
  const exportStatementEdits = new Map<Node, string>()
  for (const stmt of analysis.program.body) {
    if (stmt.type === 'ExportDefaultDeclaration') {
      const decl = analysis.declarations.find((d) => d.statementNode === stmt)
      if (decl && sharedDeclIds.has(decl.id)) {
        keptStatements.add(stmt)
        exportStatementEdits.set(stmt, `export default ${decl.names[0]};`)
        neededSharedNames.add(decl.names[0])
        continue
      }
      const taint = findTaint(stmt.declaration, context, ignoredSpans)
      if (taint) {
        removedExports.set('default', taint.reason)
        reportDroppedRules(stmt.declaration, 'default', taint)
      } else {
        keptStatements.add(stmt)
        traceReferences(stmt.declaration)
      }
    } else if (stmt.type === 'ExportNamedDeclaration' && !stmt.declaration) {
      if (stmt.exportKind === 'type') continue
      const from = stmt.source?.value
      const runtimeSpecs = stmt.specifiers.filter((spec) => spec.exportKind !== 'type')
      const keptSpecs = runtimeSpecs.filter((spec) => {
        const localName = getExportName(spec.local)
        let reason: string | null | undefined
        if (from === undefined) {
          reason = taintedDecls.get(localName) ?? context.getImportTaint(localName)
        } else if (isForbiddenUiSpecifier(from)) {
          reason = `comes from '${from}'`
        } else {
          reason = getRemovedExports(from).get(localName)
        }
        if (reason) {
          removedExports.set(getExportName(spec.exported), reason)
          return false
        }
        if (from === undefined) {
          if (sharedExportNameByLocal.has(localName)) neededSharedNames.add(localName)
          enqueueDecl(analysis.declarationByName.get(localName))
          if (analysis.importByLocalName.has(localName)) keptImportNames.add(localName)
        }
        return true
      })
      if (keptSpecs.length === 0 && stmt.specifiers.length > 0) continue
      keptStatements.add(stmt)
      if (keptSpecs.length < stmt.specifiers.length) {
        const list = keptSpecs.map((spec) => source.slice(spec.start, spec.end)).join(', ')
        const suffix = from === undefined ? '' : ` from ${JSON.stringify(from)}`
        exportStatementEdits.set(stmt, `export {${list}}${suffix};`)
      }
    } else if (stmt.type === 'ExportAllDeclaration' && stmt.exportKind !== 'type') {
      if (isForbiddenUiSpecifier(stmt.source.value)) {
        if (stmt.exported) {
          removedExports.set(getExportName(stmt.exported), `comes from '${stmt.source.value}'`)
        }
        continue
      }
      keptStatements.add(stmt)
      if (!stmt.exported) {
        for (const [name, reason] of getRemovedExports(stmt.source.value)) {
          if (name !== 'default') removedExports.set(name, reason)
        }
      }
    } else if (isExecutableStatement(stmt) && !findTaint(stmt, context, ignoredSpans)) {
      // Setup such as `dayjs.extend(plugin)`, which the rules may depend on
      keptStatements.add(stmt)
      traceReferences(stmt)
    }
  }

  while (workQueue.length > 0) {
    const decl = workQueue.shift()!
    keptStatements.add(decl.statementNode)
    traceReferences(decl.innerNode)
  }

  // Handle `export const/function/class/enum` statements whose declarations moved to the shared chunk
  const appendedExportsByStmt = new Map<Node, string[]>()
  for (const stmt of analysis.program.body) {
    if (stmt.type !== 'ExportNamedDeclaration' || !stmt.declaration) continue
    const stmtDecls = analysis.declarations.filter((d) => d.statementNode === stmt)
    const movedDecls = stmtDecls.filter((d) => sharedDeclIds.has(d.id))
    if (movedDecls.length === 0) continue

    const movedNames = movedDecls.flatMap((d) => d.names)
    movedNames.forEach((n) => neededSharedNames.add(n))
    const remainingKept = stmtDecls.filter((d) => keptDeclIds.has(d.id))

    if (remainingKept.length === 0) {
      keptStatements.add(stmt)
      exportStatementEdits.set(stmt, `export { ${movedNames.join(', ')} };`)
    } else {
      keptStatements.add(stmt)
      appendedExportsByStmt.set(stmt, movedNames)
    }
  }

  for (const decl of analysis.declarations) {
    if (!decl.isExported) continue
    for (const name of decl.exportNames) {
      if (keptDeclIds.has(decl.id) || sharedDeclIds.has(decl.id)) removedExports.delete(name)
      else removedExports.set(name, taintedDecls.get(decl.names[0]) ?? 'cannot be projected')
    }
  }

  // Apply edits safely with RolldownMagicString:
  // 1. Removed top-level statements (dead UI decls, dead imports, type-only decls, moved shared decls)
  // 2. For kept statements, apply callsite replacements, defineUnwraps, valueReplacements, and UI property removals
  const ms = new RolldownMagicString(source)
  const removedTopLevelSpans: Span[] = []

  for (const stmt of analysis.program.body) {
    if (stmt.type === 'ImportDeclaration') {
      if (stmt.specifiers.length === 0 && !isForbiddenUiSpecifier(stmt.source.value)) {
        continue
      }
      if (stmt.importKind === 'type' || stmt.specifiers.length === 0) {
        ms.remove(stmt.start, stmt.end)
        removedTopLevelSpans.push({start: stmt.start, end: stmt.end})
        continue
      }
      const activeSpecs = stmt.specifiers.filter((spec) => {
        if (spec.type === 'ImportSpecifier' && spec.importKind === 'type') return false
        return keptImportNames.has(spec.local.name)
      })
      if (activeSpecs.length === 0) {
        ms.remove(stmt.start, stmt.end)
        removedTopLevelSpans.push({start: stmt.start, end: stmt.end})
      } else if (activeSpecs.length < stmt.specifiers.length) {
        const named: string[] = []
        let defName: string | null = null
        let nsName: string | null = null
        for (const spec of activeSpecs) {
          if (spec.type === 'ImportDefaultSpecifier') {
            defName = spec.local.name
          } else if (spec.type === 'ImportNamespaceSpecifier') {
            nsName = spec.local.name
          } else if (spec.type === 'ImportSpecifier') {
            const imported =
              spec.imported.type === 'Identifier' ? spec.imported.name : spec.imported.value
            named.push(
              imported === spec.local.name ? spec.local.name : `${imported} as ${spec.local.name}`,
            )
          }
        }
        const parts: string[] = []
        if (defName) parts.push(defName)
        if (nsName) parts.push(`* as ${nsName}`)
        if (named.length > 0) parts.push(`{${named.join(', ')}}`)
        ms.overwrite(
          stmt.start,
          stmt.end,
          `import ${parts.join(', ')} from ${JSON.stringify(stmt.source.value)};`,
        )
      }
      continue
    }

    if (
      stmt.type === 'TSInterfaceDeclaration' ||
      stmt.type === 'TSTypeAliasDeclaration' ||
      stmt.type === 'TSDeclareFunction' ||
      stmt.type === 'TSImportEqualsDeclaration' ||
      (stmt.type === 'ExportNamedDeclaration' && stmt.exportKind === 'type') ||
      (stmt.type === 'ExportAllDeclaration' && stmt.exportKind === 'type')
    ) {
      ms.remove(stmt.start, stmt.end)
      removedTopLevelSpans.push({start: stmt.start, end: stmt.end})
      continue
    }

    if (!keptStatements.has(stmt)) {
      ms.remove(stmt.start, stmt.end)
      removedTopLevelSpans.push({start: stmt.start, end: stmt.end})
      continue
    }

    const exportEdit = exportStatementEdits.get(stmt)
    if (exportEdit !== undefined) {
      ms.overwrite(stmt.start, stmt.end, exportEdit)
      removedTopLevelSpans.push({start: stmt.start, end: stmt.end})
      continue
    }

    // Handle partial VariableDeclaration where only a subset of declarators is kept
    const innerVarDecl =
      stmt.type === 'VariableDeclaration'
        ? stmt
        : stmt.type === 'ExportNamedDeclaration' && stmt.declaration?.type === 'VariableDeclaration'
          ? stmt.declaration
          : null
    if (innerVarDecl && innerVarDecl.declarations.length > 1) {
      const keptDeclarators = innerVarDecl.declarations.filter((declarator) => {
        const declInfo = analysis.declarations.find((d) => d.innerNode === declarator)
        return !declInfo || keptDeclIds.has(declInfo.id)
      })
      if (keptDeclarators.length > 0 && keptDeclarators.length < innerVarDecl.declarations.length) {
        const firstAll = innerVarDecl.declarations[0]
        const lastAll = innerVarDecl.declarations[innerVarDecl.declarations.length - 1]
        const firstKept = keptDeclarators[0]
        const lastKept = keptDeclarators[keptDeclarators.length - 1]
        if (firstKept.start > firstAll.start) {
          ms.remove(firstAll.start, firstKept.start)
          removedTopLevelSpans.push({start: firstAll.start, end: firstKept.start})
        }
        for (let idx = 0; idx < keptDeclarators.length - 1; idx++) {
          const curr = keptDeclarators[idx]
          const next = keptDeclarators[idx + 1]
          const currAllIdx = innerVarDecl.declarations.indexOf(curr)
          const nextAllIdx = innerVarDecl.declarations.indexOf(next)
          if (nextAllIdx <= currAllIdx + 1) continue
          const prevDecl = innerVarDecl.declarations[nextAllIdx - 1]
          const commaEnd = findTrailingCommaEnd(source, prevDecl.end)
          const commaBeforeNext = commaEnd > prevDecl.end ? commaEnd - 1 : -1
          if (commaBeforeNext > curr.end) {
            ms.remove(curr.end, commaBeforeNext)
            removedTopLevelSpans.push({start: curr.end, end: commaBeforeNext})
          }
        }
        if (lastAll.end > lastKept.end) {
          ms.remove(lastKept.end, lastAll.end)
          removedTopLevelSpans.push({start: lastKept.end, end: lastAll.end})
        }
      }
    }

    const extraExports = appendedExportsByStmt.get(stmt)
    if (extraExports && extraExports.length > 0) {
      ms.appendRight(stmt.end, `\nexport { ${extraExports.join(', ')} };`)
    }
  }

  // Report refused `hidden` callbacks and rules on kept or exported schema types instead of
  // silently stripping them (which would let the validation bundle disagree with Studio).
  for (const site of refusedSites) {
    const insideRemoved = isInsideAnySpan(site.propStart, site.propEnd, removedTopLevelSpans)
    const enclosingExported = analysis.declarations.some(
      (d) => d.isExported && site.propStart >= d.innerNode.start && site.propEnd <= d.innerNode.end,
    )
    if (insideRemoved && !enclosingExported) continue

    const {line, column} = computeLineColumn(source, site.node.start)
    const location = {
      file: analysis.filePath,
      line,
      column,
      bindingName: site.fieldPath,
      sourceSnippet: source.slice(site.node.start, Math.min(site.node.end, site.node.start + 80)),
    }
    switch (site.kind) {
      case 'hidden':
        diagnostics.push({
          ...location,
          code: 'IMPURE_HIDDEN_CALLBACK',
          severity: 'error',
          message: `Hidden callback '${site.fieldPath}' cannot run in the validation bundle because it ${site.reason}. Stripping it would let validation disagree with Studio.`,
          suggestion:
            "Keep 'hidden' free of browser globals, JSX, Studio/UI imports, and 'currentUser' (base it only on document, parent, value, and path).",
        })
        break
      case 'rule':
        diagnostics.push({
          ...location,
          code: 'CONTEXT_CURRENT_USER_ACCESS',
          severity: 'error',
          message: `Validation callback '${site.fieldPath}' ${site.reason}. Server validation does not provide 'currentUser', so this rule will not be evaluated on the server.`,
          suggestion: "Remove the dependency on 'currentUser' from the rule.",
        })
        break
      case 'unsafe-rule':
        diagnostics.push({
          ...location,
          code: 'IMPURE_CLOSURE_CAPTURE',
          severity: 'error',
          message: `Validation callback '${site.fieldPath}' ${site.reason}.`,
          suggestion:
            'Base the rule only on its value, the validation context and constants that both builds share.',
        })
        break
      default: {
        const unknownKind: never = site.kind
        throw new Error(`Unknown refused site: ${String(unknownKind)}`)
      }
    }
  }

  // Report mutations of shared/imported constants in code that does not run in the validation bundle
  diagnostics.push(
    ...findMutationsOutsideValidationBundle({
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
    }),
  )

  for (const unwrap of defineUnwraps) {
    if (isInsideAnySpan(unwrap.callStart, unwrap.callEnd, removedTopLevelSpans)) continue
    if (isInsideAnySpan(unwrap.callStart, unwrap.callEnd, propertyRemovalSpans)) continue
    ms.overwrite(unwrap.callStart, unwrap.argStart, '(')
    ms.overwrite(unwrap.argEnd, unwrap.callEnd, ')')
  }

  for (const propSpan of propertyRemovalSpans) {
    if (isInsideAnySpan(propSpan.start, propSpan.end, removedTopLevelSpans)) continue
    ms.remove(propSpan.start, propSpan.end)
  }

  for (const rep of valueReplacements) {
    if (isInsideAnySpan(rep.start, rep.end, removedTopLevelSpans)) continue
    if (isInsideAnySpan(rep.start, rep.end, propertyRemovalSpans)) continue
    ms.overwrite(rep.start, rep.end, rep.code)
  }

  for (const rep of replacements) {
    if (isInsideAnySpan(rep.site.replaceStart, rep.site.replaceEnd, removedTopLevelSpans)) {
      continue
    }
    if (isInsideAnySpan(rep.site.replaceStart, rep.site.replaceEnd, propertyRemovalSpans)) {
      continue
    }
    ms.overwrite(rep.site.replaceStart, rep.site.replaceEnd, rep.replacementCode)
  }

  // Only import outlined symbols and shared declarations that are actually kept in the projected schema module
  const keptChunkExports = replacements
    .filter(
      (rep) =>
        !isInsideAnySpan(rep.site.replaceStart, rep.site.replaceEnd, removedTopLevelSpans) &&
        !isInsideAnySpan(rep.site.replaceStart, rep.site.replaceEnd, propertyRemovalSpans),
    )
    .map((rep) => rep.site.exportName)

  const sharedImportSpecs: string[] = []
  for (const localName of neededSharedNames) {
    const exportedName = sharedExportNameByLocal.get(localName)
    if (exportedName) {
      sharedImportSpecs.push(`${exportedName} as ${localName}`)
    }
  }

  const allChunkImports = [...keptChunkExports, ...sharedImportSpecs]
  if (allChunkImports.length > 0) {
    const chunkImport = `import { ${allChunkImports.join(', ')} } from ${JSON.stringify(chunkImportSpecifier)};`
    const insertAt = findChunkImportOffset(analysis)
    if (insertAt === 0) ms.prepend(`${chunkImport}\n`)
    else ms.appendLeft(insertAt, `\n${chunkImport}`)
  }

  const intermediate = ms.toString()
  // Strip any remaining TypeScript annotations so Rolldown loads clean headless JS
  const reparsed = parseSync(filePath, intermediate, {lang: inferOxcLang(filePath)})
  const code = stripTypesFromSlice(reparsed.program, intermediate, 0, intermediate.length)
  return {code: `${code.trim()}\n`, removedExports, diagnostics}
}
