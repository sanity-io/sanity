import {defineValidationModule} from '../../../src/runtime'
import {
  hasBalancedPortableTextCallouts,
  isSlugUniqueInDataset,
  SLUG_REGEX,
} from './shared/validators'

export const articleValidation = defineValidationModule({
  type: 'article',
  // Document-level cross-field rule (`context.document` / targeted paths)
  validation: (Rule) =>
    Rule.custom((doc) => {
      const record = doc as {featured?: boolean; summary?: string} | undefined
      if (record?.featured && (!record.summary || record.summary.trim().length === 0)) {
        return {
          message: 'Featured articles must include a summary',
          path: ['summary'],
        }
      }
      return true
    }),
  fields: {
    'title': (Rule) => [
      Rule.required().min(5).max(80),
      Rule.custom((val) =>
        typeof val === 'string' && val.includes('TODO') ? 'Headline still contains "TODO"' : true,
      ).warning(),
    ],
    'slug': {
      validation: (Rule) =>
        Rule.required().custom((val) => {
          const current = (val as {current?: string} | undefined)?.current
          if (!current) return 'Slug current value is required'
          return SLUG_REGEX.test(current) ? true : 'Slug must match lowercase kebab-case'
        }),
      isUnique: isSlugUniqueInDataset,
    },
    'summary': (Rule) => Rule.max(200).info('Keep article summaries concise (<= 200 chars)'),
    'readingTimeMinutes': (Rule) => Rule.required().integer().positive().min(1).max(60),
    'rating': (Rule) => Rule.precision(1).min(0).max(5),
    'status': (Rule) => Rule.required(),
    'publishDate': (Rule) => Rule.min('2024-01-01'),
    'publishedAt': (Rule) =>
      Rule.custom((val, context) => {
        const doc = context.document as {status?: string} | undefined
        if (doc?.status === 'published' && !val) {
          return 'publishedAt timestamp is required when status is published'
        }
        return true
      }),
    // Cross-field sibling comparison using `Rule.valueOfField` + `context.parent`
    'publishWindow.start': (Rule) => Rule.required(),
    'publishWindow.end': (Rule) => [
      Rule.required().min(Rule.valueOfField('start')),
      Rule.custom((endVal, context) => {
        const parent = context.parent as {start?: string} | undefined
        if (parent?.start && typeof endVal === 'string' && endVal.localeCompare(parent.start) < 0) {
          return 'Window end cannot be earlier than start'
        }
        return true
      }).warning(),
    ],
    // `Rule.fields` + `Rule.either` + built-in string/regex/email/uri rules
    'contact': (Rule) =>
      Rule.fields({
        email: (r) => r.required().email(),
        backupHandle: (r) =>
          r.either([
            r.regex(/^@[a-z0-9_]{2,20}$/, {name: 'socialHandle'}),
            r.uri({scheme: ['https']}),
          ]),
      }),
    // Async GROQ validation via `context.getClient` checking referenced author state
    'author': (Rule) =>
      Rule.required().custom(async (ref, context) => {
        const refId = (ref as {_ref?: string} | undefined)?._ref
        if (!refId) return true
        const client = context.getClient({apiVersion: '2025-02-19'})
        const authorDoc = await client.fetch<{verified?: boolean; role?: string} | null>(
          `*[_id == $id][0]{verified, role}`,
          {id: refId},
        )
        if (!authorDoc) return true
        if (!authorDoc.verified) {
          return 'Referenced author must be verified before attaching to an article'
        }
        return true
      }),
    // Reusable named object field (`seoFields` owns its child field validations)
    'seo': (Rule) => Rule.required(),
    // Primitive & object array member rules
    'tags[string]': (Rule) =>
      Rule.min(2)
        .max(24)
        .regex(/^[a-z0-9-]+$/),
    'tags': (Rule) => Rule.min(1).max(8).unique(),
    // Portable Text field + deep path rules for annotations (`@link`) & inline objects (`[callout]`)
    'body': (Rule) =>
      Rule.required().custom((blocks) => {
        const result = hasBalancedPortableTextCallouts(blocks)
        if (!result.valid) {
          return {
            message: 'Article body cannot contain more than 2 inline callouts',
            path: result.offendingKey ? [{_key: result.offendingKey}] : [],
          }
        }
        if (Array.isArray(blocks)) {
          for (const block of blocks) {
            if (typeof block !== 'object' || block === null) continue
            const pt = block as {_type?: string; _key?: string; children?: Array<{text?: string}>}
            if (
              pt._type === 'block' &&
              Array.isArray(pt.children) &&
              pt.children.some(
                (span) => typeof span.text === 'string' && span.text.includes('BANNED_PHRASE'),
              )
            ) {
              return {
                message: 'Portable Text contains prohibited phrase',
                path: pt._key ? [{_key: pt._key}] : [],
              }
            }
          }
        }
        return true
      }),
    'body[block]@link.href': (Rule) =>
      Rule.required().uri({
        scheme: ['https', 'http', 'mailto'],
        allowRelative: false,
      }),
    'body[block][callout].message': (Rule) => Rule.required().min(5).max(160),
    'body[figure].caption': (Rule) => Rule.required().min(4),
    // External async HTTP check (`fetch`) with pass, failure, and 500 -> incomplete coverage
    'verificationUrl': (Rule) =>
      Rule.uri({scheme: ['http', 'https']}).custom(async (url, context) => {
        if (typeof url !== 'string' || !url) return true
        const response = await fetch(url, {
          method: 'GET',
          signal: context.signal,
        })
        if (!response.ok) {
          throw new Error(`Verification endpoint returned HTTP ${response.status}`)
        }
        const payload = (await response.json()) as {valid?: boolean; reason?: string}
        if (!payload.valid) {
          return payload.reason ?? 'External verification rejected this document'
        }
        return true
      }),
  },
})
