import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import {fileURLToPath} from 'node:url'

import {type DocumentValidationResult} from '@sanity/validation'
import {afterAll, describe, expect, test} from 'vitest'

import {outlineModule} from '../src/outliner/outlineModule'
import {buildStudioTarget, buildValidationOnlyTarget} from '../src/rolldown/buildTargets'
import {ValidationWorkerProxy} from '../src/runtime/workerProxy'

const PKG_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const tempDirs: string[] = []

afterAll(() => {
  for (const dir of tempDirs) fs.rmSync(dir, {recursive: true, force: true})
})

const INPUT = `
  import {Card} from '@sanity/ui'
  export const Input = () => <Card />
`
const PURE_HELPER = `export const getMessage = () => 'from the helper'\n`
const BROWSER_HELPER = `export const getMessage = () => window.name\n`

/** Writes a project whose schema imports a helper and a component with the given specifiers. */
function writeProject(helperSpecifier: string, inputSpecifier: string, helper: string) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'outliner-resolution-'))
  tempDirs.push(dir)
  const files: Record<string, string> = {
    'package.json': JSON.stringify({type: 'module', imports: {'#lib/*': './lib/*'}}),
    'tsconfig.json': JSON.stringify({compilerOptions: {paths: {'@/*': ['./*']}}}),
    'lib/helper.ts': helper,
    'lib/Input.tsx': INPUT,
    'schema/index.ts': `
      import {getMessage} from '${helperSpecifier}'
      import {Input} from '${inputSpecifier}'
      export {Input}
      export const schemaTypes = [
        {
          name: 'doc',
          type: 'document',
          fields: [
            {
              name: 'title',
              type: 'string',
              components: {input: Input},
              validation: (rule: any) => rule.custom(() => getMessage()),
            },
          ],
        },
      ]
    `,
  }
  for (const [name, content] of Object.entries(files)) {
    fs.mkdirSync(path.dirname(path.join(dir, name)), {recursive: true})
    fs.writeFileSync(path.join(dir, name), content, 'utf8')
  }
  return {
    schemaEntry: path.join(dir, 'schema/index.ts'),
    schemaRootDir: dir,
    packageAnchorDir: PKG_DIR,
    outDir: path.join(dir, 'out'),
  }
}

describe.each([
  ['relative paths', '../lib/helper', '../lib/Input'],
  ['relative paths with a JavaScript extension', '../lib/helper.js', '../lib/Input.js'],
  ['tsconfig paths', '@/lib/helper', '@/lib/Input'],
  ['package imports', '#lib/helper.ts', '#lib/Input.tsx'],
])('schemas that import with %s', (_name, helperSpecifier, inputSpecifier) => {
  const document = {_id: 'a', _type: 'doc', _createdAt: '', _updatedAt: '', _rev: '', title: 'x'}

  test('build for a server and a worker without UI', {timeout: 30_000}, async () => {
    const project = writeProject(helperSpecifier, inputSpecifier, PURE_HELPER)
    const server = await buildValidationOnlyTarget(project)
    expect(server.purityAudit).toMatchObject({passed: true})
    const {validate} = await import(server.outputPath!)
    const result: DocumentValidationResult = await validate({document, customValidation: true})
    expect(result.markers.map((marker) => marker.message)).toEqual(['from the helper'])

    const studio = await buildStudioTarget({...project, emitWorker: true})
    expect(studio.workerChunk?.purityAudit).toMatchObject({passed: true})
    const proxy = new ValidationWorkerProxy(path.join(project.outDir, studio.workerChunk!.fileName))
    try {
      const workerResult = await proxy.validate({document})
      expect(workerResult.markers.map((marker) => marker.message)).toEqual(['from the helper'])
    } finally {
      await proxy.close()
    }
  })

  test('are rejected when the helper needs a browser', {timeout: 30_000}, async () => {
    const project = writeProject(helperSpecifier, inputSpecifier, BROWSER_HELPER)
    await expect(buildValidationOnlyTarget(project)).rejects.toThrow(/TRANSITIVE_UNSAFE_IMPORT/)
    await expect(buildStudioTarget({...project, emitWorker: true})).rejects.toThrow(
      /TRANSITIVE_UNSAFE_IMPORT/,
    )
  })
})

test('maps JavaScript extensions to TypeScript files without a resolver of its own', () => {
  const files: Record<string, string> = {'/virtual/helper.ts': BROWSER_HELPER}
  const source = `
    import {getMessage} from './helper.js'
    export const item = {
      name: 'a',
      type: 'string',
      validation: (rule: any) => rule.custom(() => getMessage()),
    }
  `
  const res = outlineModule('/virtual/schema.ts', source, {readFile: (file) => files[file]})
  expect(res.diagnostics.map((d) => d.code)).toEqual(['TRANSITIVE_UNSAFE_IMPORT'])
})
