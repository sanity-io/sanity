import {defineEvent} from '@sanity/telemetry'

/**
 * @internal
 */
export const DocumentURLCopied = defineEvent({
  name: 'Document URL Copied',
  version: 1,
  description: 'User copied document URL to clipboard',
})

/**
 * @internal
 */
export const DocumentIDCopied = defineEvent({
  name: 'Document ID Copied',
  version: 1,
  description: 'User copied document ID to clipboard',
})
