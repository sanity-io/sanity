export type ExtractionTechnique =
  | 'baseline'
  | 'treeshake-vanilla'
  | 'treeshake-headless-sanity'
  | 'stub-imports'
  | 'ast-prune'

export type ExtractionTarget =
  | {
      kind: 'types'
      entryFiles: Array<{path: string; exportName?: string}>
    }
  | {
      kind: 'config'
      configFile: string
      workspace?: string
    }

export type BundleMode = 'schema-only' | 'standalone'

export type ExtractionDiagnosticSeverity = 'error' | 'warning'

export type ExtractionDiagnosticCode =
  | 'UNSUPPORTED_CURRENT_USER'
  | 'BROWSER_GLOBAL_IN_VALIDATION'
  | 'VALIDATION_CONTAINS_JSX'
  | 'FORBIDDEN_MODULE_RETAINED'
  | 'FORBIDDEN_SANITY_IMPORT'
  | 'UNRESOLVED_SCHEMA_OR_PARSE'

export interface ExtractionDiagnostic {
  code: ExtractionDiagnosticCode
  severity: ExtractionDiagnosticSeverity
  message: string
  file: string
  detail?: string
}

export interface ExtractionResult {
  technique: ExtractionTechnique
  bundleMode: BundleMode
  code: string
  bytes: number
  gzipBytes: number
  durationMs: number
  retainedModules: string[]
  userRetainedModules: string[]
  forbiddenModules: string[]
  diagnostics: ExtractionDiagnostic[]
  prunedPropertiesCount: number
  prunedImportsCount: number
}
