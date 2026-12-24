import {fileURLToPath} from 'node:url'

import {type Plugin} from 'vite'

import {
  sanityValidationOutlinerPlugin,
  VALIDATION_CHUNK_SUFFIX,
  VALIDATION_SCHEMA_SUFFIX,
} from '../../../packages/@repo/validation-outliner-spike/src/index'

const schemaEntry = fileURLToPath(new URL('./schema/index.ts', import.meta.url))
const schemaRootDir = fileURLToPath(new URL('./schema', import.meta.url))

function isOutlined(id: string | undefined): id is string {
  return (
    id !== undefined &&
    (id.endsWith(VALIDATION_SCHEMA_SUFFIX) || id.endsWith(VALIDATION_CHUNK_SUFFIX))
  )
}

function getHandler<Hook extends (...args: never[]) => unknown>(
  hook: Hook | {handler: Hook} | undefined,
): Hook {
  if (!hook) throw new Error('The outliner has no such hook')
  return typeof hook === 'function' ? hook : hook.handler
}

/**
 * Serves `./schema/index.ts?sanity-validation-schema`: the schema with its rules outlined and its
 * Studio code removed. Every other module is left as it is, so the Studio's main thread runs the
 * schema files as written. The build fails when a rule cannot run without the Studio.
 */
export function outlinedSchemaPlugin(): Plugin {
  const createOutliner = () =>
    sanityValidationOutlinerPlugin({mode: 'studio', schemaEntry, schemaRootDir})
  let outliner = createOutliner()

  return {
    name: 'outlined-validation-schema',
    enforce: 'pre',
    resolveId(source, importer, options) {
      if (!isOutlined(source) && !isOutlined(importer)) return null
      const kind = options.kind ?? 'import-statement'
      return getHandler(outliner.resolveId).call(this, source, importer, {...options, kind})
    },
    async load(id, options) {
      return isOutlined(id) ? await getHandler(outliner.load).call(this, id, options) : null
    },
    // The outliner caches its result for each file
    watchChange(id) {
      if (id.startsWith(schemaRootDir)) outliner = createOutliner()
    },
  }
}
