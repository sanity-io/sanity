import {toPlainText} from '@portabletext/toolkit'
import {type PortableTextBlock} from '@sanity/types'

export const FORBIDDEN_TERMS_RE = /\b(?:lorem ipsum|tbd|placeholder)\b/i
export const HANDLE_RE = /^[a-z0-9](?:[a-z0-9-]{1,28}[a-z0-9])?$/
export const EDITORIAL_CODE_RE = /^ED-\d{4}$/

export function hasForbiddenTerm(text: string): boolean {
  return FORBIDDEN_TERMS_RE.test(text)
}

export function validateNoForbiddenTerms(value: unknown): true | string {
  if (typeof value !== 'string') {
    return true
  }
  if (hasForbiddenTerm(value)) {
    return 'Headline contains a forbidden draft placeholder term'
  }
  return true
}

export function extractPortableTextWordCount(blocks: unknown): number {
  if (!Array.isArray(blocks)) {
    return 0
  }
  const plain = toPlainText(blocks as PortableTextBlock[]).trim()
  if (!plain) {
    return 0
  }
  return plain.split(/\s+/).length
}

export async function checkExternalSlugPolicy(slug: string): Promise<boolean> {
  const response = await fetch(
    `https://slug-policy.example.test/check?slug=${encodeURIComponent(slug)}`,
  )
  if (!response.ok) {
    return false
  }
  const payload: unknown = await response.json()
  if (typeof payload === 'object' && payload !== null && 'allowed' in payload) {
    return payload.allowed === true
  }
  return false
}
