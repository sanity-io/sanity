import {type Node} from 'oxc-parser'

import {createDiagnostic, type SiteAnalysisResult} from './analyzeClosure'
import {findMention, getChangedBindings} from './changedBindings'
import {isExecutableStatement} from './moduleEvaluation'
import {type ModuleDeclarationInfo, type ModuleScopeAnalysis, type ScopeBinding} from './scope'

interface Chunk {
  declarations: ModuleDeclarationInfo[]
  callbacks: Node[]
}

/** The names of `decl` and of every declaration in the chunk that reaches it. */
function getAccessors(
  decl: ModuleDeclarationInfo,
  chunk: Chunk,
  analysis: ModuleScopeAnalysis,
): ModuleDeclarationInfo[] {
  const accessors = [decl]
  const names = new Set(decl.names)
  let previousCount = 0
  while (previousCount !== accessors.length) {
    previousCount = accessors.length
    for (const other of chunk.declarations) {
      if (accessors.includes(other) || !findMention(other.innerNode, names, analysis)) continue
      accessors.push(other)
      other.names.forEach((name) => names.add(name))
    }
  }
  return accessors
}

// The chunk has its own copy of each declaration it needs. For a value that changes, the copy and
// the original only agree while a single side of the split can reach the value.
function findOutsideAccess(
  decl: ModuleDeclarationInfo,
  chunk: Chunk,
  analysis: ModuleScopeAnalysis,
  changedBindings: Set<ScopeBinding>,
): Node | undefined {
  const isChanged = decl.names.some((name) => {
    const binding = analysis.moduleScope.bindings.get(name)
    return binding && (binding.mutated || changedBindings.has(binding))
  })
  // Setup code that mentions the value may change it in a way that is not recognised above
  const setupCode = analysis.program.body.filter((stmt) => isExecutableStatement(stmt))
  if (!isChanged) {
    const names = new Set(decl.names)
    return setupCode.map((stmt) => findMention(stmt, names, analysis)).find(Boolean)
  }

  const accessors = getAccessors(decl, chunk, analysis)
  const exported = accessors.find((accessor) => accessor.isExported)
  if (exported) return exported.innerNode

  const names = new Set(accessors.flatMap((accessor) => accessor.names))
  const outsideCode = [
    ...setupCode,
    ...analysis.program.body.filter((stmt) => stmt.type === 'ExportDefaultDeclaration'),
    ...analysis.declarations
      .filter((other) => !chunk.declarations.includes(other))
      .map((other) => other.innerNode),
  ]
  return outsideCode
    .map((node) => findMention(node, names, analysis, chunk.callbacks))
    .find(Boolean)
}

/**
 * Leaves callbacks in place when outlining them would split module state in two. Callbacks that only
 * share state with each other are fine, because they end up in the same chunk. That also means one
 * callback that stays behind can hold back others, so this repeats until nothing changes.
 */
export function keepSharedStateInPlace(
  results: SiteAnalysisResult[],
  analysis: ModuleScopeAnalysis,
  changedBindings = getChangedBindings(analysis),
): SiteAnalysisResult[] {
  const outlined = results.filter((result) => result.extractable)
  const chunk: Chunk = {
    declarations: analysis.declarations.filter((decl) =>
      outlined.some((result) => result.requiredDeclarationIds.has(decl.id)),
    ),
    callbacks: outlined.map((result) => result.site.callbackNode),
  }
  const conflicts = new Map<ModuleDeclarationInfo, Node>()
  for (const decl of chunk.declarations) {
    const node = findOutsideAccess(decl, chunk, analysis, changedBindings)
    if (node) conflicts.set(decl, node)
  }
  if (conflicts.size === 0) return results

  const next = results.map((result) => {
    const conflict = [...conflicts].find(([decl]) => result.requiredDeclarationIds.has(decl.id))
    if (!result.extractable || !conflict) return result
    const [decl, node] = conflict
    const name = decl.names[0]
    const diagnostic = createDiagnostic(analysis, node, {
      code: 'IMPURE_MODULE_INITIALIZER',
      severity: 'error',
      bindingName: name,
      message: `Validation callback '${result.site.fieldPathHint}' uses '${name}', which can change and is also used outside the outlined code. The outlined copy would get out of step.`,
      suggestion:
        'Build the value in its declaration, or move it and the code that changes it to a module of their own and import it.',
    })
    return {...result, extractable: false, diagnostics: [...result.diagnostics, diagnostic]}
  })
  return keepSharedStateInPlace(next, analysis, changedBindings)
}
