import {getBundleDestination} from './getBundleDestination'

export interface BundleUpload {
  filePath: string
  destination: string
}

/**
 * The bucket object of every file of a package's `dist` directory. Throws before anything is
 * uploaded when two files map to the same object, since the later upload would overwrite the
 * earlier one (a nested `…/router.mjs` replacing the public `router.mjs`, for one).
 */
export function getBundleUploads(options: {
  pkg: string
  version: string
  distDir: string
  filePaths: readonly string[]
}): BundleUpload[] {
  const {pkg, version, distDir, filePaths} = options
  const uploads = filePaths.map((filePath) => ({
    filePath,
    destination: getBundleDestination({pkg, version, distDir, filePath}),
  }))
  assertUniqueBundleDestinations(uploads)
  return uploads
}

export function assertUniqueBundleDestinations(uploads: readonly BundleUpload[]): void {
  const seen = new Map<string, string>()
  for (const {filePath, destination} of uploads) {
    const existing = seen.get(destination)
    if (existing !== undefined) {
      throw new Error(`${existing} and ${filePath} would both upload to ${destination}`)
    }
    seen.set(destination, filePath)
  }
}
