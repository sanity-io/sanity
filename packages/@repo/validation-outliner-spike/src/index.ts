export {analyzeSiteClosure, type SiteAnalysisResult} from './outliner/analyzeClosure'
export {type DetectedValidationSite, detectValidationSites} from './outliner/detectSites'
export {
  computeLineColumn,
  FORBIDDEN_DOM_GLOBALS,
  IMPURE_STUDIO_OR_HOOK_NAMES,
  isForbiddenUiSpecifier,
  isKnownPureSpecifier,
  SAFE_PURE_GLOBALS,
} from './outliner/globals'
export {outlineModule, VALIDATION_CHUNK_SUFFIX} from './outliner/outlineModule'
export {buildValidationOnlySchemaCode} from './outliner/schemaSkeleton'
export {
  analyzeModuleScope,
  collectSubtreeReferences,
  type LexicalScope,
  type ModuleDeclarationInfo,
  type ModuleScopeAnalysis,
} from './outliner/scope'
export {stripTypesFromSlice} from './outliner/stripTypes'
export type {
  DiagnosticCode,
  DiagnosticSeverity,
  OutlinedSite,
  OutlinedSiteKind,
  OutlinerDiagnostic,
  OutlineModuleOptions,
  OutlineModuleResult,
} from './outliner/types'
export {
  auditBundlePurity,
  type BuildStudioTargetOptions,
  buildStudioTarget,
  type BuildValidationOnlyTargetOptions,
  buildValidationOnlyTarget,
  type PurityAuditResult,
  type NotEvaluatedEntry,
  type StudioTargetBuildResult,
  type ValidationOnlyBuildResult,
} from './rolldown/buildTargets'
export {
  createOutlinerDiskOptions,
  sanityValidationOutlinerPlugin,
  type SanityValidationOutlinerPluginOptions,
  VALIDATION_SCHEMA_SUFFIX,
  type ValidationManifest,
  type ValidationManifestEntry,
} from './rolldown/plugin'
export {createSourceFileResolver} from './rolldown/resolve'
export {generateWorkerRunnerCode} from './runtime/workerEntryTemplate'
export {
  type WorkerValidateOptions,
  type WorkerValidationClient,
  type WorkerValidationResult,
  ValidationWorkerProxy,
} from './runtime/workerProxy'
