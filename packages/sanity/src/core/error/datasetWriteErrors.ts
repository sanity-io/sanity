import {ClientError} from '@sanity/client'

import {isRecord} from '../util/isRecord'

type DatasetWriteError<Status extends number, Code extends string> = ClientError & {
  statusCode: Status
  response: {body: {error: Code}}
}

function matchesWriteError<Status extends number, Code extends string>(
  error: unknown,
  statusCode: Status,
  code: Code,
): error is DatasetWriteError<Status, Code> {
  if (!(error instanceof ClientError) || error.statusCode !== statusCode) return false
  const body: unknown = error.response?.body
  return isRecord(body) && body.error === code
}

export function isDatasetReadOnlyError(error: unknown) {
  return matchesWriteError(error, 402, 'datasetReadOnlyError')
}

export function isProjectContentFrozenError(error: unknown) {
  return matchesWriteError(error, 409, 'projectContentFrozenError')
}
