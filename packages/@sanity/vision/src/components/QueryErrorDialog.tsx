import {Text} from '@astryxdesign/core/Text'
import {VStack} from '@astryxdesign/core/VStack'
import {type ClientPerspective, isHttpError} from '@sanity/client'
import {useTranslation} from 'sanity/i18n'

import {visionLocaleNamespace} from '../i18n'
import {getUnsatisfiedApiVersionCapability} from '../util/apiVersionCapabilities'
import {prefixApiVersion} from '../util/prefixApiVersion'
import {ErrorCode} from './ErrorCode'
import {QueryErrorDetails} from './QueryErrorDetails'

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
    <VStack gap={8} paddingBlockStart={2}>
      {unsatisfiedCapability ? (
        <Text
          as="div"
          data-testid="query-error-api-version-capability-hint"
          hasCapsize
          type="supporting"
        >
          {t(unsatisfiedCapability.explanationKey, {
            apiVersion: prefixApiVersion(unsatisfiedCapability.requiredApiVersion),
          })}
        </Text>
      ) : null}
      <ErrorCode>{error.message}</ErrorCode>
      <QueryErrorDetails error={error} />
    </VStack>
  )
}
