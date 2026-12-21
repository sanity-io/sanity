import path from 'node:path'

import {type Node, type Program} from 'oxc-parser'

import {findMention, getChangedBindings} from './changedBindings'
import {type DetectedValidationSite} from './detectSites'
import {
  computeLineColumn,
  FORBIDDEN_DOM_GLOBALS,
  getForbiddenGlobalThisAccess,
  isEnvironmentModule,
  isForbiddenUiSpecifier,
  isKnownPureSpecifier,
  isStudioBindingName,
  REACT_HOOK_NAME_RE,
  SAFE_PURE_GLOBALS,
} from './globals'
import {collectEvaluationReads, isExecutableStatement} from './moduleEvaluation'
import {
  analyzeModuleScope,
  getExportName,
  type IdentifierReference,
  collectSubtreeReferences,
  type LexicalScope,
  type MemberAccessInfo,
  type ModuleDeclarationInfo,
  type ModuleScopeAnalysis,
  resolveBinding,
  type ScopeBinding,
} from './scope'
import {type OutlinerDiagnostic, type OutlineModuleOptions} from './types'

export interface SiteAnalysisResult {
  site: DetectedValidationSite
  extractable: boolean
  liftedParams: string[]
  requiredDeclarationIds: Set<number>
  requiredImportNames: Set<string>
  diagnostics: OutlinerDiagnostic[]
}

interface UnsafeName {
  kind: 'browser-global' | 'react-hook' | 'studio-binding' | 'ui-import' | 'unknown-global'
  name: string
  /** Completes a sentence that starts with the inspected code. */
  reason: string
}

/**
 * Tells whether code may use a name outside the Studio, going by the name alone. Used for helpers in
 * other files and for lifted values; `handleReference` applies the same rules to the schema file and
 * reports each with a code of its own.
 */
function findUnsafeName(
  {name, resolvedBinding: binding}: IdentifierReference,
  inspectedNode: Node,
  analysis: ModuleScopeAnalysis,
): UnsafeName | null {
  // Bound inside the inspected code, as in `({currentUser}) => currentUser.role`
  if (
    binding &&
    binding.scope !== analysis.moduleScope &&
    isScopeInsideSubtree(binding.scope, inspectedNode)
  ) {
    return null
  }

  if (!binding && FORBIDDEN_DOM_GLOBALS.has(name)) {
    return {kind: 'browser-global', name, reason: `reads browser global '${name}'`}
  }
  const imported = binding?.kind === 'import' ? analysis.importByLocalName.get(name) : undefined
  if (imported && isForbiddenUiSpecifier(imported.importInfo.source)) {
    return {
      kind: 'ui-import',
      name,
      reason: `uses UI import '${name}' from '${imported.importInfo.source}'`,
    }
  }
  if (imported && isEnvironmentModule(imported.importInfo.source)) {
    return {kind: 'unknown-global', name, reason: describeUnknownGlobal('process')}
  }
  if (isStudioBindingName(name) || isStudioBindingName(imported?.specifier.importedName ?? '')) {
    return {kind: 'studio-binding', name, reason: `uses Studio session binding '${name}'`}
  }
  if (binding?.kind !== 'module-decl' && REACT_HOOK_NAME_RE.test(name)) {
    return {kind: 'react-hook', name, reason: `calls React hook '${name}'`}
  }
  if (!binding && !SAFE_PURE_GLOBALS.has(name) && name !== 'globalThis') {
    return {kind: 'unknown-global', name, reason: describeUnknownGlobal(name)}
  }
  return null
}

/**
 * Like `findUnsafeName`, for what is read from `globalThis` and `import.meta`. Stricter than
 * `getForbiddenGlobalThisAccess`, which also covers schema code that is not part of a rule.
 */
function findUnsafeAccess(access: MemberAccessInfo): UnsafeName | null {
  if (access.objectName === 'import.meta') {
    return {
      kind: 'unknown-global',
      name: 'import.meta',
      reason: `reads 'import.meta', which differs between the Studio and a server`,
    }
  }
  const browserGlobal = getForbiddenGlobalThisAccess(access)
  if (browserGlobal) {
    return {
      kind: 'browser-global',
      name: browserGlobal,
      reason:
        browserGlobal === 'globalThis'
          ? `uses 'globalThis' in a way that cannot be checked for browser globals`
          : `reads browser global '${browserGlobal}'`,
    }
  }
  const {objectName, propertyName} = access
  if (
    objectName === 'globalThis' &&
    propertyName !== null &&
    !SAFE_PURE_GLOBALS.has(propertyName)
  ) {
    const name = `globalThis.${propertyName}`
    return {kind: 'unknown-global', name, reason: describeUnknownGlobal(name)}
  }
  return null
}

function describeUnknownGlobal(name: string): string {
  return /^(globalThis\.)?process$/.test(name)
    ? `reads '${name}', whose environment variables can differ between the Studio and a server`
    : `reads undeclared global '${name}', which may not exist everywhere`
}

