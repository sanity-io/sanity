/**
 * Private internals of `sanity` that only the CLI uses: resolving workspaces, compiling schemas
 * and generating studio manifests.
 *
 * Every export can change or disappear in any release, including patch releases, without notice,
 * without a deprecation period and without being mentioned in the changelog. The contract of
 * `sanity/_dangerously_use_private_internals_that_do_not_follow_semver` applies here too.
 */

export {createDefaultIcon} from '../../core/config/createDefaultIcon'
export {resolveConfig} from '../../core/config/resolveConfig'
export {SchemaError} from '../../core/config/SchemaError'
export {createSchema as createSchemaForCli} from '../../core/schema/createSchema'
export {generateStudioManifest} from '../../core/studio/manifest/generateStudioManifest'
export {type StudioManifest} from '../../core/studio/manifest/types'
