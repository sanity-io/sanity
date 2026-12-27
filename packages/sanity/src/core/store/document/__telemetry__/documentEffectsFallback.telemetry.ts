import {defineEvent} from '@sanity/telemetry'

export const DocumentEffectsFallback = defineEvent<{
  reason: 'apply-failed' | 'not-a-document'
}>({
  name: 'Document Effects Fallback',
  version: 1,
  description:
    "An incoming mutation's effects could not be applied to the stored copy of a document, so it was rebuilt from the mutation, meaning the stored copy had drifted from Content Lake",
})
