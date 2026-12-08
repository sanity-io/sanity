import {type CliConfig} from '@sanity/cli'
import {type SchemaValidationProblemGroup} from '@sanity/types'
import {firstValueFrom, type ObservedValueOf} from 'rxjs'

import {
  type createDefaultIcon,
  type createSchemaForCli,
  type generateStudioManifest,
  type resolveConfig,
} from './_dangerously_use_private_internals_that_do_not_follow_semver/cli'

export type {CliClientOptions, CliConfig} from '@sanity/cli'

export {
  // oxlint-disable-next-line no-deprecated -- deprecated alias of defineCliConfig; removal is a follow-up
  createCliConfig,
  type DefineAppInput,
  defineApplication,
  defineAssetSourceView,
  defineDashboard,
  type DefineMediaLibraryInput,
  definePanelView,
  defineTileView,
  defineWebWorker,
  defineWindowView,
  getCliClient,
  type MediaLibraryField,
  unstable_defineMediaLibrary,
} from '@sanity/cli'
export {getStudioEnvironmentVariables, type StudioEnvVariablesOptions} from '@sanity/cli/_internal'

/**
 * CLI config for a Studio or app.
 *
 * Studio v7 does not load a project-root `_document` component unless
 * `unstable_documentComponent` is `true`. Customize the HTML document through
 * the `vite` option.
 *
 * @beta
 */
export function defineCliConfig(config: CliConfig): CliConfig {
  return {unstable_documentComponent: false, ...config}
}

/**
 * Returns the operations the CLI needs from the Studio to resolve workspaces, compile schemas and
 * generate manifests, so the CLI does not depend on where the underlying functions are exported
 * from inside `sanity`. The CLI internals entry is imported when this is called, so loading
 * `sanity/cli` from `sanity.cli.ts` stays light.
 *
 * @beta
 */
export async function getStudioCliTooling(): Promise<{
  /** Compiles a schema definition. */
  compileSchema: (
    definition: Parameters<typeof createSchemaForCli>[0],
  ) => ReturnType<typeof createSchemaForCli>

  /** Creates the icon used for a workspace or tool that does not define one. */
  createDefaultIcon: (title: string, subtitle: string) => ReturnType<typeof createDefaultIcon>

  /** Generates the studio manifest for resolved workspaces. */
  generateStudioManifest: (
    options: Parameters<typeof generateStudioManifest>[0],
  ) => ReturnType<typeof generateStudioManifest>

  /**
   * Returns the validation problem groups carried by a schema error thrown while resolving or
   * compiling a schema, or `undefined` if `error` is not a schema error.
   */
  getSchemaValidation: (error: unknown) => SchemaValidationProblemGroup[] | undefined

  /** Resolves workspace configs into workspaces. */
  resolveWorkspaces: (
    workspaces: Parameters<typeof resolveConfig>[0],
  ) => Promise<ObservedValueOf<ReturnType<typeof resolveConfig>>>
}> {
  const internals =
    await import('./_dangerously_use_private_internals_that_do_not_follow_semver/cli')

  return {
    compileSchema: (definition) => internals.createSchemaForCli(definition),
    createDefaultIcon: (title, subtitle) => internals.createDefaultIcon(title, subtitle),
    generateStudioManifest: (options) => internals.generateStudioManifest(options),
    getSchemaValidation: (error) =>
      error instanceof internals.SchemaError ? error.schema._validation : undefined,
    resolveWorkspaces: async (workspaces) => {
      const resolved = await firstValueFrom(internals.resolveConfig(workspaces))
      // `@sanity/cli-core` (up to at least 3.18.0) rejects resolved workspaces without
      // `unstable_sources`, and `sanity graphql deploy` in `@sanity/cli` (up to at least 8.37.1)
      // reads the dataset, project and schema from it. A workspace is its single source now.
      return resolved.map((workspace) => ({...workspace, unstable_sources: [workspace]}))
    },
  }
}
