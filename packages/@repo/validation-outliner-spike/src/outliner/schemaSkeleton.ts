import {type Node, parseSync, visitorKeys} from 'oxc-parser'
import {RolldownMagicString} from 'rolldown'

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
import {
  collectSubtreeReferences,
  getExportName,
  inferOxcLang,
  isAstNode,
  type ModuleDeclarationInfo,
  type ModuleScopeAnalysis,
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

function getPropertyKeyName(prop: Node): string | null {
  if (prop.type !== 'Property' || prop.computed) {
    return null
  }
  if (prop.key.type === 'Identifier') {
    return prop.key.name
  }
  if (prop.key.type === 'Literal' && typeof prop.key.value === 'string') {
    return prop.key.value
  }
  return null
}

function findPrecedingCommaStart(source: string, beforeOffset: number): number {
  let i = beforeOffset - 1
  while (i >= 0) {
    const ch = source.charCodeAt(i)
    if (ch === 32 || ch === 9 || ch === 10 || ch === 13) {
      i--
      continue
    }
    if (ch === 44 /* ',' */) {
      return i
    }
    return beforeOffset
  }
  return beforeOffset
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
  /** Declarations that cannot run on a server, each with the reason. */
  taintedDecls: Map<string, string>
  /** Why an import cannot run on a server, or `null` when it can. */
  getImportTaint: (localName: string) => string | null
}

interface Taint {
  node: Node
  reason: string
}

/** Finds the first thing in `root` that cannot run on a server, leaving out `ignoredSpans`. */
function findTaint(
  root: Node,
  context: ProjectionContext,
  ignoredSpans: Span[] = [],
): Taint | null {
  const {analysis, defineHelperNames, getImportTaint, taintedDecls} = context
  const sub = collectSubtreeReferences(root, analysis)
  const isIgnored = (node: Node) => isInsideAnySpan(node.start, node.end, ignoredSpans)

  const jsx = sub.jsxNodes.find((node) => !isIgnored(node))
  if (jsx) return {node: jsx, reason: 'contains JSX'}

  for (const access of sub.memberAccesses) {
    const forbidden = getForbiddenGlobalThisAccess(access)
    if (forbidden && !isIgnored(access.node)) {
      return {node: access.node, reason: `reads browser global '${forbidden}'`}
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
    }
  }
  return null
}

// Data such as `{description: 'Too long'}` uses the same keys as a schema type, so Studio-only
// properties are only removed unseen from objects that are clearly part of a schema definition.
function looksLikeSchemaType(node: Node): boolean {
  if (node.type !== 'ObjectExpression') return false
  const keys = new Set(node.properties.map((prop) => getPropertyKeyName(prop)))
  return keys.has('type') && ['name', 'components', 'fields', 'of'].some((key) => keys.has(key))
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
  defineUnwraps: Array<{
    callStart: number
    argStart: number
    argEnd: number
    callEnd: number
  }>
} {
  const {analysis, callsiteSpans, defineHelperNames} = context
  const propertyRemovalSpans: Span[] = []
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

  // Removes as little as possible: an icon in `options.list` must not take the list with it, because
  // the list is also a rule. What a rule needs is left in place, so that the type is reported.
  function removeTaintedParts(prop: Node, isValidated: boolean): void {
    if (prop.type !== 'Property' || !findTaint(prop.value, context)) return
    const value = unwrapExpression(prop.value)
    const items = value.type === 'ArrayExpression' ? value.elements : [value]
    const objects = items.flatMap((item) => (item?.type === 'ObjectExpression' ? [item] : []))
    if (objects.length === items.length) {
      for (const nested of objects.flatMap((object) => object.properties)) {
        removeTaintedParts(nested, isValidated && getPropertyKeyName(nested) === 'value')
      }
    } else if (!isValidated) {
      removeProperty(prop)
    }
  }

  function visit(node: Node, insideSchemaType: boolean): void {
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
      for (const argument of node.arguments) visit(argument, true)
      return
    }

    if (node.type === 'ObjectExpression') {
      const isSchemaType = insideSchemaType || looksLikeSchemaType(node)
      for (const prop of node.properties) {
        if (prop.type !== 'Property') {
          visit(prop, isSchemaType)
          continue
        }
        const keyName = getPropertyKeyName(prop)

        if (keyName === 'validation' || isExactCallsiteProperty(prop, callsiteSpans)) {
          // Outlined validation/isUnique callsite is replaced directly; skip stripping it.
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

        if (
          (keyName === 'hidden' ||
            (keyName === 'title' && !isPureStringLikeExpression(prop.value))) &&
          findTaint(prop.value, context)
        ) {
          removeProperty(prop)
          continue
        }

        if (keyName === 'options' && prop.value.type === 'ObjectExpression') {
          for (const optProp of prop.value.properties) {
            if (optProp.type !== 'Property' || isExactCallsiteProperty(optProp, callsiteSpans)) {
              continue
            }
            const optKey = getPropertyKeyName(optProp)
            if (optKey === 'isUnique') continue
            removeTaintedParts(optProp, optKey !== null && VALIDATED_OPTIONS.has(optKey))
          }
          continue
        }

        visit(prop.value, isSchemaType)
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
          if (isAstNode(item)) visit(item, insideSchemaType)
        }
      } else if (isAstNode(child)) {
        visit(child, insideSchemaType)
      }
    }
  }

  visit(root, false)
  return {propertyRemovalSpans, defineUnwraps}
}

