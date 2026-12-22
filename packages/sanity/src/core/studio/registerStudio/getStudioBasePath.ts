import {type WorkspaceSummary} from '../../config/types'

/**
 * The path the studio is served under: the base path its workspaces share, such as `/studio` for
 * workspaces at `/studio/production` and `/studio/staging`. Empty when the studio is served at the
 * root.
 *
 * @internal
 */
export function getStudioBasePath(workspaces: Pick<WorkspaceSummary, 'basePath'>[]): string {
  const [first = [], ...rest] = workspaces.map((workspace) =>
    workspace.basePath.split('/').filter(Boolean),
  )

  let length = first.length
  for (const segments of rest) {
    for (let i = 0; i < length; i++) {
      // Workspace routing matches base paths case-insensitively
      if (first[i].toLowerCase() !== segments[i]?.toLowerCase()) {
        length = i
        break
      }
    }
  }
  return length > 0 ? `/${first.slice(0, length).join('/')}` : ''
}
