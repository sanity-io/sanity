import {type Schema} from '@sanity/types'

/**
 * Identifies the workspace whose schema failed to compile, so a studio with many
 * workspaces can point at the one that needs fixing.
 *
 * @internal
 */
export interface SchemaErrorContext {
  /** The name of the workspace */
  workspaceName: string
  /** The Sanity project ID */
  projectId: string
  /** The dataset name */
  dataset: string
}

/**
 * Names only the workspace. The message is captured verbatim as the Sentry
 * exception value, so the project ID and dataset stay on `context`, which error
 * reporting does not serialise.
 */
function describeContext(context: SchemaErrorContext): string {
  return ` in workspace "${context.workspaceName}"`
}

/** @internal */
// TODO: consider removing this error in favor of the `ConfigResolutionError`
export class SchemaError extends Error {
  public schema: Schema
  public context?: SchemaErrorContext

  constructor(schema: Schema, context?: SchemaErrorContext) {
    super(`Schema has validation errors${context ? describeContext(context) : ''}`)
    this.schema = schema
    this.context = context
    this.name = 'SchemaError'
  }
}
