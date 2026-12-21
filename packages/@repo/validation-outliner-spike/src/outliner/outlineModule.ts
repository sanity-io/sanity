import path from 'node:path'

import {RolldownMagicString} from 'rolldown'

import {analyzeSiteClosure, readSourceModule, type SiteAnalysisResult} from './analyzeClosure'
import {detectValidationSites} from './detectSites'
import {keepSharedStateInPlace} from './moduleState'
import {buildValidationOnlySchemaCode, type CallsiteReplacement} from './schemaSkeleton'
import {analyzeModuleScope, type ModuleDeclarationInfo, type ModuleScopeAnalysis} from './scope'
import {stripTypesFromSlice} from './stripTypes'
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
): {codeLines: string[]; slicedDeclarationNames: string[]} {
  const codeLines: string[] = []
  const slicedDeclarationNames: string[] = []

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
    if (decl.kind === 'variable') {
      const varKind = decl.variableKind ?? 'const'
      const withSemi = rawStripped.endsWith(';') ? rawStripped : `${rawStripped};`
      codeLines.push(`${varKind} ${withSemi}`)
    } else {
      codeLines.push(rawStripped)
    }
  }

  return {codeLines, slicedDeclarationNames}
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

function findDirectiveInsertOffset(analysis: ModuleScopeAnalysis): number {
  const firstStmt = analysis.program.body[0]
  if (
    firstStmt?.type === 'ExpressionStatement' &&
    'directive' in firstStmt &&
    typeof firstStmt.directive === 'string'
  ) {
    return firstStmt.end
  }
  return 0
}

const NO_EXPORTS: RemovedExports = new Map()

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
  const getRemovedExports = (specifier: string): RemovedExports => {
    const target = readSourceModule(filePath, specifier, options)
    if (!target) return NO_EXPORTS
    const known = removedExportsByFile.get(target.file)
    if (known) return known
    // Modules that import each other would recurse forever
    removedExportsByFile.set(target.file, NO_EXPORTS)
    const {removedExports} = outlineModule(
      target.file,
      target.content,
      options,
      removedExportsByFile,
    )
    removedExportsByFile.set(target.file, removedExports)
    return removedExports
  }

  const chunkId = `${filePath}${VALIDATION_CHUNK_SUFFIX}`
  const chunkImportSpecifier = buildImportSpecifierForChunk(filePath)
  const analysis = analyzeModuleScope(filePath, source)
  const detectedSites = detectValidationSites(analysis.program)

  const siteResults = keepSharedStateInPlace(
    detectedSites.map((site) => analyzeSiteClosure(site, analysis, options)),
    analysis,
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
  const {codeLines: declLines, slicedDeclarationNames} = buildSlicedDeclarations(
    analysis,
    requiredDeclarationIds,
  )

  if (outlinedSites.length > 0) {
    const chunkSections: string[] = [
      `// Outlined validation chunk for ${path.basename(filePath.split('?')[0])}`,
    ]
    if (importLines.length > 0) {
      chunkSections.push(importLines.join('\n'))
    }
    if (declLines.length > 0) {
      chunkSections.push(declLines.join('\n\n'))
    }
    chunkSections.push(chunkExportLines.join('\n\n'))
    chunkCode = chunkSections.join('\n\n') + '\n'

    const ms = new RolldownMagicString(source)
    for (const rep of replacements) {
      ms.overwrite(rep.site.replaceStart, rep.site.replaceEnd, rep.replacementCode)
    }
    const importStatement = `import { ${outlinedSites.map((s) => s.exportName).join(', ')} } from ${JSON.stringify(chunkImportSpecifier)};`
    const insertAt = findDirectiveInsertOffset(analysis)
    if (insertAt === 0) {
      ms.prepend(`${importStatement}\n`)
    } else {
      ms.appendLeft(insertAt, `\n${importStatement}`)
    }
    studioCode = ms.toString()
  }

  const projection = buildValidationOnlySchemaCode({
    filePath,
    chunkImportSpecifier,
    analysis,
    replacements,
    getRemovedExports,
  })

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