export function buildValidationOnlySchemaCode(options: {
  filePath: string
  chunkImportSpecifier: string
  analysis: ModuleScopeAnalysis
  replacements: CallsiteReplacement[]
  /** The exports that the projection of a relative import no longer has. */
  getRemovedExports: (specifier: string) => RemovedExports
}): {
  code: string
  removedExports: RemovedExports
  diagnostics: OutlinerDiagnostic[]
} {
  const {filePath, chunkImportSpecifier, analysis, getRemovedExports, replacements} = options
  const source = analysis.source

  const callsiteSpans: Span[] = replacements.map((r) => ({
    start: r.site.replaceStart,
    end: r.site.replaceEnd,
  }))

  const defineHelperNames = collectDefineHelperBindings(analysis)

  const context: ProjectionContext = {
    analysis,
    defineHelperNames,
    callsiteSpans,
    taintedDecls: new Map(),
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
        "Move the Studio-only code into a property such as 'components', 'hidden' or 'readOnly', or out of the schema type.",
    })
  }

  // Compute UI-tainted declarations iteratively (fixed-point propagation),
  // ignoring spans that will be stripped (`UI_ONLY_SCHEMA_PROPS`, `callsiteSpans`, `defineHelperNames`).
  let changed = true
  while (changed) {
    changed = false
    for (const decl of analysis.declarations) {
      if (decl.names.every((n) => taintedDecls.has(n))) {
        continue
      }
      const stripped = collectStrippedPropertyAndDefineEdits(decl.innerNode, context)
      const taint = findTaint(decl.innerNode, context, [
        ...stripped.propertyRemovalSpans,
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
  const {propertyRemovalSpans, defineUnwraps} = collectStrippedPropertyAndDefineEdits(
    analysis.program,
    context,
  )

  const ignoredSpans: Span[] = [...propertyRemovalSpans, ...callsiteSpans]

  // Determine reachable top-level declarations and imports from non-tainted exports
  const keptDeclIds = new Set<number>()
  const keptImportNames = new Set<string>()
  const workQueue: ModuleDeclarationInfo[] = []

  const enqueueDecl = (decl: ModuleDeclarationInfo | undefined) => {
    if (!decl || keptDeclIds.has(decl.id)) return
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
      if (isInsideAnySpan(ref.node.start, ref.node.end, ignoredSpans)) continue
      if (ref.resolvedBinding?.kind === 'module-decl') {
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

  for (const decl of analysis.declarations) {
    if (!decl.isExported) continue
    for (const name of decl.exportNames) {
      if (keptDeclIds.has(decl.id)) removedExports.delete(name)
      else removedExports.set(name, taintedDecls.get(decl.names[0]) ?? 'cannot be projected')
    }
  }

  // Apply edits safely with RolldownMagicString:
  // 1. Removed top-level statements (dead UI decls, dead imports, type-only decls)
  // 2. For kept statements, apply callsite replacements, defineUnwraps, and UI property removals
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
          const commaBeforeNext = findPrecedingCommaStart(source, next.start)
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
  }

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

  for (const rep of replacements) {
    if (isInsideAnySpan(rep.site.replaceStart, rep.site.replaceEnd, removedTopLevelSpans)) {
      continue
    }
    if (isInsideAnySpan(rep.site.replaceStart, rep.site.replaceEnd, propertyRemovalSpans)) {
      continue
    }
    ms.overwrite(rep.site.replaceStart, rep.site.replaceEnd, rep.replacementCode)
  }

  // Only import outlined symbols that are actually kept in the projected schema module
  const keptChunkExports = replacements
    .filter(
      (rep) =>
        !isInsideAnySpan(rep.site.replaceStart, rep.site.replaceEnd, removedTopLevelSpans) &&
        !isInsideAnySpan(rep.site.replaceStart, rep.site.replaceEnd, propertyRemovalSpans),
    )
    .map((rep) => rep.site.exportName)

  if (keptChunkExports.length > 0) {
    ms.prepend(
      `import { ${keptChunkExports.join(', ')} } from ${JSON.stringify(chunkImportSpecifier)};\n`,
    )
  }

  const intermediate = ms.toString()
  // Strip any remaining TypeScript annotations so Rolldown loads clean headless JS
  const reparsed = parseSync(filePath, intermediate, {lang: inferOxcLang(filePath)})
  const code = stripTypesFromSlice(reparsed.program, intermediate, 0, intermediate.length)
  return {code: `${code.trim()}\n`, removedExports, diagnostics}
}
