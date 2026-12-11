import {describe, expect, it} from 'vitest'

import {getStudioBasePath} from '../getStudioBasePath'

const workspacesAt = (...basePaths: string[]) => basePaths.map((basePath) => ({basePath}))

describe('getStudioBasePath', () => {
  it('is the base path of a single workspace', () => {
    expect(getStudioBasePath(workspacesAt('/studio'))).toBe('/studio')
  })

  it('is empty for a studio served at the root', () => {
    expect(getStudioBasePath(workspacesAt(''))).toBe('')
    expect(getStudioBasePath(workspacesAt('/production', '/staging'))).toBe('')
  })

  it('is the path the workspaces share', () => {
    expect(getStudioBasePath(workspacesAt('/cms/studio/production', '/cms/studio/staging'))).toBe(
      '/cms/studio',
    )
  })

  it('stops at the first segment that differs, even when later segments match', () => {
    expect(getStudioBasePath(workspacesAt('/a/studio', '/b/studio'))).toBe('')
  })

  it('compares segments case-insensitively and keeps the first workspace casing', () => {
    expect(getStudioBasePath(workspacesAt('/Studio/production', '/studio/staging'))).toBe('/Studio')
  })
})
