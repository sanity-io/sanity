/**
 * The studio token must never reach a log, a report, an error message or a file. Every string
 * the harness prints or writes from a browser context goes through `redact()`.
 */
const secrets = new Set<string>()

export function registerSecret(value: string | undefined): void {
  if (!value) return
  secrets.add(value)
  secrets.add(encodeURIComponent(value))
}

const TOKEN_FRAGMENT = /([#&?]token=)[^&\s'"]+/g

export function redact(text: string): string {
  let out = text.replace(TOKEN_FRAGMENT, '$1[REDACTED]')
  for (const secret of secrets) {
    if (secret.length >= 8) out = out.split(secret).join('[REDACTED]')
  }
  return out
}

export function redactError(error: unknown): Error {
  if (error instanceof Error) {
    const clean = new Error(redact(error.message))
    clean.name = error.name
    clean.stack = error.stack ? redact(error.stack) : undefined
    return clean
  }
  return new Error(redact(String(error)))
}
