import {defineField, defineType} from '@sanity/types'

/**
 * How long the uniqueness check takes on the server, so that the stamp visibly stays `pending`
 * before it settles.
 */
export const SLOW_CHECK_MS = 3000

const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/

function wait(ms: number, signal?: AbortSignal) {
  return new Promise<void>((resolve, reject) => {
    const timer = setTimeout(resolve, ms)
    signal?.addEventListener('abort', () => {
      clearTimeout(timer)
      reject(signal.reason)
    })
  })
}

/**
 * The schema the shared bundle validates. It imports nothing but `@sanity/types`, so the Studio's
 * worker and the Functions run the same rules without any Studio UI code.
 */
export const serverValidatedArticle = defineType({
  name: 'serverValidatedArticle',
  title: 'Server-validated article',
  type: 'document',
  fields: [
    defineField({
      name: 'title',
      type: 'string',
      validation: (rule) => rule.required().min(3).max(60),
    }),
    defineField({
      name: 'slug',
      type: 'string',
      description: 'Lowercase words separated by dashes. Must be unique among articles.',
      validation: (rule) => [
        rule.required(),
        rule.regex(SLUG_PATTERN, {name: 'slug'}).error('Use lowercase words separated by dashes'),
        rule.custom(async (value, context) => {
          if (typeof value !== 'string' || !SLUG_PATTERN.test(value)) return true
          // Needs a client, so the worker leaves it to the server: it shows as pending until then.
          const client = context.getClient({apiVersion: '2025-02-19'})
          await wait(SLOW_CHECK_MS, context.signal)
          const id = context.document?._id ?? ''
          const publishedId = id.replace(/^drafts\./, '').replace(/^versions\.[^.]+\./, '')
          const duplicates = await client.fetch<number>(
            `count(*[
              _type == $type && slug == $slug &&
              !(_id in [$publishedId, "drafts." + $publishedId]) &&
              !(_id in path("versions.**"))
            ])`,
            {type: 'serverValidatedArticle', slug: value, publishedId},
            {signal: context.signal},
          )
          return duplicates > 0 ? 'Another article already uses this slug' : true
        }),
      ],
    }),
    defineField({
      name: 'contactEmail',
      type: 'string',
      validation: (rule) => rule.email().warning('This does not look like an email address'),
    }),
    defineField({
      name: 'featured',
      type: 'boolean',
      initialValue: false,
    }),
    defineField({
      name: 'summary',
      type: 'text',
      rows: 3,
      validation: (rule) =>
        rule.custom((value, context) => {
          const featured = (context.parent as {featured?: boolean} | undefined)?.featured
          if (!featured) return true
          if (typeof value !== 'string' || value.trim().length < 20) {
            return 'Featured articles need a summary of at least 20 characters'
          }
          return true
        }),
    }),
  ],
})

export const serverValidatedTypes = [serverValidatedArticle]

export const SERVER_VALIDATED_TYPE_NAMES: string[] = serverValidatedTypes.map((type) => type.name)