const UNKNOWN_GLOBAL_SUGGESTION =
  'Pass the value in through the validation context or keep it in a constant that both builds share.'

interface InitializerCheck {
  impure: boolean
  reason?: string
  isCurrentUser?: boolean
}

// The code of a module-level binding is outlined with the callback, so its references are inspected
// as part of that. A captured local is lifted by value instead and nothing else looks at what it was
// made from, so `lifted` follows its references here: other locals, module helpers and imports.
function isInitializerCallingUiOrHook(
  declNode: Node,
  analysis: ModuleScopeAnalysis,
  lifted?: {scope: LexicalScope; options: OutlineModuleOptions; visited?: Set<Node>},
): InitializerCheck {
  // A declarator includes its destructuring defaults, a parameter pattern its defaults, and a local
  // function or class its whole body. A plain parameter is whatever the caller passes.
  if (declNode.type !== 'VariableDeclarator' && (!lifted || declNode.type === 'Identifier')) {
    return {impure: false}
  }
  const visited = lifted?.visited ?? new Set<Node>()
  if (visited.has(declNode)) return {impure: false}
  visited.add(declNode)

  const sub = collectSubtreeReferences(declNode, analysis, lifted?.scope)
  if (sub.jsxNodes.length > 0) {
    return {impure: true, reason: 'initializer contains JSX'}
  }
  const unsafe = [
    ...sub.memberAccesses.map(findUnsafeAccess),
    ...sub.references.map((ref) => findUnsafeName(ref, declNode, analysis)),
  ].find(
    // For a module-level binding, unknown globals are reported where the outlined code uses them
    (found) => found !== null && (lifted !== undefined || found.kind !== 'unknown-global'),
  )
  if (unsafe) {
    return {
      impure: true,
      reason: `initializer ${unsafe.reason}`,
      isCurrentUser: unsafe.kind === 'studio-binding' && /currentUser$/i.test(unsafe.name),
    }
  }
  for (const ref of sub.references) {
    const binding = ref.resolvedBinding
    if (!lifted || !binding || isScopeInsideSubtree(binding.scope, declNode)) continue

    const imported =
      binding.kind === 'import' ? analysis.importByLocalName.get(ref.name) : undefined
    if (imported) {
      const {source} = imported.importInfo
      if (isKnownPureSpecifier(source, lifted.options.purePackages)) {
        continue
      }
      const crossCheck = inspectImportedSymbol(
        analysis.filePath,
        source,
        imported.specifier.importedName,
        lifted.options,
      )
      if (!crossCheck.safe) {
        return {impure: true, reason: `initializer depends on UI/DOM: ${crossCheck.reason}`}
      }
      continue
    }

    const nextNode =
      binding.kind === 'module-decl'
        ? analysis.declarationByName.get(ref.name)?.innerNode
        : binding.declNode
    if (!nextNode) continue
    const nested = isInitializerCallingUiOrHook(nextNode, analysis, {
      ...lifted,
      scope: binding.scope,
      visited,
    })
    if (nested.impure) return nested
  }
  return {impure: false}
}

// A scope belongs to the inspected subtree when the node that opened it lies within the root's
// span. Identity is not enough: a module helper is inspected through its `VariableDeclarator`,
// while the scope of an arrow or function expression is opened by the function node inside it.
function isScopeInsideSubtree(scope: LexicalScope, rootNode: Node): boolean {
  let curr: LexicalScope | null = scope
  while (curr) {
    if (
      curr.node === rootNode ||
      (curr.parent !== null && curr.node.start >= rootNode.start && curr.node.end <= rootNode.end)
    ) {
      return true
    }
    curr = curr.parent
  }
  return false
}

export const SOURCE_FILE_EXTENSIONS = ['.ts', '.tsx', '.mts', '.cts', '.js', '.jsx', '.mjs', '.cjs']

// Probes through `readFile` so extensionless and directory imports resolve the way a bundler
// resolves them, without this module touching the file system itself.
function defaultResolveRelativeFile(
  fromFile: string,
  specifier: string,
  readFile: (filePath: string) => string | undefined,
): string | undefined {
  if (!specifier.startsWith('.')) {
    return undefined
  }
  const baseDir = path.dirname(fromFile.split('?')[0])
  const rawTarget = path.resolve(baseDir, specifier)
  // TypeScript sources may import `helper.ts` as `./helper.js`
  const extension = path.extname(rawTarget)
  const typeScriptExtensions = {
    '.js': ['.ts', '.tsx'],
    '.jsx': ['.tsx'],
    '.mjs': ['.mts'],
    '.cjs': ['.cts'],
  }
  const withoutExtension = rawTarget.slice(0, rawTarget.length - extension.length)
  const candidates = [
    rawTarget,
    ...Object.entries(typeScriptExtensions).flatMap(([from, to]) =>
      from === extension ? to.map((ext) => `${withoutExtension}${ext}`) : [],
    ),
    ...SOURCE_FILE_EXTENSIONS.map((ext) => `${rawTarget}${ext}`),
    ...SOURCE_FILE_EXTENSIONS.map((ext) => path.join(rawTarget, `index${ext}`)),
  ]
  return candidates.find((candidate) => readFile(candidate) !== undefined) ?? rawTarget
}

