import path from 'node:path'

import {type Node} from 'oxc-parser'
import {RolldownMagicString} from 'rolldown'

import {
  analyzeSiteClosure,
  findUnsafeRuleReason,
  readSourceModule,
  type SiteAnalysisResult,
} from './analyzeClosure'
import {detectValidationSites} from './detectSites'
import {keepUnshareableStateInPlace} from './moduleState'
import {buildValidationOnlySchemaCode, type CallsiteReplacement} from './schemaSkeleton'
import {
  analyzeModuleScope,
  findChunkImportOffset,
  collectSubtreeReferences,
  type ModuleDeclarationInfo,
  type ModuleScopeAnalysis,
} from './scope'
import {type Span, stripTypesFromSlice} from './stripTypes'
import {
  type OutlinedSite,
  type OutlinerDiagnostic,
  type OutlineModuleOptions,
  type OutlineModuleResult,
  type RemovedExports,
} from './types'

export const VALIDATION_CHUNK_SUFFIX = '?sanity-validation-chunk'

function buildImportSpecifierForChunk(filePath: string): string {
  const clean = filePath.split('?')[0]
  const baseName = path.basename(clean)
  return `./${baseName}${VALIDATION_CHUNK_SUFFIX}`
}

function findCommaAfter(source: string, afterOffset: number): number {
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
        if (closeIdx === -1) return -1
        i = closeIdx + 2
        continue
      }
    }
    if (ch === 44 /* ',' */) {
      return i
    }
    return -1
  }
  return -1
}

function isInsideAnySpan(start: number, end: number, spans: Span[]): boolean {
  return spans.some((span) => start >= span.start && end <= span.end)
}

function buildReconstructedImports(
  analysis: ModuleScopeAnalysis,
  requiredImportNames: Set<string>,
): {codeLines: string[]; slicedImports: Array<{source: string; names: string[]}>} {
  const codeLines: string[] = []
  const slicedImports: Array<{source: string; names: string[]}> = []

  for (const imp of analysis.imports) {
    if (imp.isTypeOnly || imp.isSideEffectOnly) continue
    const neededSpecs = imp.specifiers.filter(
      (s) => !s.isTypeOnly && requiredImportNames.has(s.localName),
    )
    if (neededSpecs.length === 0) continue

    let defaultLocal: string | null = null
    let namespaceLocal: string | null = null
    const namedParts: string[] = []
    const localNames: string[] = []

    for (const spec of neededSpecs) {
      localNames.push(spec.localName)
      if (spec.kind === 'default') {
        defaultLocal = spec.localName
      } else if (spec.kind === 'namespace') {
        namespaceLocal = spec.localName
      } else {
        namedParts.push(
          spec.importedName === spec.localName
            ? spec.localName
            : `${spec.importedName} as ${spec.localName}`,
        )
      }
    }

    const clauses: string[] = []
    if (defaultLocal) clauses.push(defaultLocal)
    if (namespaceLocal) clauses.push(`* as ${namespaceLocal}`)
    if (namedParts.length > 0) clauses.push(`{ ${namedParts.join(', ')} }`)

    codeLines.push(`import ${clauses.join(', ')} from ${JSON.stringify(imp.source)};`)
    slicedImports.push({source: imp.source, names: localNames})
  }

  return {codeLines, slicedImports}
}

function buildSlicedDeclarations(
  analysis: ModuleScopeAnalysis,
  requiredDeclarationIds: Set<number>,
): {
  codeLines: string[]
  slicedDeclarationNames: string[]
  sharedExportNameByLocal: Map<string, string>
} {
  const codeLines: string[] = []
  const slicedDeclarationNames: string[] = []
  const sharedExportNameByLocal = new Map<string, string>()
  let sharedCounter = 0

  const orderedDecls: ModuleDeclarationInfo[] = analysis.declarations.filter((d) =>
    requiredDeclarationIds.has(d.id),
  )

  for (const decl of orderedDecls) {
    const rawStripped = stripTypesFromSlice(
      analysis.program,
      analysis.source,
      decl.sliceStart,
      decl.sliceEnd,
    ).trim()
    slicedDeclarationNames.push(...decl.names)
    for (const name of decl.names) {
      sharedExportNameByLocal.set(name, `__sanity_shared_${sharedCounter++}`)
    }
    if (decl.kind === 'variable') {
      const varKind = decl.variableKind ?? 'const'
      const withSemi = rawStripped.endsWith(';') ? rawStripped : `${rawStripped};`
      codeLines.push(`${varKind} ${withSemi}`)
    } else {
      codeLines.push(rawStripped)
    }
  }

  return {codeLines, slicedDeclarationNames, sharedExportNameByLocal}
}

