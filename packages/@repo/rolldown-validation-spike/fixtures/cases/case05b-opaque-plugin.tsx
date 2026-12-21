import {Card} from '@sanity/ui'

// Simulates an opaque prebundled CJS/minified third-party plugin where AST pruning is skipped
// and the plugin unconditionally evaluates UI helpers at definePlugin time.
export function opaqueThirdPartyPlugin() {
  const widget = <Card>Opaque plugin UI</Card>
  return {
    name: 'opaque-third-party-plugin',
    schema: {
      types: [
        {
          name: 'opaqueNote',
          type: 'document',
          fields: [
            {
              name: 'label',
              type: 'string',
              components: {input: () => widget},
              validation: (Rule: {required: () => unknown}) => Rule.required(),
            },
          ],
        },
      ],
    },
  }
}