type InspectedNode = Pick<ModuleDeclarationInfo, 'id' | 'innerNode'> &
  Partial<Pick<ModuleDeclarationInfo, 'names'>>

type ExportRedirect =
  | {kind: 'source'; source: string; importedName: string; isStar?: boolean}
  | {kind: 'local'; localName: string}
  | {kind: 'node'; node: Node}

function collectExportRedirects(program: Program, requestedName: string): ExportRedirect[] {
  const redirects: ExportRedirect[] = []
  const wants = (exportedName: string) => requestedName === '*' || exportedName === requestedName

  for (const stmt of program.body) {
    if (stmt.type === 'ExportNamedDeclaration') {
      if (stmt.declaration || stmt.exportKind === 'type') continue
      for (const spec of stmt.specifiers) {
        if (spec.exportKind === 'type') continue
        if (!wants(getExportName(spec.exported))) continue
        const localName = getExportName(spec.local)
        redirects.push(
          stmt.source
            ? {kind: 'source', source: stmt.source.value, importedName: localName}
            : {kind: 'local', localName},
        )
      }
    } else if (stmt.type === 'ExportAllDeclaration') {
      if (stmt.exportKind === 'type') continue
      if (stmt.exported) {
        if (wants(getExportName(stmt.exported))) {
          redirects.push({kind: 'source', source: stmt.source.value, importedName: '*'})
        }
      } else if (requestedName !== 'default') {
        redirects.push({
          kind: 'source',
          source: stmt.source.value,
          importedName: requestedName,
          isStar: true,
        })
      }
    } else if (stmt.type === 'ExportDefaultDeclaration' && wants('default')) {
      const declaration = stmt.declaration
      if (declaration.type === 'Identifier') {
        redirects.push({kind: 'local', localName: declaration.name})
      } else if (
        // Named declarations are recorded by `analyzeModuleScope`; anonymous ones and
        // expressions are not, so the export itself is inspected.
        !(
          (declaration.type === 'FunctionDeclaration' || declaration.type === 'ClassDeclaration') &&
          declaration.id
        )
      ) {
        redirects.push({kind: 'node', node: declaration})
      }
    }
  }
  return redirects
}

/** Reads the source module an import points to, or returns `undefined` for a package. */
export function readSourceModule(
  fromFile: string,
  specifier: string,
  options: OutlineModuleOptions,
): {file: string; content: string} | undefined {
  const readFile = options.readFile
  if (!readFile) return undefined
  const file = options.resolveSourceFile
    ? options.resolveSourceFile(fromFile, specifier)
    : defaultResolveRelativeFile(fromFile, specifier, readFile)
  if (!file || !SOURCE_FILE_EXTENSIONS.includes(path.extname(file))) return undefined
  const content = readFile(file)
  return content === undefined ? undefined : {file, content}
}

// Importing one helper runs the whole module it lives in, and every module that one imports.
function inspectModuleEvaluation(
  specifier: string,
  file: string,
  analysis: ModuleScopeAnalysis,
  options: OutlineModuleOptions,
  visited: Set<string>,
): {safe: boolean; reason?: string} {
  const visitKey = `${file}#<evaluation>`
  if (visited.has(visitKey)) return {safe: true}
  visited.add(visitKey)

  const sideEffectUiImport = analysis.imports.find(
    (imp) => imp.isSideEffectOnly && isForbiddenUiSpecifier(imp.source),
  )
  if (sideEffectUiImport) {
    return {
      safe: false,
      reason: `'${specifier}' has side-effect UI/CSS import '${sideEffectUiImport.source}'`,
    }
  }

  const reads = collectEvaluationReads(analysis)
  const browserRead = [
    ...reads.references.map((ref) => findUnsafeName(ref, analysis.program, analysis)),
    ...reads.memberAccesses.map(findUnsafeAccess),
  ].find((found) => found?.kind === 'browser-global')
  if (browserRead) {
    return {safe: false, reason: `'${specifier}' ${browserRead.reason} when it loads`}
  }

  for (const {localName, member} of reads.calledImports) {
    const imported = analysis.importByLocalName.get(localName)
    if (!imported) continue
    const {importedName} = imported.specifier
    const nested = inspectImportedSymbol(
      file,
      imported.importInfo.source,
      importedName === '*' && member !== null ? member : importedName,
      options,
      visited,
    )
    if (!nested.safe) return nested
  }

  for (const source of getRuntimeSources(analysis.program)) {
    const target = readSourceModule(file, source, options)
    if (!target) continue
    const nested = inspectModuleEvaluation(
      source,
      target.file,
      analyzeModuleScope(target.file, target.content),
      options,
      visited,
    )
    if (!nested.safe) return nested
  }
  return {safe: true}
}

