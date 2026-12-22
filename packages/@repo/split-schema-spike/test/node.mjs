// Plain Node, as a Sanity Function runs it: no Vite, no aliases, no DOM. Reads the job from stdin
// and writes the results to stdout.
import {text} from 'node:stream/consumers'
import {pathToFileURL} from 'node:url'

import {createClient} from '@sanity/client'

if (typeof window !== 'undefined' || typeof document !== 'undefined') {
  throw new Error('Expected Node without DOM globals')
}

const {bundleFile, clientConfig, checkedAt, documents} = JSON.parse(await text(process.stdin))
const {createValidator, toEvaluation} = await import(pathToFileURL(bundleFile).href)
const validator = createValidator()
const client = createClient(clientConfig)

const results = []
for (const document of documents) {
  // oxlint-disable-next-line no-await-in-loop -- one document at a time, as a function would
  const result = await validator.validate(document, {client})
  results.push({result, evaluation: toEvaluation(document._rev, result, checkedAt)})
}
process.stdout.write(JSON.stringify(results))
