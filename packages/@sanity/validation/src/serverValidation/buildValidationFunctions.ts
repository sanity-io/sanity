import {createHash} from 'node:crypto'
import {mkdir, rm, writeFile} from 'node:fs/promises'
import {isBuiltin} from 'node:module'
import path from 'node:path'
import {fileURLToPath} from 'node:url'

import {type OutputChunk, type Plugin, rolldown} from 'rolldown'

// A relative import, because that package depends on this one
import {assertLoadsOutsideBrowser} from '../../../../@repo/validation-outliner-spike/src/rolldown/loadCheck'
import {
  sanityValidationOutlinerPlugin,
  VIRTUAL_VALIDATION_ENTRY,
} from '../../../../@repo/validation-outliner-spike/src/rolldown/plugin'
import {RESOLVE_OPTIONS} from '../../../../@repo/validation-outliner-spike/src/rolldown/resolve'

const FUNCTION_ENTRY = '\0sanity-validation-function'
const SCHEMA_VERSION_TOKEN = '__SANITY_VALIDATION_SCHEMA_VERSION__'

const FUNCTIONS = {
  'validate-on-write': `import {createServerValidator, createValidateOnWriteHandler} from '@sanity/validation/functions'
import {schemaTypes} from '${VIRTUAL_VALIDATION_ENTRY}'
export const handler = createValidateOnWriteHandler(createServerValidator({types: schemaTypes}))
`,
  'validate-on-demand': `import {createServerValidator, createValidateOnDemandHandler} from '@sanity/validation/functions'
import {schemaTypes} from '${VIRTUAL_VALIDATION_ENTRY}'
export const handler = createValidateOnDemandHandler(createServerValidator({types: schemaTypes}), '${SCHEMA_VERSION_TOKEN}')
`,
}

/** @beta */
export interface BuildValidationFunctionsOptions {
  /** The module that exports the schema types, as `schemaTypes` or as its default export. */
  schema: string
  /** Gets one folder per Function, `validate-on-write` and `validate-on-demand`. */
  outDir: string
  /** The folder with all of the schema's own files. By default the folder that `schema` is in. */
  schemaRootDir?: string
}

/** @beta */
export interface BuildValidationFunctionsResult {
  /** The version `validate-on-demand` reports. It changes with the rules and the validation engine. */
  schemaVersion: string
  /** The folder of each Function, for its `src` in the Blueprint. */
  functions: {'validate-on-write': string; 'validate-on-demand': string}
}

/**
 * Provides the Function's code, and lets it and the outliner's entry import the packages of this one:
 * a project that installs it with pnpm cannot import them itself.
 */
function functionEntryPlugin(code: string): Plugin {
  const ownFile = fileURLToPath(import.meta.url)
  return {
    name: 'sanity-validation-function',
    async resolveId(source, importer) {
      if (source === FUNCTION_ENTRY) return FUNCTION_ENTRY
      const isGenerated =
        importer === FUNCTION_ENTRY || importer?.endsWith(VIRTUAL_VALIDATION_ENTRY)
      if (!isGenerated || !source.startsWith('@sanity/')) return null
      return this.resolve(source, ownFile, {skipSelf: true})
    },
    load(id) {
      return id === FUNCTION_ENTRY ? {code, moduleType: 'js'} : null
    },
  }
}

async function bundleFunction(
  code: string,
  {schema, schemaRootDir}: {schema: string; schemaRootDir: string},
): Promise<string> {
  const bundle = await rolldown({
    input: {index: FUNCTION_ENTRY},
    platform: 'node',
    resolve: {...RESOLVE_OPTIONS, conditionNames: ['node', ...RESOLVE_OPTIONS.conditionNames]},
    plugins: [
      functionEntryPlugin(code),
      sanityValidationOutlinerPlugin({
        mode: 'validation-only',
        schemaEntry: schema,
        schemaRootDir,
        packageAnchorDir: schemaRootDir,
      }),
    ],
  })
  try {
    const {output} = await bundle.generate({format: 'esm', codeSplitting: false})
    const chunk = output.find((item): item is OutputChunk => item.type === 'chunk')!
    // A deploy uploads the folder as it is, so nothing can be left for it to install
    const missing = [...chunk.imports, ...chunk.dynamicImports].filter((id) => !isBuiltin(id))
    if (missing.length > 0) {
      throw new Error(`The schema imports packages that cannot be found: ${missing.join(', ')}`)
    }
    return chunk.code
  } finally {
    await bundle.close()
  }
}

/** The bundler's comments have file paths, which differ between machines. */
function getSchemaVersion(code: string): string {
  const content = code.replace(/^\/\/#(?:end)?region.*$/gm, '')
  return `sv_${createHash('sha256').update(content).digest('hex').slice(0, 12)}`
}

/**
 * Builds the Functions that validate documents with the rules in a Studio's schema, for a Blueprint to
 * deploy. Custom validators are taken out of the schema files together with what they use, and the
 * Studio's components are left behind. The build fails if a rule cannot run without the Studio.
 *
 * Needs `rolldown` and `oxc-parser`.
 *
 * @beta
 */
export async function buildValidationFunctions(
  options: BuildValidationFunctionsOptions,
): Promise<BuildValidationFunctionsResult> {
  const schema = path.resolve(options.schema)
  const schemaRootDir = path.resolve(options.schemaRootDir ?? path.dirname(schema))

  async function build(name: keyof typeof FUNCTIONS) {
    const code = await bundleFunction(FUNCTIONS[name], {schema, schemaRootDir})
    const schemaVersion = getSchemaVersion(code)
    const dir = path.resolve(options.outDir, name)
    const files = [
      {fileName: 'index.js', code: code.replaceAll(SCHEMA_VERSION_TOKEN, schemaVersion)},
      {fileName: 'package.json', code: `${JSON.stringify({type: 'module', main: 'index.js'})}\n`},
    ]
    await rm(dir, {recursive: true, force: true})
    await mkdir(dir, {recursive: true})
    await Promise.all(files.map((file) => writeFile(path.join(dir, file.fileName), file.code)))
    await assertLoadsOutsideBrowser(`${name} Function`, 'index.js', files, dir)
    return {dir, schemaVersion}
  }

  const [onWrite, onDemand] = await Promise.all([
    build('validate-on-write'),
    build('validate-on-demand'),
  ])
  return {
    schemaVersion: onDemand.schemaVersion,
    functions: {'validate-on-write': onWrite.dir, 'validate-on-demand': onDemand.dir},
  }
}