function getRuntimeSources(program: Program): string[] {
  return program.body.flatMap((stmt) => {
    if (stmt.type === 'ImportDeclaration') {
      const isTypeOnly =
        stmt.importKind === 'type' ||
        (stmt.specifiers.length > 0 &&
          stmt.specifiers.every(
            (spec) => spec.type === 'ImportSpecifier' && spec.importKind === 'type',
          ))
      return isTypeOnly ? [] : [stmt.source.value]
    }
    if (stmt.type === 'ExportNamedDeclaration' || stmt.type === 'ExportAllDeclaration') {
      return stmt.source && stmt.exportKind !== 'type' ? [stmt.source.value] : []
    }
    return []
  })
}

function inspectImportedSymbol(
  fromFile: string,
  specifier: string,
  importedName: string,
  options: OutlineModuleOptions,
  visited = new Set<string>(),
): {safe: boolean; reason?: string; isMissing?: boolean} {
  const target = readSourceModule(fromFile, specifier, options)
  if (!target) {
    return {safe: true}
  }
  const resolved = target.file
  const visitKey = `${resolved}#${importedName}`
  if (visited.has(visitKey)) {
    return {safe: true}
  }
  visited.add(visitKey)

  const targetAnalysis = analyzeModuleScope(resolved, target.content)
  const evaluation = inspectModuleEvaluation(specifier, resolved, targetAnalysis, options, visited)
  if (!evaluation.safe) return evaluation

  // Locate target declaration matching `importedName` (or inspect all exports for namespace `*`)
  const candidateDecls: InspectedNode[] = []
  let pseudoId = -1
  if (importedName === '*') {
    candidateDecls.push(...targetAnalysis.declarations.filter((d) => d.isExported))
  } else {
    for (const decl of targetAnalysis.declarations) {
      if (decl.exportNames.includes(importedName)) {
        candidateDecls.push(decl)
      }
    }
  }

  const isCommonJs = isCommonJsModule(targetAnalysis)
  if (isCommonJs) {
    // Which code an export leads to is only known at run time, so all of the module is inspected
    candidateDecls.push({id: pseudoId--, innerNode: targetAnalysis.program})
  }
  let isFound = candidateDecls.length > 0

  // Follow exports that are not declarations of the same name: `export {a as b} from './x'`,
  // `export * from './x'`, `export {a as b}` of a local or imported binding, `export default a`.
  for (const redirect of collectExportRedirects(targetAnalysis.program, importedName)) {
    if (redirect.kind === 'node') {
      candidateDecls.push({id: pseudoId--, innerNode: redirect.node})
      isFound = true
      continue
    }
    if (redirect.kind === 'source') {
      if (isForbiddenUiSpecifier(redirect.source)) {
        return {
          safe: false,
          reason: `'${specifier}' re-exports from UI module '${redirect.source}'`,
        }
      }
      const nested = inspectImportedSymbol(
        resolved,
        redirect.source,
        redirect.importedName,
        options,
        visited,
      )
      // One of several `export * from` statements may have the name
      if (nested.isMissing && redirect.isStar) continue
      if (!nested.safe) return nested
      isFound = true
      continue
    }

    const localDecl = targetAnalysis.declarationByName.get(redirect.localName)
    if (localDecl) {
      candidateDecls.push(localDecl)
      isFound = true
      continue
    }
    const localImport = targetAnalysis.importByLocalName.get(redirect.localName)
    if (localImport) {
      isFound = true
      const importSource = localImport.importInfo.source
      if (isForbiddenUiSpecifier(importSource)) {
        return {
          safe: false,
          reason: `'${specifier}' re-exports '${redirect.localName}' from UI module '${importSource}'`,
        }
      }
      const nested = inspectImportedSymbol(
        resolved,
        importSource,
        localImport.specifier.importedName,
        options,
        visited,
      )
      if (!nested.safe) return nested
    }
  }

  if (!isFound) {
    return {
      safe: false,
      isMissing: true,
      reason: `'${specifier}' has no export '${importedName}' that can be checked`,
    }
  }

  const checkedDeclIds = new Set<number>()
  const queue = [...candidateDecls]
  let changedBindings: Set<ScopeBinding> | undefined
  const getChanged = () => (changedBindings ??= getChangedBindings(targetAnalysis))
  const statementIds = new Map<Node, number>()
  const getStatementId = (node: Node) => {
    const id = statementIds.get(node) ?? pseudoId--
    statementIds.set(node, id)
    return id
  }
  while (queue.length > 0) {
    const decl = queue.shift()!
    if (checkedDeclIds.has(decl.id)) continue
    checkedDeclIds.add(decl.id)

    const sub = collectSubtreeReferences(decl.innerNode, targetAnalysis, targetAnalysis.moduleScope)
    if (sub.jsxNodes.length > 0) {
      return {safe: false, reason: `'${importedName}' in '${specifier}' contains JSX`}
    }
    const unsafe = [
      ...sub.memberAccesses.map(findUnsafeAccess),
      ...sub.references
        .filter((ref) => !(isCommonJs && isCommonJsName(ref)))
        .map((ref) => findUnsafeName(ref, decl.innerNode, targetAnalysis)),
    ].find((found) => found !== null)
    if (unsafe) {
      return {safe: false, reason: `'${importedName}' in '${specifier}' ${unsafe.reason}`}
    }
    for (const ref of sub.references) {
      if (ref.resolvedBinding?.kind === 'import') {
        const imported = targetAnalysis.importByLocalName.get(ref.name)
        if (!imported) continue
        const nested = inspectImportedSymbol(
          resolved,
          imported.importInfo.source,
          imported.specifier.importedName,
          options,
          visited,
        )
        if (!nested.safe) return nested
      } else if (ref.resolvedBinding?.kind === 'module-decl') {
        const nextDecl = targetAnalysis.declarationByName.get(ref.name)
        if (nextDecl) queue.push(nextDecl)
      }
    }
    for (const node of findCodeThatChanges(decl, targetAnalysis, getChanged)) {
      const known = targetAnalysis.declarations.find((other) => other.innerNode === node)
      queue.push(known ?? {id: getStatementId(node), innerNode: node})
    }
  }

  return {safe: true}
}

