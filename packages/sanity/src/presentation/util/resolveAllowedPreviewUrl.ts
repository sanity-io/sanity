const ALLOWED_PREVIEW_PROTOCOLS = new Set(['http:', 'https:'])

/**
 * Resolves `previewUrl` against `baseOrigin` and verifies that it uses an
 * `http:` or `https:` protocol and that its origin matches at least one
 * pattern in `allowOrigins`.
 *
 * Returns the resolved `URL` when valid, or `null` otherwise.
 *
 * @internal
 */
export function resolveAllowedPreviewUrl(
  previewUrl: string,
  baseOrigin: string,
  allowOrigins: URLPattern[],
): URL | null {
  try {
    const url = new URL(previewUrl, baseOrigin)
    if (!ALLOWED_PREVIEW_PROTOCOLS.has(url.protocol)) {
      return null
    }
    if (!allowOrigins.some((pattern) => pattern.test(url.origin))) {
      return null
    }
    return url
  } catch {
    return null
  }
}
