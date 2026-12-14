import {type ClientPerspective, isHttpError} from '@sanity/client'
import {Flex, Text} from 'sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy'
import {useTranslation} from 'sanity/i18n'

import {visionLocaleNamespace} from '../i18n'
import {getUnsatisfiedApiVersionCapability} from '../util/apiVersionCapabilities'
import {prefixApiVersion} from '../util/prefixApiVersion'
import {QueryErrorDetails} from './QueryErrorDetails'
import {ErrorCode} from './QueryErrorDialog.styled'

interface QueryErrorDialogProps {
  error: Error
  apiVersion: string
  perspective: ClientPerspective | undefined
  variant: string | undefined
}

export function QueryErrorDialog(props: QueryErrorDialogProps) {
  const {error, apiVersion, perspective, variant} = props
  const {t} = useTranslation(visionLocaleNamespace)
  const unsatisfiedCapability = getUnsatisfiedApiVersionCapability({
    statusCode: isHttpError(error) ? error.statusCode : undefined,
    apiVersion,
    perspective,
    variant,
  })

  return (
    <Flex gap={5} marginTop={2} flexDirection="column">
      {unsatisfiedCapability ? (
        <Text data-testid="query-error-api-version-capability-hint" size={1} as="div" trim={true}>
          {t(unsatisfiedCapability.explanationKey, {
            apiVersion: prefixApiVersion(unsatisfiedCapability.requiredApiVersion),
          })}
        </Text>
      ) : null}
      <ErrorCode size={1}>{error.message}</ErrorCode>
      <QueryErrorDetails error={error} />
    </Flex>
  )
}