// What a helper returns can depend on code that it does not mention, as in
// `state.limit = process.env.LIMIT` next to `export const getLimit = () => state.limit`.
function findCodeThatChanges(
  {names = []}: InspectedNode,
  analysis: ModuleScopeAnalysis,
  getChanged: () => Set<ScopeBinding>,
): Node[] {
  if (names.length === 0) return []
  const wanted = new Set(names)
  const code: Node[] = analysis.program.body.filter((stmt) => isExecutableStatement(stmt))
  const isChanged = names.some((name) => {
    const binding = analysis.moduleScope.bindings.get(name)
    return binding && (binding.mutated || getChanged().has(binding))
  })
  if (isChanged) code.push(...analysis.declarations.map((other) => other.innerNode))
  return code.filter((node) => findMention(node, wanted, analysis))
}

function isCommonJsName(ref: IdentifierReference): boolean {
  return !ref.resolvedBinding && (ref.name === 'module' || ref.name === 'exports')
}

function isCommonJsModule(analysis: ModuleScopeAnalysis): boolean {
  const hasModuleSyntax = analysis.program.body.some((stmt) =>
    /^(Import|Export|TSExport|TSImport)/.test(stmt.type),
  )
  return (
    !hasModuleSyntax &&
    collectSubtreeReferences(analysis.program, analysis).references.some(isCommonJsName)
  )
}

function getCallbackSecondParamContextInfo(callbackNode: Node): {
  contextParamName: string | null
  destructuredCurrentUserNode: Node | null
} {
  if (
    callbackNode.type !== 'ArrowFunctionExpression' &&
    callbackNode.type !== 'FunctionExpression'
  ) {
    return {contextParamName: null, destructuredCurrentUserNode: null}
  }
  const second = callbackNode.params[1]
  if (!second) {
    return {contextParamName: null, destructuredCurrentUserNode: null}
  }
  if (second.type === 'Identifier') {
    return {contextParamName: second.name, destructuredCurrentUserNode: null}
  }
  if (second.type === 'AssignmentPattern' && second.left.type === 'Identifier') {
    return {contextParamName: second.left.name, destructuredCurrentUserNode: null}
  }
  if (second.type === 'ObjectPattern') {
    for (const prop of second.properties) {
      if (
        prop.type === 'Property' &&
        !prop.computed &&
        prop.key.type === 'Identifier' &&
        prop.key.name === 'currentUser'
      ) {
        return {contextParamName: null, destructuredCurrentUserNode: prop}
      }
    }
  }
  return {contextParamName: null, destructuredCurrentUserNode: null}
}

export function createDiagnostic(
  analysis: ModuleScopeAnalysis,
  node: Node,
  partial: Omit<OutlinerDiagnostic, 'file' | 'line' | 'column' | 'sourceSnippet'>,
): OutlinerDiagnostic {
  const {line, column} = computeLineColumn(analysis.source, node.start)
  return {
    file: analysis.filePath,
    line,
    column,
    sourceSnippet: analysis.source.slice(node.start, Math.min(node.end, node.start + 80)),
    ...partial,
  }
}

