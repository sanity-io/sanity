import {type Node, parseSync, visitorKeys} from 'oxc-parser'
import {RolldownMagicString} from 'rolldown'

import {
  FORBIDDEN_DOM_GLOBALS,
  IMPURE_STUDIO_OR_HOOK_NAMES,
  isForbiddenUiSpecifier,
  REACT_HOOK_NAME_RE,
} from './globals'
import {
  collectSubtreeReferences,
  inferOxcLang,
  isAstNode,
  type ModuleDeclarationInfo,
  type ModuleScopeAnalysis,
} from './scope'
import {type Span, stripTypesFromSlice} from './stripTypes'
import {type OutlinedSite} from './types'

const UI_ONLY_SCHEMA_PROPS = new Set<string>([
  '__experimental_search',
  'components',
  'deprecated',
  'description',
  'fieldset',
  'fieldsets',
  'groups',
  'icon',
  'initialValue',
  'orderings',
  'preview',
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

function nodeContainsUiOrDom(
  node: Node,
  analysis: ModuleScopeAnalysis,
  uiTaintedDeclNames: Set<string>,
): boolean {
  const sub = collectSubtreeReferences(node, analysis)
  if (sub.jsxNodes.length > 0) {
    return true
  }
  for (const ma of sub.memberAccesses) {
    if (ma.objectName === 'globalThis' && FORBIDDEN_DOM_GLOBALS.has(ma.propertyName)) {
      return true
    }
  }
  for (const ref of sub.references) {
    if (!ref.resolvedBinding) {
      if (FORBIDDEN_DOM_GLOBALS.has(ref.name) || IMPURE_STUDIO_OR_HOOK_NAMES.has(ref.name)) {
        return true
      }
      continue
    }
    if (ref.resolvedBinding.kind === 'import') {
      const entry = analysis.importByLocalName.get(ref.name)
      if (entry && isForbiddenUiSpecifier(entry.importInfo.source)) {
        return true
      }
      if (
        ref.name === 'currentUser' ||
        IMPURE_STUDIO_OR_HOOK_NAMES.has(ref.name) ||
        REACT_HOOK_NAME_RE.test(ref.name)
      ) {
        return true
      }
    } else if (ref.resolvedBinding.kind === 'module-decl') {
      if (uiTaintedDeclNames.has(ref.name)) {
        return true
      }
    }
  }
  return false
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
  analysis: ModuleScopeAnalysis,
  defineHelperNames: Set<string>,
  callsiteSpans: Span[],
  uiTaintedDeclNames: Set<string>,
): {
  propertyRemovalSpans: Span[]
  defineUnwraps: Array<{
    callStart: number
    argStart: number
    argEnd: number
    callEnd: number
  }>
} {
  const propertyRemovalSpans: Span[] = []
  const defineUnwraps: Array<{
    callStart: number
    argStart: number
    argEnd: number
    callEnd: number
  }> = []

  function visit(node: Node, insideRemovedProp: boolean): void {
    if (insideRemovedProp) return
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
    }

    if (node.type === 'ObjectExpression') {
      for (const prop of node.properties) {
        if (prop.type !== 'Property') {
          visit(prop, false)
          continue
        }
        const keyName = getPropertyKeyName(prop)

        if (keyName === 'validation' || isExactCallsiteProperty(prop, callsiteSpans)) {
          // Outlined validation/isUnique callsite is replaced directly; skip stripping it.
          continue
        }

        if (keyName && UI_ONLY_SCHEMA_PROPS.has(keyName)) {
          const removeEnd = findTrailingCommaEnd(analysis.source, prop.end)
          propertyRemovalSpans.push({start: prop.start, end: removeEnd})
          continue
        }

        if (keyName === 'title' && !isPureStringLikeExpression(prop.value)) {
          if (nodeContainsUiOrDom(prop.value, analysis, uiTaintedDeclNames)) {
            const removeEnd = findTrailingCommaEnd(analysis.source, prop.end)
            propertyRemovalSpans.push({start: prop.start, end: removeEnd})
            continue
          }
        }

        if (keyName === 'hidden' && nodeContainsUiOrDom(prop.value, analysis, uiTaintedDeclNames)) {
          const removeEnd = findTrailingCommaEnd(analysis.source, prop.end)
          propertyRemovalSpans.push({start: prop.start, end: removeEnd})
          continue
        }

        if (keyName === 'options' && prop.value.type === 'ObjectExpression') {
          for (const optProp of prop.value.properties) {
            if (optProp.type !== 'Property') continue
            const optKey = getPropertyKeyName(optProp)
            if (optKey === 'isUnique' || isExactCallsiteProperty(optProp, callsiteSpans)) continue
            if (nodeContainsUiOrDom(optProp.value, analysis, uiTaintedDeclNames)) {
              const removeEnd = findTrailingCommaEnd(analysis.source, optProp.end)
              propertyRemovalSpans.push({start: optProp.start, end: removeEnd})
            }
          }
          continue
        }

        visit(prop.value, false)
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
          if (isAstNode(item)) visit(item, false)
        }
      } else if (isAstNode(child)) {
        visit(child, false)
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
}): string {
  const {filePath, chunkImportSpecifier, analysis, replacements} = options
  const source = analysis.source

  const callsiteSpans: Span[] = replacements.map((r) => ({
    start: r.site.replaceStart,
    end: r.site.replaceEnd,
  }))

  const defineHelperNames = collectDefineHelperBindings(analysis)

  // Compute UI-tainted declarations iteratively (fixed-point propagation),
  // ignoring spans that will be stripped (`UI_ONLY_SCHEMA_PROPS`, `callsiteSpans`, `defineHelperNames`).
  const uiTaintedDeclNames = new Set<string>()
  let changed = true
  while (changed) {
    changed = false
    for (const decl of analysis.declarations) {
      if (decl.names.every((n) => uiTaintedDeclNames.has(n))) {
        continue
      }
      const {propertyRemovalSpans} = collectStrippedPropertyAndDefineEdits(
        decl.innerNode,
        analysis,
        defineHelperNames,
        callsiteSpans,
        uiTaintedDeclNames,
      )
      const ignoredSpans = [...propertyRemovalSpans, ...callsiteSpans]
      const sub = collectSubtreeReferences(decl.innerNode, analysis, analysis.moduleScope)

      let tainted = sub.jsxNodes.some((jsx) => !isInsideAnySpan(jsx.start, jsx.end, ignoredSpans))

      if (!tainted) {
        for (const ma of sub.memberAccesses) {
          if (isInsideAnySpan(ma.node.start, ma.node.end, ignoredSpans)) continue
          if (ma.objectName === 'globalThis' && FORBIDDEN_DOM_GLOBALS.has(ma.propertyName)) {
            tainted = true
            break
          }
        }
      }

      if (!tainted) {
        for (const ref of sub.references) {
          if (isInsideAnySpan(ref.node.start, ref.node.end, ignoredSpans)) continue
          if (!ref.resolvedBinding) {
            if (FORBIDDEN_DOM_GLOBALS.has(ref.name) || IMPURE_STUDIO_OR_HOOK_NAMES.has(ref.name)) {
              tainted = true
              break
            }
            continue
          }
          if (ref.resolvedBinding.kind === 'import') {
            if (defineHelperNames.has(ref.name)) continue
            const entry = analysis.importByLocalName.get(ref.name)
            if (entry && isForbiddenUiSpecifier(entry.importInfo.source)) {
              tainted = true
              break
            }
            if (
              ref.name === 'currentUser' ||
              IMPURE_STUDIO_OR_HOOK_NAMES.has(ref.name) ||
              REACT_HOOK_NAME_RE.test(ref.name)
            ) {
              tainted = true
              break
            }
          } else if (ref.resolvedBinding.kind === 'module-decl') {
            if (uiTaintedDeclNames.has(ref.name)) {
              tainted = true
              break
            }
          }
        }
      }

      if (tainted) {
        for (const name of decl.names) {
          if (!uiTaintedDeclNames.has(name)) {
            uiTaintedDeclNames.add(name)
            changed = true
          }
        }
      }
    }
  }

  // Collect schema UI property removals & defineType/defineField unwraps across the whole program
  const {propertyRemovalSpans, defineUnwraps} = collectStrippedPropertyAndDefineEdits(
    analysis.program,
    analysis,
    defineHelperNames,
    callsiteSpans,
    uiTaintedDeclNames,
  )

  const ignoredSpans: Span[] = [...propertyRemovalSpans, ...callsiteSpans]

  // Determine reachable top-level declarations and imports from non-tainted exports
  const keptDeclIds = new Set<number>()
  const keptImportNames = new Set<string>()
  const workQueue: ModuleDeclarationInfo[] = []

  const enqueueDecl = (decl: ModuleDeclarationInfo | undefined) => {
    if (!decl || keptDeclIds.has(decl.id)) return
    if (decl.names.some((n) => uiTaintedDeclNames.has(n))) return
    keptDeclIds.add(decl.id)
    workQueue.push(decl)
  }

  for (const decl of analysis.declarations) {
    if (decl.isExported && !decl.names.some((n) => uiTaintedDeclNames.has(n))) {
      enqueueDecl(decl)
    }
  }

  // Also trace bare `export default ...` expressions and `export { ... }` statements
  const keptStatements = new Set<Node>()
  for (const stmt of analysis.program.body) {
    if (stmt.type === 'ExportDefaultDeclaration') {
      const sub = collectSubtreeReferences(stmt.declaration, analysis, analysis.moduleScope)
      const isTainted = sub.jsxNodes.some(
        (jsx) => !isInsideAnySpan(jsx.start, jsx.end, ignoredSpans),
      )
      if (!isTainted) {
        keptStatements.add(stmt)
        for (const ref of sub.references) {
          if (isInsideAnySpan(ref.node.start, ref.node.end, ignoredSpans)) continue
          if (ref.resolvedBinding?.kind === 'module-decl') {
            enqueueDecl(analysis.declarationByName.get(ref.name))
          } else if (ref.resolvedBinding?.kind === 'import' && !defineHelperNames.has(ref.name)) {
            keptImportNames.add(ref.name)
          }
        }
      }
    } else if (stmt.type === 'ExportNamedDeclaration' && !stmt.declaration) {
      if (stmt.exportKind === 'type') continue
      keptStatements.add(stmt)
      if (!stmt.source) {
        for (const spec of stmt.specifiers) {
          if (spec.exportKind === 'type') continue
          if (spec.local.type === 'Identifier') {
            if (!uiTaintedDeclNames.has(spec.local.name)) {
              const decl = analysis.declarationByName.get(spec.local.name)
              if (decl) enqueueDecl(decl)
              const imp = analysis.importByLocalName.get(spec.local.name)
              if (imp && !isForbiddenUiSpecifier(imp.importInfo.source)) {
                keptImportNames.add(spec.local.name)
              }
            }
          }
        }
      }
    } else if (stmt.type === 'ExportAllDeclaration') {
      if (stmt.exportKind !== 'type' && !isForbiddenUiSpecifier(stmt.source.value)) {
        keptStatements.add(stmt)
      }
    }
  }

  while (workQueue.length > 0) {
    const decl = workQueue.shift()!
    keptStatements.add(decl.statementNode)
    const sub = collectSubtreeReferences(decl.innerNode, analysis, analysis.moduleScope)
    for (const ref of sub.references) {
      if (isInsideAnySpan(ref.node.start, ref.node.end, ignoredSpans)) continue
      if (ref.resolvedBinding?.kind === 'module-decl') {
        enqueueDecl(analysis.declarationByName.get(ref.name))
      } else if (ref.resolvedBinding?.kind === 'import') {
        if (!defineHelperNames.has(ref.name)) {
          keptImportNames.add(ref.name)
        }
      }
    }
  }

  // Apply edits safely with RolldownMagicString:
  // 1. Removed top-level statements (dead UI decls, dead imports, type-only decls)
  // 2. For kept statements, apply callsite replacements, defineUnwraps, and UI property removals
  const ms = new RolldownMagicString(source)
  const removedTopLevelSpans: Span[] = []

  for (const stmt of analysis.program.body) {
    if (stmt.type === 'ImportDeclaration') {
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

    if (stmt.type === 'ExportNamedDeclaration' && !stmt.declaration && !stmt.source) {
      const keptSpecs = stmt.specifiers.filter((spec) => {
        if (spec.exportKind === 'type') return false
        return spec.local.type === 'Identifier' && !uiTaintedDeclNames.has(spec.local.name)
      })
      if (keptSpecs.length === 0) {
        ms.remove(stmt.start, stmt.end)
        removedTopLevelSpans.push({start: stmt.start, end: stmt.end})
      } else if (keptSpecs.length < stmt.specifiers.length) {
        const list = keptSpecs.map((s) => source.slice(s.start, s.end)).join(', ')
        ms.overwrite(stmt.start, stmt.end, `export {${list}};`)
      }
      continue
    }

    if (!keptStatements.has(stmt)) {
      ms.remove(stmt.start, stmt.end)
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
  return stripTypesFromSlice(reparsed.program, intermediate, 0, intermediate.length).trim() + '\n'
}