function buildCallbackExpressionCode(
  analysis: ModuleScopeAnalysis,
  result: SiteAnalysisResult,
): string {
  const {site, liftedParams} = result
  const fnNode = site.callbackNode

  let fnBodyCode: string
  if (fnNode.type === 'Identifier') {
    fnBodyCode = fnNode.name
  } else if (site.isMethodShorthand && fnNode.type === 'FunctionExpression') {
    const stripped = stripTypesFromSlice(
      analysis.program,
      analysis.source,
      fnNode.start,
      fnNode.end,
    ).trim()
    const asyncPrefix = fnNode.async ? 'async ' : ''
    const genPrefix = fnNode.generator ? '*' : ''
    fnBodyCode = `${asyncPrefix}function${genPrefix}${stripped}`
  } else {
    fnBodyCode = stripTypesFromSlice(
      analysis.program,
      analysis.source,
      fnNode.start,
      fnNode.end,
    ).trim()
  }

  if (liftedParams.length > 0) {
    return `(${liftedParams.join(', ')}) => ${fnBodyCode}`
  }
  return fnBodyCode
}

/**
 * Rewrites `studioCode` so declarations moved into `?sanity-validation-chunk` are imported from
 * there instead of being duplicated in the schema file.
 */
function rewriteStudioCodeWithSharedDeclarations(params: {
  source: string
  analysis: ModuleScopeAnalysis
  chunkImportSpecifier: string
  outlinedSites: OutlinedSite[]
  replacements: CallsiteReplacement[]
  sharedDeclIds: Set<number>
  sharedExportNameByLocal: Map<string, string>
}): {studioCode: string; studioNeededSharedNames: Set<string>} {
  const {
    source,
    analysis,
    chunkImportSpecifier,
    outlinedSites,
    replacements,
    sharedDeclIds,
    sharedExportNameByLocal,
  } = params

  const ms = new RolldownMagicString(source)
  const removedSpans: Span[] = []
  const studioNeededSharedNames = new Set<string>()

  // 1. Remove declarations that moved to the shared chunk, preserving any exports on them
  for (const stmt of analysis.program.body) {
    const stmtDecls = analysis.declarations.filter((d) => d.statementNode === stmt)
    const movedDecls = stmtDecls.filter((d) => sharedDeclIds.has(d.id))
    if (movedDecls.length === 0) continue

    if (stmt.type === 'ExportDefaultDeclaration') {
      const moved = movedDecls[0]
      const name = moved.names[0]
      ms.overwrite(stmt.start, stmt.end, `export default ${name};`)
      removedSpans.push({start: stmt.start, end: stmt.end})
      studioNeededSharedNames.add(name)
      continue
    }

    const innerVarDecl: Extract<Node, {type: 'VariableDeclaration'}> | null =
      stmt.type === 'VariableDeclaration'
        ? stmt
        : stmt.type === 'ExportNamedDeclaration' && stmt.declaration?.type === 'VariableDeclaration'
          ? stmt.declaration
          : null

    if (innerVarDecl) {
      const keptDeclarators = innerVarDecl.declarations.filter((declarator) => {
        const declInfo = analysis.declarations.find((d) => d.innerNode === declarator)
        return !declInfo || !sharedDeclIds.has(declInfo.id)
      })
      const movedNames = movedDecls.flatMap((d) => d.names)

      if (keptDeclarators.length === 0) {
        if (stmt.type === 'ExportNamedDeclaration') {
          ms.overwrite(stmt.start, stmt.end, `export { ${movedNames.join(', ')} };`)
          movedNames.forEach((n) => studioNeededSharedNames.add(n))
        } else {
          ms.remove(stmt.start, stmt.end)
        }
        removedSpans.push({start: stmt.start, end: stmt.end})
      } else {
        const firstAll = innerVarDecl.declarations[0]
        const lastAll = innerVarDecl.declarations[innerVarDecl.declarations.length - 1]
        const firstKept = keptDeclarators[0]
        const lastKept = keptDeclarators[keptDeclarators.length - 1]
        if (firstKept.start > firstAll.start) {
          ms.remove(firstAll.start, firstKept.start)
          removedSpans.push({start: firstAll.start, end: firstKept.start})
        }
        for (let idx = 0; idx < keptDeclarators.length - 1; idx++) {
          const curr = keptDeclarators[idx]
          const next = keptDeclarators[idx + 1]
          const currAllIdx = innerVarDecl.declarations.indexOf(curr)
          const nextAllIdx = innerVarDecl.declarations.indexOf(next)
          if (nextAllIdx <= currAllIdx + 1) continue
          const prevDecl = innerVarDecl.declarations[nextAllIdx - 1]
          const commaBeforeNext = findCommaAfter(source, prevDecl.end)
          if (commaBeforeNext > curr.end) {
            ms.remove(curr.end, commaBeforeNext)
            removedSpans.push({start: curr.end, end: commaBeforeNext})
          }
        }
        if (lastAll.end > lastKept.end) {
          ms.remove(lastKept.end, lastAll.end)
          removedSpans.push({start: lastKept.end, end: lastAll.end})
        }
        if (stmt.type === 'ExportNamedDeclaration') {
          ms.appendRight(stmt.end, `\nexport { ${movedNames.join(', ')} };`)
          movedNames.forEach((n) => studioNeededSharedNames.add(n))
        }
      }
      continue
    }

    // Function, class, or enum declaration
    const movedNames = movedDecls.flatMap((d) => d.names)
    if (stmt.type === 'ExportNamedDeclaration') {
      ms.overwrite(stmt.start, stmt.end, `export { ${movedNames.join(', ')} };`)
      movedNames.forEach((n) => studioNeededSharedNames.add(n))
    } else {
      ms.remove(stmt.start, stmt.end)
    }
    removedSpans.push({start: stmt.start, end: stmt.end})
  }

  // 2. Rewrite outlined callsites (skipping any inside removed declaration spans)
  const replacedSpans: Span[] = []
  for (const rep of replacements) {
    if (isInsideAnySpan(rep.site.replaceStart, rep.site.replaceEnd, removedSpans)) continue
    ms.overwrite(rep.site.replaceStart, rep.site.replaceEnd, rep.replacementCode)
    replacedSpans.push({start: rep.site.replaceStart, end: rep.site.replaceEnd})
  }

  // 3. Find shared bindings still referenced anywhere in studioCode outside removed/replaced spans
  const ignoredSpans: Span[] = [...removedSpans, ...replacedSpans]
  const allRefs = collectSubtreeReferences(analysis.program, analysis)
  for (const ref of allRefs.references) {
    if (ref.resolvedBinding?.kind !== 'module-decl') continue
    if (!sharedExportNameByLocal.has(ref.name)) continue
    if (isInsideAnySpan(ref.node.start, ref.node.end, ignoredSpans)) continue
    studioNeededSharedNames.add(ref.name)
  }

  // Also check explicit `export { localName as ... }` statements referencing moved bindings
  for (const stmt of analysis.program.body) {
    if (stmt.type === 'ExportNamedDeclaration' && !stmt.declaration && !stmt.source) {
      if (stmt.exportKind === 'type') continue
      for (const spec of stmt.specifiers) {
        if (spec.exportKind === 'type') continue
        if (spec.local.type === 'Identifier' && sharedExportNameByLocal.has(spec.local.name)) {
          studioNeededSharedNames.add(spec.local.name)
        }
      }
    }
  }

  // 4. Prepend chunk imports for outlined sites and shared declarations
  const importLines: string[] = [
    `import { ${outlinedSites.map((s) => s.exportName).join(', ')} } from ${JSON.stringify(chunkImportSpecifier)};`,
  ]
  if (studioNeededSharedNames.size > 0) {
    const sharedSpecs = [...studioNeededSharedNames]
      .filter((name) => sharedExportNameByLocal.has(name))
      .map((name) => `${sharedExportNameByLocal.get(name)!} as ${name}`)
    if (sharedSpecs.length > 0) {
      importLines.push(
        `import { ${sharedSpecs.join(', ')} } from ${JSON.stringify(chunkImportSpecifier)};`,
      )
    }
  }

  const importBlock = importLines.join('\n')
  const insertAt = findChunkImportOffset(analysis)
  if (insertAt === 0) {
    ms.prepend(`${importBlock}\n`)
  } else {
    ms.appendLeft(insertAt, `\n${importBlock}`)
  }

  return {studioCode: ms.toString(), studioNeededSharedNames}
}