export function analyzeSiteClosure(
  site: DetectedValidationSite,
  analysis: ModuleScopeAnalysis,
  options: OutlineModuleOptions,
): SiteAnalysisResult {
  const diagnostics: OutlinerDiagnostic[] = []
  const requiredDeclarationIds = new Set<number>()
  const requiredImportNames = new Set<string>()
  const liftedParams: string[] = []
  const liftedParamSet = new Set<string>()
  let hasHardError = false

  const makeDiagnostic = (node: Node, partial: Parameters<typeof createDiagnostic>[2]) =>
    createDiagnostic(analysis, node, partial)

  const {contextParamName, destructuredCurrentUserNode} = getCallbackSecondParamContextInfo(
    site.callbackNode,
  )
  if (options.warnOnContextCurrentUser && destructuredCurrentUserNode) {
    diagnostics.push(
      makeDiagnostic(destructuredCurrentUserNode, {
        code: 'CONTEXT_CURRENT_USER_ACCESS',
        severity: 'warning',
        bindingName: 'currentUser',
        message: `Validation callback at '${site.fieldPathHint}' reads 'context.currentUser', which may differ or be null during headless server validation.`,
        suggestion:
          'Ensure server validation passes explicit currentUser context or avoid role-dependent rules in merge gates.',
      }),
    )
  }

  const visitedDeclIds = new Set<number>()
  const declQueue: Array<{decl: ModuleDeclarationInfo; isDirectCallback: boolean}> = []

  // Initial target: either inline function expression/arrow, or module identifier
  if (site.callbackNode.type === 'Identifier') {
    const scope = analysis.nodeToScope.get(site.callbackNode) ?? analysis.moduleScope
    const binding = resolveBinding(scope, site.callbackNode.name)
    handleReference(site.callbackNode.name, site.callbackNode, binding, true, scope)
  } else {
    inspectNode(site.callbackNode, true)
  }

  while (declQueue.length > 0) {
    const next = declQueue.shift()!
    if (visitedDeclIds.has(next.decl.id)) {
      continue
    }
    visitedDeclIds.add(next.decl.id)
    inspectNode(next.decl.innerNode, next.isDirectCallback, analysis.moduleScope)
  }

  function inspectNode(
    rootNode: Node,
    isDirectCallback: boolean,
    scopeOverride?: LexicalScope,
  ): void {
    const sub = collectSubtreeReferences(rootNode, analysis, scopeOverride)

    for (const jsx of sub.jsxNodes) {
      hasHardError = true
      diagnostics.push(
        makeDiagnostic(jsx, {
          code: 'JSX_IN_VALIDATION',
          severity: 'error',
          message: `JSX is not allowed inside validation callback '${site.fieldPathHint}'.`,
          suggestion: 'Return plain string or ValidationError messages without JSX elements.',
        }),
      )
    }

    for (const thisNode of sub.capturedThis) {
      hasHardError = true
      diagnostics.push(
        makeDiagnostic(thisNode, {
          code: 'THIS_OR_SUPER_CAPTURE',
          severity: 'error',
          bindingName: 'this',
          message: `Validation callback '${site.fieldPathHint}' captures outer 'this' and cannot be safely outlined.`,
        }),
      )
    }

    for (const argumentsNode of sub.capturedArguments) {
      hasHardError = true
      diagnostics.push(
        makeDiagnostic(argumentsNode, {
          code: 'THIS_OR_SUPER_CAPTURE',
          severity: 'error',
          bindingName: 'arguments',
          message: `Validation callback '${site.fieldPathHint}' reads the 'arguments' of an enclosing function and cannot be safely outlined.`,
          suggestion: 'Name the parameters of the enclosing function and use those instead.',
        }),
      )
    }

    for (const superNode of sub.capturedSuper) {
      hasHardError = true
      diagnostics.push(
        makeDiagnostic(superNode, {
          code: 'THIS_OR_SUPER_CAPTURE',
          severity: 'error',
          bindingName: 'super',
          message: `Validation callback '${site.fieldPathHint}' references 'super' and cannot be safely outlined.`,
        }),
      )
    }

    for (const ma of sub.memberAccesses) {
      const unsafe = findUnsafeAccess(ma)
      if (unsafe) {
        hasHardError = true
        let suggestion = 'Remove DOM/browser globals so validation can run in Node and Workers.'
        if (unsafe.kind === 'unknown-global') {
          suggestion = UNKNOWN_GLOBAL_SUGGESTION
        } else if (unsafe.name === 'globalThis') {
          suggestion =
            "Read the property by name, such as 'globalThis.fetch', instead of passing or aliasing 'globalThis'."
        }
        diagnostics.push(
          makeDiagnostic(ma.node, {
            code: unsafe.kind === 'unknown-global' ? 'IMPURE_CLOSURE_CAPTURE' : 'DOM_GLOBAL_ACCESS',
            severity: 'error',
            bindingName: unsafe.name,
            message: `Validation callback '${site.fieldPathHint}' ${unsafe.reason}.`,
            suggestion,
          }),
        )
      } else if (
        options.warnOnContextCurrentUser &&
        isDirectCallback &&
        contextParamName &&
        ma.objectName === contextParamName &&
        ma.propertyName === 'currentUser'
      ) {
        diagnostics.push(
          makeDiagnostic(ma.node, {
            code: 'CONTEXT_CURRENT_USER_ACCESS',
            severity: 'warning',
            bindingName: `${contextParamName}.currentUser`,
            message: `Validation callback '${site.fieldPathHint}' reads '${contextParamName}.currentUser', which may differ or be null during headless server validation.`,
          }),
        )
      }
    }

    for (const ref of sub.references) {
      // If bound inside the inspected subtree itself, it is local to that subtree
      if (ref.resolvedBinding && isScopeInsideSubtree(ref.resolvedBinding.scope, rootNode)) {
        continue
      }
      handleReference(ref.name, ref.node, ref.resolvedBinding, isDirectCallback, ref.fromScope)
    }
  }

  function handleReference(
    name: string,
    node: Node,
    resolvedBinding: ScopeBinding | null,
    isDirectCallback: boolean,
    _fromScope: LexicalScope,
  ): void {
    // 1. Free / global reference
    if (!resolvedBinding) {
      if (FORBIDDEN_DOM_GLOBALS.has(name)) {
        hasHardError = true
        diagnostics.push(
          makeDiagnostic(node, {
            code: 'DOM_GLOBAL_ACCESS',
            severity: 'error',
            bindingName: name,
            message: `Validation callback '${site.fieldPathHint}' accesses browser/DOM global '${name}'.`,
            suggestion: `Avoid '${name}' inside validation so it executes identically on server and worker runtimes.`,
          }),
        )
        return
      }
      if (isStudioBindingName(name)) {
        hasHardError = true
        diagnostics.push(
          makeDiagnostic(node, {
            code: 'IMPURE_CURRENT_USER_BINDING',
            severity: 'error',
            bindingName: name,
            message: `Validation callback '${site.fieldPathHint}' references Studio runtime binding '${name}'.`,
            suggestion: `Use '(Rule, context) => ...' with explicit validation context or remove Studio session dependencies.`,
          }),
        )
        return
      }
      if (SAFE_PURE_GLOBALS.has(name) || name === 'globalThis') {
        return
      }
      hasHardError = true
      diagnostics.push(
        makeDiagnostic(node, {
          code: 'IMPURE_CLOSURE_CAPTURE',
          severity: 'error',
          bindingName: name,
          message: `Validation callback '${site.fieldPathHint}' ${describeUnknownGlobal(name)}.`,
          suggestion: UNKNOWN_GLOBAL_SUGGESTION,
        }),
      )
      return
    }

    // 2. Module-level import
    if (resolvedBinding.kind === 'import') {
      const impEntry = analysis.importByLocalName.get(name)
      if (!impEntry) return
      const specifier = impEntry.importInfo.source

      if (isStudioBindingName(name) || isStudioBindingName(impEntry.specifier.importedName)) {
        hasHardError = true
        diagnostics.push(
          makeDiagnostic(node, {
            code: 'IMPURE_CURRENT_USER_BINDING',
            severity: 'error',
            bindingName: name,
            message: `Validation callback '${site.fieldPathHint}' imports Studio auth/UI binding '${name}' from '${specifier}'.`,
            suggestion:
              'Pass user/session inputs via validation context instead of importing Studio singletons.',
          }),
        )
        return
      }

      if (isForbiddenUiSpecifier(specifier)) {
        hasHardError = true
        const extraHint =
          specifier === '@portabletext/react'
            ? " Import pure helpers like 'toPlainText' from '@portabletext/toolkit' instead."
            : ''
        diagnostics.push(
          makeDiagnostic(node, {
            code: 'UI_IMPORT_CAPTURE',
            severity: 'error',
            bindingName: name,
            message: `Validation callback '${site.fieldPathHint}' references UI/Studio import '${name}' from '${specifier}'.${extraHint}`,
            suggestion:
              specifier === '@portabletext/react'
                ? "Import pure helpers like 'toPlainText' from '@portabletext/toolkit' instead of '@portabletext/react'."
                : 'Move pure helpers to a UI-free module without React, @sanity/ui, @sanity/icons, sanity, or CSS.',
          }),
        )
        return
      }

      if (isEnvironmentModule(specifier)) {
        hasHardError = true
        diagnostics.push(
          makeDiagnostic(node, {
            code: 'IMPURE_CLOSURE_CAPTURE',
            severity: 'error',
            bindingName: name,
            message: `Validation callback '${site.fieldPathHint}' ${describeUnknownGlobal('process')}.`,
            suggestion: UNKNOWN_GLOBAL_SUGGESTION,
          }),
        )
        return
      }

      if (REACT_HOOK_NAME_RE.test(name)) {
        hasHardError = true
        diagnostics.push(
          makeDiagnostic(node, {
            code: 'UI_IMPORT_CAPTURE',
            severity: 'error',
            bindingName: name,
            message: `Validation callback '${site.fieldPathHint}' calls React/Studio hook '${name}' from '${specifier}'.`,
          }),
        )
        return
      }

      if (!isKnownPureSpecifier(specifier, options.purePackages)) {
        const crossCheck = inspectImportedSymbol(
          analysis.filePath,
          specifier,
          impEntry.specifier.importedName,
          options,
        )
        if (!crossCheck.safe) {
          hasHardError = true
          diagnostics.push(
            makeDiagnostic(node, {
              code: 'TRANSITIVE_UNSAFE_IMPORT',
              severity: 'error',
              bindingName: name,
              message: `Validation callback '${site.fieldPathHint}' transitively depends on UI/DOM via '${name}': ${crossCheck.reason}.`,
              suggestion: 'Separate pure validation logic from React/UI components or DOM helpers.',
            }),
          )
          return
        }
      }

      requiredImportNames.add(name)
      return
    }

    // 3. Module-level declaration in same file
    if (resolvedBinding.kind === 'module-decl') {
      if (isStudioBindingName(name)) {
        hasHardError = true
        diagnostics.push(
          makeDiagnostic(node, {
            code: 'IMPURE_CURRENT_USER_BINDING',
            severity: 'error',
            bindingName: name,
            message: `Validation callback '${site.fieldPathHint}' references module-level Studio binding '${name}'.`,
          }),
        )
        return
      }
      const declInfo = analysis.declarationByName.get(name)
      if (!declInfo) return
      const initCheck = isInitializerCallingUiOrHook(declInfo.innerNode, analysis)
      if (initCheck.impure) {
        hasHardError = true
        diagnostics.push(
          makeDiagnostic(node, {
            code: initCheck.isCurrentUser
              ? 'IMPURE_CURRENT_USER_BINDING'
              : 'IMPURE_MODULE_INITIALIZER',
            severity: 'error',
            bindingName: name,
            message: `Validation callback '${site.fieldPathHint}' depends on module binding '${name}' whose ${initCheck.reason}.`,
          }),
        )
        return
      }
      requiredDeclarationIds.add(declInfo.id)
      if (!visitedDeclIds.has(declInfo.id)) {
        declQueue.push({decl: declInfo, isDirectCallback: false})
      }
      return
    }

    // 4. Local closure variable captured from an enclosing function / block scope
    const enclosingName = resolvedBinding.scope.nameHint
    if (isStudioBindingName(name) || REACT_HOOK_NAME_RE.test(name)) {
      hasHardError = true
      diagnostics.push(
        makeDiagnostic(node, {
          code: 'IMPURE_CURRENT_USER_BINDING',
          severity: 'error',
          bindingName: name,
          enclosingScope: enclosingName,
          message: `Validation callback '${site.fieldPathHint}' captures Studio/React binding '${name}' from '${enclosingName}'.`,
        }),
      )
      return
    }

    const initCheck = isInitializerCallingUiOrHook(resolvedBinding.declNode, analysis, {
      scope: resolvedBinding.scope,
      options,
    })
    if (
      resolvedBinding.scope.isReactComponentLike ||
      /^[A-Z]/.test(enclosingName) ||
      REACT_HOOK_NAME_RE.test(enclosingName) ||
      initCheck.impure
    ) {
      hasHardError = true
      diagnostics.push(
        makeDiagnostic(node, {
          code: initCheck.isCurrentUser ? 'IMPURE_CURRENT_USER_BINDING' : 'IMPURE_CLOSURE_CAPTURE',
          severity: 'error',
          bindingName: name,
          enclosingScope: enclosingName,
          message: `Validation callback '${site.fieldPathHint}' captures React/UI closure variable '${name}' from '${enclosingName}'${initCheck.reason ? ` (${initCheck.reason})` : ''}.`,
          suggestion:
            'Move validation callbacks to module scope or out of React component/hook closures.',
        }),
      )
      return
    }

    if (resolvedBinding.mutated) {
      hasHardError = true
      diagnostics.push(
        makeDiagnostic(node, {
          code: 'IMPURE_CLOSURE_CAPTURE',
          severity: 'error',
          bindingName: name,
          enclosingScope: enclosingName,
          message: `Validation callback '${site.fieldPathHint}' captures mutable variable '${name}' from '${enclosingName}', which cannot be outlined.`,
        }),
      )
      return
    }

    // Check if the captured local binding can be lifted via parameter lifting
    if (options.liftClosureParams && isDirectCallback) {
      if (!liftedParamSet.has(name)) {
        liftedParamSet.add(name)
        liftedParams.push(name)
        diagnostics.push(
          makeDiagnostic(node, {
            code: 'LIFTED_CLOSURE_PARAM',
            severity: 'info',
            bindingName: name,
            enclosingScope: enclosingName,
            message: `Lifted factory closure variable '${name}' from '${enclosingName}' into curried outlined parameter for '${site.fieldPathHint}'.`,
          }),
        )
      }
      return
    }

    hasHardError = true
    diagnostics.push(
      makeDiagnostic(node, {
        code: 'LOCAL_CLOSURE_CAPTURE',
        severity: 'error',
        bindingName: name,
        enclosingScope: enclosingName,
        message: `Validation callback '${site.fieldPathHint}' captures local closure variable '${name}' from enclosing scope '${enclosingName}'.`,
        suggestion:
          'Hoist the value to a module-level constant, read it via schema options, or enable parameter lifting for serializable primitives.',
      }),
    )
  }

  return {
    site,
    extractable: !hasHardError,
    liftedParams,
    requiredDeclarationIds,
    requiredImportNames,
    diagnostics,
  }
}
