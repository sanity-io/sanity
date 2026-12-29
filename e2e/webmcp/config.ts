export const STUDIO_ORIGIN = 'http://localhost:3333'
export const PROJECT_ID = 'ppsg7ml5'
export const DATASET = 'test'

/** The workspace that registers WebMCP tools. */
export const WORKSPACE_PATH = '/test'
/** Same project, dataset and schema, but without the WebMCP plugin. */
export const CONTROL_WORKSPACE_PATH = '/stega'

/** `test` is a shared dataset: the harness only ever writes documents whose ID starts with this. */
export const ID_PREFIX = 'webmcp-poc-'

export const readToken = (): string => {
  const token = process.env.STUDIO_AUTH_TOKEN
  if (!token) {
    throw new Error('Set STUDIO_AUTH_TOKEN to a token for the test-studio project')
  }
  return token
}