const NO_EXPORTS: RemovedExports = new Map()

/** The imports being projected for one cache, to settle the results of modules that import each other. */
interface Traversal {
  pending: Set<string>
  visited: Map<string, string>
  hasCycle: boolean
  isSettling: boolean
}

const traversals = new WeakMap<Map<string, RemovedExports>, Traversal>()

/**
 * @param removedExportsByFile - Results for the modules this one imports. Pass the same map for
 * every module of a build, so that each import is only projected once.
 */
export function outlineModule(
  filePath: string,
  source: string,
  options: OutlineModuleOptions = {},
  removedExportsByFile = new Map<string, RemovedExports>(),
): OutlineModuleResult {
  const project = (file: string, content: string): RemovedExports =>
    outlineModule(file, content, options, removedExportsByFile).removedExports

  const getRemovedExports = (specifier: string): RemovedExports => {
    const target = readSourceModule(filePath, specifier, options)
    return target ? getRemovedExportsOfFile(target) : NO_EXPORTS
  }

  const getRemovedExportsOfFile = (target: {file: string; content: string}): RemovedExports => {
    const traversal = traversals.get(removedExportsByFile) ?? {
      pending: new Set<string>(),
      visited: new Map<string, string>(),
      hasCycle: false,
      isSettling: false,
    }
    traversals.set(removedExportsByFile, traversal)

    const known = removedExportsByFile.get(target.file)
    if (known) {
      if (traversal.pending.has(target.file)) traversal.hasCycle = true
      return known
    }
    // Modules that import each other would recurse forever
    removedExportsByFile.set(target.file, NO_EXPORTS)
    traversal.pending.add(target.file)
    traversal.visited.set(target.file, target.content)
    removedExportsByFile.set(target.file, project(target.file, target.content))
    traversal.pending.delete(target.file)

    if (traversal.pending.size === 0 && !traversal.isSettling) {
      traversal.isSettling = true
      // A module in a cycle was projected before the others in it were known. Removed exports only
      // grow, so projecting again until nothing changes settles all of them.
      let changed = traversal.hasCycle
      while (changed) {
        changed = false
        for (const [file, content] of traversal.visited) {
          const next = project(file, content)
          if (next.size === removedExportsByFile.get(file)?.size) continue
          removedExportsByFile.set(file, next)
          changed = true
        }
      }
      traversals.delete(removedExportsByFile)
    }
    return removedExportsByFile.get(target.file) ?? NO_EXPORTS
  }

  const readImportedModule = (fromFile: string, specifier: string) =>
    readSourceModule(fromFile, specifier, options)

  const chunkId = `${filePath}${VALIDATION_CHUNK_SUFFIX}`
  const chunkImportSpecifier = buildImportSpecifierForChunk(filePath)
  const analysis = analyzeModuleScope(filePath, source)
  const detectedSites = detectValidationSites(analysis)

  const siteResults = keepUnshareableStateInPlace(
    detectedSites.map((site) => analyzeSiteClosure(site, analysis, options)),
    analysis,
    readImportedModule,
  )

  const diagnostics: OutlinerDiagnostic[] = []
  const outlinedSites: OutlinedSite[] = []
  const skippedSites: OutlinedSite[] = []
  const requiredImportNames = new Set<string>()
  const requiredDeclarationIds = new Set<number>()
  const chunkExportLines: string[] = []
  const replacements: CallsiteReplacement[] = []

  let exportCounter = 0

  for (const res of siteResults) {
    diagnostics.push(...res.diagnostics)
    const exportName = `__sanity_val_${exportCounter}`

    if (!res.extractable) {
      skippedSites.push({
        exportName,
        kind: res.site.kind,
        fieldPathHint: res.site.fieldPathHint,
        start: res.site.callbackNode.start,
        end: res.site.callbackNode.end,
        replaceStart: res.site.replaceStart,
        replaceEnd: res.site.replaceEnd,
        liftedParams: [],
        freeModuleBindings: [],
        diagnostics: res.diagnostics,
      })
      continue
    }

    exportCounter++
    for (const name of res.requiredImportNames) {
      requiredImportNames.add(name)
    }
    for (const declId of res.requiredDeclarationIds) {
      requiredDeclarationIds.add(declId)
    }

    const freeModuleBindings = [
      ...res.requiredImportNames,
      ...analysis.declarations
        .filter((d) => res.requiredDeclarationIds.has(d.id))
        .flatMap((d) => d.names),
    ]

    const outlinedSite: OutlinedSite = {
      exportName,
      kind: res.site.kind,
      fieldPathHint: res.site.fieldPathHint,
      start: res.site.callbackNode.start,
      end: res.site.callbackNode.end,
      replaceStart: res.site.replaceStart,
      replaceEnd: res.site.replaceEnd,
      liftedParams: res.liftedParams,
      freeModuleBindings,
      diagnostics: res.diagnostics,
    }
    outlinedSites.push(outlinedSite)

    const exprCode = buildCallbackExpressionCode(analysis, res)
    chunkExportLines.push(
      `// Site: ${res.site.fieldPathHint} (${res.site.kind})\nexport const ${exportName} = ${exprCode};`,
    )

    const callArgExpr =
      res.liftedParams.length > 0 ? `${exportName}(${res.liftedParams.join(', ')})` : exportName
    const replacementCode = res.site.isMethodShorthand
      ? `${res.site.propertyKeyName}: ${callArgExpr}`
      : callArgExpr

    replacements.push({site: outlinedSite, replacementCode})
  }

  let chunkCode: string | null = null
  let studioCode = source
  const {codeLines: importLines, slicedImports} = buildReconstructedImports(
    analysis,
    requiredImportNames,
  )
  const {
    codeLines: declLines,
    slicedDeclarationNames,
    sharedExportNameByLocal,
  } = buildSlicedDeclarations(analysis, requiredDeclarationIds)

  const projection = buildValidationOnlySchemaCode({
    filePath,
    chunkImportSpecifier,
    analysis,
    replacements,
    getRemovedExports,
    getRemovedExportsOfFile,
    sharedDeclIds: requiredDeclarationIds,
    sharedExportNameByLocal,
    requiredImportNames,
    outlinedSites,
    skippedSites,
    readImportedModule,
    getUnsafeRuleReason: (rule) => findUnsafeRuleReason(rule, analysis, options),
  })

  if (outlinedSites.length > 0) {
    const rewritten = rewriteStudioCodeWithSharedDeclarations({
      source,
      analysis,
      chunkImportSpecifier,
      outlinedSites,
      replacements,
      sharedDeclIds: requiredDeclarationIds,
      sharedExportNameByLocal,
    })
    studioCode = rewritten.studioCode

    const exportedSharedSpecs = [...sharedExportNameByLocal.entries()]
      .filter(
        ([localName, exportedName]) =>
          rewritten.studioNeededSharedNames.has(localName) ||
          projection.code.includes(exportedName),
      )
      .map(([localName, exportedName]) => `${localName} as ${exportedName}`)

    const chunkSections: string[] = [
      `// Outlined validation chunk for ${path.basename(filePath.split('?')[0])}`,
    ]
    if (importLines.length > 0) {
      chunkSections.push(importLines.join('\n'))
    }
    if (declLines.length > 0) {
      chunkSections.push(declLines.join('\n\n'))
    }
    if (exportedSharedSpecs.length > 0) {
      chunkSections.push(`export { ${exportedSharedSpecs.join(', ')} };`)
    }
    chunkSections.push(chunkExportLines.join('\n\n'))
    chunkCode = chunkSections.join('\n\n') + '\n'
  }

  return {
    filePath,
    chunkId,
    changed: outlinedSites.length > 0,
    studioCode,
    chunkCode,
    validationOnlyCode: projection.code,
    removedExports: projection.removedExports,
    projectionDiagnostics: projection.diagnostics,
    sites: outlinedSites,
    skippedSites,
    diagnostics,
    slicedImports,
    slicedDeclarations: slicedDeclarationNames,
  }
}
