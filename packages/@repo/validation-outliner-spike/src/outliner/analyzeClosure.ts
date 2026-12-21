import path from 'node:path'

import {type Node, type Program} from 'oxc-parser'

import {type DetectedValidationSite} from './detectSites'
import {
  computeLineColumn,
  FORBIDDEN_DOM_GLOBALS,
  IMPURE_STUDIO_OR_HOOK_NAMES,
  isForbiddenUiSpecifier,
  isKnownPureSpecifier,
  REACT_HOOK_NAME_RE,
  SAFE_PURE_GLOBALS,
} from './globals'
import {
  analyzeModuleScope,
  collectSubtreeReferences,
  type LexicalScope,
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

function isInitializerCallingUiOrHook(
  declNode: Node,
  analysis: ModuleScopeAnalysis,
  initialScope?: LexicalScope,
): {
  impure: boolean
  reason?: string
  isCurrentUser?: boolean
} {
  // A local binding is lifted by value, so everything that defines it counts: destructuring
  // defaults of a declarator, parameter defaults, and the whole body of a local function or class.
  // Module-level bindings are followed through their own references instead.
  let init: Node | null = null
  if (declNode.type === 'VariableDeclarator') {
    init = initialScope ? declNode : declNode.init
  } else if (initialScope && declNode.type !== 'Identifier') {
    init = declNode
  }
  if (!init) return {impure: false}

  const sub = collectSubtreeReferences(init, analysis, initialScope)
  if (sub.jsxNodes.length > 0) {
    return {impure: true, reason: 'initializer contains JSX'}
  }
  for (const ma of sub.memberAccesses) {
    if (ma.objectName === 'globalThis' && FORBIDDEN_DOM_GLOBALS.has(ma.propertyName)) {
      return {
        impure: true,
        reason: `initializer accesses browser global 'globalThis.${ma.propertyName}'`,
      }
    }
  }
  for (const ref of sub.references) {
    if (!ref.resolvedBinding && FORBIDDEN_DOM_GLOBALS.has(ref.name)) {
      return {impure: true, reason: `initializer accesses browser global '${ref.name}'`}
    }
    if (ref.resolvedBinding?.kind === 'import') {
      const source = analysis.importByLocalName.get(ref.name)?.importInfo.source
      if (source !== undefined && isForbiddenUiSpecifier(source)) {
        return {impure: true, reason: `initializer uses UI import '${ref.name}' from '${source}'`}
      }
    }
    if (ref.name === 'currentUser' || IMPURE_STUDIO_OR_HOOK_NAMES.has(ref.name)) {
      return {
        impure: true,
        reason: `initializer calls or captures Studio/React binding '${ref.name}'`,
        isCurrentUser:
          ref.name === 'currentUser' ||
          ref.name === 'useCurrentUser' ||
          ref.name === 'getStudioCurrentUser',
      }
    }
    if (REACT_HOOK_NAME_RE.test(ref.name)) {
      return {
        impure: true,
        reason: `initializer calls React hook '${ref.name}'`,
      }
    }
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

const SOURCE_FILE_EXTENSIONS = ['.ts', '.tsx', '.mts', '.cts', '.js', '.jsx', '.mjs', '.cjs']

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
  const candidates = [
    rawTarget,
    ...SOURCE_FILE_EXTENSIONS.map((ext) => `${rawTarget}${ext}`),
    ...SOURCE_FILE_EXTENSIONS.map((ext) => path.join(rawTarget, `index${ext}`)),
  ]
  return candidates.find((candidate) => readFile(candidate) !== undefined) ?? rawTarget
}

type InspectedNode = Pick<ModuleDeclarationInfo, 'id' | 'innerNode'>

type ExportRedirect =
  | {kind: 'source'; source: string; importedName: string}
  | {kind: 'local'; localName: string}
  | {kind: 'node'; node: Node}

function moduleExportNameToString(name: {type: string; name?: string; value?: unknown}): string {
  return name.type === 'Literal' ? String(name.value) : (name.name ?? '')
}

function collectExportRedirects(program: Program, requestedName: string): ExportRedirect[] {
  const redirects: ExportRedirect[] = []
  const wants = (exportedName: string) => requestedName === '*' || exportedName === requestedName

  for (const stmt of program.body) {
    if (stmt.type === 'ExportNamedDeclaration') {
      if (stmt.declaration || stmt.exportKind === 'type') continue
      for (const spec of stmt.specifiers) {
        if (spec.exportKind === 'type') continue
        if (!wants(moduleExportNameToString(spec.exported))) continue
        const localName = moduleExportNameToString(spec.local)
        redirects.push(
          stmt.source
            ? {kind: 'source', source: stmt.source.value, importedName: localName}
            : {kind: 'local', localName},
        )
      }
    } else if (stmt.type === 'ExportAllDeclaration') {
      if (stmt.exportKind === 'type') continue
      if (stmt.exported) {
        if (wants(moduleExportNameToString(stmt.exported))) {
          redirects.push({kind: 'source', source: stmt.source.value, importedName: '*'})
        }
      } else if (requestedName !== 'default') {
        redirects.push({kind: 'source', source: stmt.source.value, importedName: requestedName})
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

function inspectImportedRelativeSymbol(
  fromFile: string,
  specifier: string,
  importedName: string,
  options: OutlineModuleOptions,
  visited = new Set<string>(),
  inspectWholeModule = false,
): {safe: boolean; reason?: string} {
  const readFile = options.readFile
  if (!readFile) {
    return {safe: true}
  }
  const resolved = options.resolveRelativeFile
    ? options.resolveRelativeFile(fromFile, specifier)
    : defaultResolveRelativeFile(fromFile, specifier, readFile)
  if (!resolved) {
    return {safe: true}
  }
  const visitKey = `${resolved}#${inspectWholeModule ? '<module>' : importedName}`
  if (visited.has(visitKey)) {
    return {safe: true}
  }
  visited.add(visitKey)

  const content = readFile(resolved)
  if (content === undefined) {
    return {safe: true}
  }

  const targetAnalysis = analyzeModuleScope(resolved, content)

  for (const imp of targetAnalysis.imports) {
    if (!imp.isSideEffectOnly) continue
    if (isForbiddenUiSpecifier(imp.source)) {
      return {
        safe: false,
        reason: `'${specifier}' has side-effect UI/CSS import '${imp.source}'`,
      }
    }
    // A relative side-effect import runs the whole module, not one export
    if (imp.source.startsWith('.')) {
      const nested = inspectImportedRelativeSymbol(
        resolved,
        imp.source,
        '*',
        options,
        visited,
        true,
      )
      if (!nested.safe) return nested
    }
  }

  // Locate target declaration matching `importedName` (or inspect all exports for namespace `*`)
  const candidateDecls: InspectedNode[] = []
  let pseudoId = -1
  if (inspectWholeModule) {
    candidateDecls.push({id: pseudoId--, innerNode: targetAnalysis.program})
  } else if (importedName === '*') {
    candidateDecls.push(...targetAnalysis.declarations.filter((d) => d.isExported))
  } else {
    for (const decl of targetAnalysis.declarations) {
      if (decl.exportNames.includes(importedName) || decl.names.includes(importedName)) {
        candidateDecls.push(decl)
      }
    }
  }

  // Follow exports that are not declarations of the same name: `export {a as b} from './x'`,
  // `export * from './x'`, `export {a as b}` of a local or imported binding, `export default a`.
  for (const redirect of collectExportRedirects(targetAnalysis.program, importedName)) {
    if (redirect.kind === 'node') {
      candidateDecls.push({id: pseudoId--, innerNode: redirect.node})
      continue
    }
    if (redirect.kind === 'source') {
      if (isForbiddenUiSpecifier(redirect.source)) {
        return {
          safe: false,
          reason: `'${specifier}' re-exports from UI module '${redirect.source}'`,
        }
      }
      if (redirect.source.startsWith('.')) {
        const nested = inspectImportedRelativeSymbol(
          resolved,
          redirect.source,
          redirect.importedName,
          options,
          visited,
        )
        if (!nested.safe) return nested
      }
      continue
    }

    const localDecl = targetAnalysis.declarationByName.get(redirect.localName)
    if (localDecl) {
      candidateDecls.push(localDecl)
      continue
    }
    const localImport = targetAnalysis.importByLocalName.get(redirect.localName)
    if (localImport) {
      const importSource = localImport.importInfo.source
      if (isForbiddenUiSpecifier(importSource)) {
        return {
          safe: false,
          reason: `'${specifier}' re-exports '${redirect.localName}' from UI module '${importSource}'`,
        }
      }
      if (importSource.startsWith('.')) {
        const nested = inspectImportedRelativeSymbol(
          resolved,
          importSource,
          localImport.specifier.importedName,
          options,
          visited,
        )
        if (!nested.safe) return nested
      }
    }
  }

  if (candidateDecls.length === 0) {
    return {safe: true}
  }

  const checkedDeclIds = new Set<number>()
  const queue = [...candidateDecls]
  while (queue.length > 0) {
    const decl = queue.shift()!
    if (checkedDeclIds.has(decl.id)) continue
    checkedDeclIds.add(decl.id)

    const sub = collectSubtreeReferences(decl.innerNode, targetAnalysis, targetAnalysis.moduleScope)
    if (sub.jsxNodes.length > 0) {
      return {safe: false, reason: `'${importedName}' in '${specifier}' contains JSX`}
    }
    for (const ma of sub.memberAccesses) {
      if (ma.objectName === 'globalThis' && FORBIDDEN_DOM_GLOBALS.has(ma.propertyName)) {
        return {
          safe: false,
          reason: `'${importedName}' in '${specifier}' accesses DOM global 'globalThis.${ma.propertyName}'`,
        }
      }
    }
    for (const ref of sub.references) {
      if (!ref.resolvedBinding) {
        if (FORBIDDEN_DOM_GLOBALS.has(ref.name)) {
          return {
            safe: false,
            reason: `'${importedName}' in '${specifier}' accesses DOM global '${ref.name}'`,
          }
        }
        if (ref.name === 'currentUser' || IMPURE_STUDIO_OR_HOOK_NAMES.has(ref.name)) {
          return {
            safe: false,
            reason: `'${importedName}' in '${specifier}' uses Studio/React binding '${ref.name}'`,
          }
        }
        continue
      }
      if (ref.resolvedBinding.kind === 'import') {
        const impEntry = targetAnalysis.importByLocalName.get(ref.name)
        if (!impEntry) continue
        if (isForbiddenUiSpecifier(impEntry.importInfo.source)) {
          return {
            safe: false,
            reason: `'${importedName}' in '${specifier}' imports '${impEntry.importInfo.source}'`,
          }
        }
        if (
          ref.name === 'currentUser' ||
          IMPURE_STUDIO_OR_HOOK_NAMES.has(ref.name) ||
          REACT_HOOK_NAME_RE.test(ref.name)
        ) {
          return {
            safe: false,
            reason: `'${importedName}' in '${specifier}' uses '${ref.name}' from '${impEntry.importInfo.source}'`,
          }
        }
        if (impEntry.importInfo.source.startsWith('.')) {
          const nested = inspectImportedRelativeSymbol(
            resolved,
            impEntry.importInfo.source,
            impEntry.specifier.importedName,
            options,
            visited,
          )
          if (!nested.safe) return nested
        }
      } else if (ref.resolvedBinding.kind === 'module-decl') {
        const nextDecl = targetAnalysis.declarationByName.get(ref.name)
        if (nextDecl && !checkedDeclIds.has(nextDecl.id)) {
          queue.push(nextDecl)
        }
      }
    }
  }

  return {safe: true}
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

  const makeDiagnostic = (
    node: Node,
    partial: Omit<OutlinerDiagnostic, 'file' | 'line' | 'column' | 'sourceSnippet'>,
  ): OutlinerDiagnostic => {
    const pos = computeLineColumn(analysis.source, node.start)
    const snippet = analysis.source.slice(node.start, Math.min(node.end, node.start + 80))
    return {
      file: analysis.filePath,
      line: pos.line,
      column: pos.column,
      sourceSnippet: snippet,
      ...partial,
    }
  }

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
      if (ma.objectName === 'globalThis' && FORBIDDEN_DOM_GLOBALS.has(ma.propertyName)) {
        hasHardError = true
        diagnostics.push(
          makeDiagnostic(ma.node, {
            code: 'DOM_GLOBAL_ACCESS',
            severity: 'error',
            bindingName: `globalThis.${ma.propertyName}`,
            message: `Validation callback '${site.fieldPathHint}' accesses browser global 'globalThis.${ma.propertyName}'.`,
            suggestion: 'Remove DOM/browser globals so validation can run in Node and Workers.',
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
      if (name === 'currentUser' || IMPURE_STUDIO_OR_HOOK_NAMES.has(name)) {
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
          message: `Validation callback '${site.fieldPathHint}' references undeclared global '${name}' that cannot be guaranteed pure.`,
        }),
      )
      return
    }

    // 2. Module-level import
    if (resolvedBinding.kind === 'import') {
      const impEntry = analysis.importByLocalName.get(name)
      if (!impEntry) return
      const specifier = impEntry.importInfo.source

      if (name === 'currentUser' || IMPURE_STUDIO_OR_HOOK_NAMES.has(name)) {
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

      if (!isKnownPureSpecifier(specifier, options.purePackages) && specifier.startsWith('.')) {
        const crossCheck = inspectImportedRelativeSymbol(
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
      if (name === 'currentUser' || IMPURE_STUDIO_OR_HOOK_NAMES.has(name)) {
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
    if (
      name === 'currentUser' ||
      IMPURE_STUDIO_OR_HOOK_NAMES.has(name) ||
      REACT_HOOK_NAME_RE.test(name)
    ) {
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

    const initCheck = isInitializerCallingUiOrHook(
      resolvedBinding.declNode,
      analysis,
      resolvedBinding.scope,
    )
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
