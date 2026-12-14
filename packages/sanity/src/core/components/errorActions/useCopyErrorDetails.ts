import pick from 'lodash-es/pick.js'
import {useCallback} from 'react'
import {catchError, EMPTY, from, map, mergeMap, of, type OperatorFunction, tap} from 'rxjs'

import {useStudioToast} from '../../astryx/toast/useStudioToast'
import {isRecord} from '../../util/isRecord'
import {strings} from './strings'
import {type ErrorWithId} from './types'

const TOAST_ID = 'copyErrorDetails'

/**
 * Returns a function that copies the serialized error details to the clipboard. `onCopied` is
 * called once the clipboard write succeeds; failures are reported with a toast.
 *
 * @internal
 */
export function useCopyErrorDetails(
  error: unknown,
  eventId?: string | null,
  onCopied?: () => void,
): () => void {
  const toast = useStudioToast()

  return useCallback(() => {
    of<ErrorWithId>({error, eventId})
      .pipe(
        serializeError(),
        catchError((serializeErrorError) => {
          console.error(serializeErrorError)
          toast.push({
            status: 'error',
            title: strings['copy-error-details.toast.get-failed'],
            id: TOAST_ID,
          })
          return EMPTY
        }),
        mergeMap((errorDetailsString) => from(navigator.clipboard.writeText(errorDetailsString))),
        tap(() => onCopied?.()),
        catchError((copyErrorError) => {
          console.error(copyErrorError)
          toast.push({
            status: 'error',
            title: strings['copy-error-details.toast.copy-failed'],
            id: TOAST_ID,
          })
          return EMPTY
        }),
      )
      .subscribe()
  }, [error, eventId, onCopied, toast])
}

/**
 * @internal
 */
export function serializeError(): OperatorFunction<ErrorWithId, string> {
  return map<ErrorWithId, string>(stringifyErrorDetails)
}

/**
 * Serializes an error and its event id into the JSON text shown and copied as "error details".
 * Throws if the error can't be serialized (a `BigInt` value, for example).
 *
 * @internal
 */
export function stringifyErrorDetails({error, eventId}: ErrorWithId): string {
  // Extract the non-enumerable properties of the provided `error` object. This is particularly
  // useful if the provided `error` value is an instance of `Error`, whose properties are
  // non-enumerable.
  const errorInfo = isRecord(error) ? pick(error, Object.getOwnPropertyNames(error)) : undefined

  // Sanitize sensitive information from the error object
  const sanitizedErrorInfo = sanitizeErrorInfo(errorInfo)

  return JSON.stringify({error: formatForReading(sanitizedErrorInfo), eventId}, null, 2)
}

/**
 * Puts `message` and `stack` first, and splits the stack into one string per line so it reads
 * well as indented JSON instead of one long line with `\n` escapes.
 */
function formatForReading(errorInfo: unknown): unknown {
  if (!isRecord(errorInfo)) {
    return errorInfo
  }
  const {message, stack, ...rest} = errorInfo
  return {
    ...(message === undefined ? {} : {message}),
    ...(typeof stack === 'string'
      ? {
          stack: stack
            .split('\n')
            .map((line) => line.trim())
            .filter(Boolean),
        }
      : stack === undefined
        ? {}
        : {stack}),
    ...rest,
  }
}

const SENSITIVE_HEADERS = ['authorization']

function sanitizeErrorInfo(obj: unknown): unknown {
  if (!isRecord(obj)) {
    return obj
  }

  const sanitized: Record<string, unknown> = {}

  for (const [key, value] of Object.entries(obj)) {
    if (key.toLowerCase() === 'headers' && isRecord(value)) {
      // Sanitize headers object
      const sanitizedHeaders: Record<string, unknown> = {}
      for (const [headerName, headerValue] of Object.entries(value)) {
        if (
          SENSITIVE_HEADERS.some((sensitiveHeader) =>
            headerName.toLowerCase().includes(sensitiveHeader),
          )
        ) {
          sanitizedHeaders[headerName] = '[hidden]'
        } else {
          sanitizedHeaders[headerName] = headerValue
        }
      }
      sanitized[key] = sanitizedHeaders
    } else if (isRecord(value) || Array.isArray(value)) {
      // Recursively sanitize nested objects and arrays
      sanitized[key] = sanitizeErrorInfo(value)
    } else {
      sanitized[key] = value
    }
  }

  return sanitized
}
