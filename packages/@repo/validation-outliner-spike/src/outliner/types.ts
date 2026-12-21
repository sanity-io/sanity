export type DiagnosticSeverity = 'error' | 'warning' | 'info'

export type DiagnosticCode =
  | 'DOM_GLOBAL_ACCESS'
  | 'JSX_IN_VALIDATION'
  | 'UI_IMPORT_CAPTURE'
  | 'IMPURE_CURRENT_USER_BINDING'
  | 'CONTEXT_CURRENT_USER_ACCESS'
  | 'IMPURE_MODULE_INITIALIZER'
  | 'LOCAL_CLOSURE_CAPTURE'
  | 'IMPURE_CLOSURE_CAPTURE'
  | 'THIS_OR_SUPER_CAPTURE'
  | 'LIFTED_CLOSURE_PARAM'
  | 'TRANSITIVE_UNSAFE_IMPORT'

export interface OutlinerDiagnostic {
  code: DiagnosticCode
  severity: DiagnosticSeverity
  file: string
  line: number
  column: number
  bindingName?: string
  enclosingScope?: string
  sourceSnippet?: string
  message: string
  suggestion?: string
}

export type OutlinedSiteKind = 'validation' | 'validation-item' | 'slug-isUnique'

export interface OutlinedSite {
  exportName: string
  kind: OutlinedSiteKind
  fieldPathHint: string
  start: number
  end: number
  replaceStart: number
  replaceEnd: number
  liftedParams: string[]
  freeModuleBindings: string[]
  diagnostics: OutlinerDiagnostic[]
}

export interface OutlineModuleOptions {
  /**
   * When true, simple immutable local variables captured from pure factory functions
   * (e.g. `makeField(maxLen)`) are outlined by parameter lifting:
   * `export const __sanity_val_0 = (maxLen) => (Rule) => ...` and called as `__sanity_val_0(maxLen)`.
   * Defaults to `false` so factory closure captures surface as explicit diagnostics unless opted in.
   */
  liftClosureParams?: boolean
  /**
   * When true, emit an advisory warning when a validation callback accesses `context.currentUser`.
   */
  warnOnContextCurrentUser?: boolean
  /**
   * Additional package specifiers considered safe/pure in validation chunks.
   */
  purePackages?: string[]
  /**
   * Optional file resolver for verifying local relative helper imports (`./helpers`) for transitive UI/DOM imports.
   */
  resolveRelativeFile?: (fromFile: string, specifier: string) => string | undefined
  /**
   * Optional file reader paired with `resolveRelativeFile`.
   */
  readFile?: (filePath: string) => string | undefined
}

export interface OutlineModuleResult {
  filePath: string
  chunkId: string
  changed: boolean
  studioCode: string
  chunkCode: string | null
  validationOnlyCode: string
  sites: OutlinedSite[]
  skippedSites: OutlinedSite[]
  diagnostics: OutlinerDiagnostic[]
  slicedImports: Array<{source: string; names: string[]}>
  slicedDeclarations: string[]
}
