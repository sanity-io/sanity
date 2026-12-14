import {HStack} from '@astryxdesign/core/HStack'
import {Icon} from '@astryxdesign/core/Icon'
import {Text} from '@astryxdesign/core/Text'
import {VStack} from '@astryxdesign/core/VStack'
import {AccessDeniedIcon} from '@sanity/icons/AccessDenied'
import {type CurrentUser} from '@sanity/types'
import startCase from 'lodash-es/startCase.js'
import {Fragment, useMemo} from 'react'

import {useListFormat} from '../hooks/useListFormat'
import {useTranslation} from '../i18n/hooks/useTranslation'
// note: these are both available from the `../i18n` export but importing through
// that export fails the build. may be due to a circular reference.
import {Translate} from '../i18n/Translate'

/** @hidden @alpha */
export interface InsufficientPermissionsMessageProps {
  currentUser?: CurrentUser | null
  context:
    | 'create-new-reference'
    | 'create-document-type'
    | 'create-any-document'
    | 'create-document'
    | 'delete-document'
    | 'delete-schedules'
    | 'discard-changes'
    | 'duplicate-document'
    | 'edit-schedules'
    | 'execute-schedules'
    | 'publish-document'
    | 'unpublish-document'
}

const EMPTY_ARRAY = [] as never[]

type ListFormatParts = ReturnType<Intl.ListFormat['formatToParts']>

function Roles({parts}: {parts?: ListFormatParts}) {
  return (
    <>
      {parts?.map((part, index) =>
        part.type === 'element' ? (
          <code key={`${part.value}-${index}`}>{part.value}</code>
        ) : (
          <Fragment key={`${part.value}-${index}`}>{part.value}</Fragment>
        ),
      )}
    </>
  )
}

/**
 * @hidden
 * @internal */
export function InsufficientPermissionsMessage({
  currentUser,
  context,
}: InsufficientPermissionsMessageProps) {
  const {t} = useTranslation()

  const list = useListFormat({style: 'short', type: 'unit'})
  const roles = currentUser?.roles || EMPTY_ARRAY

  const roleParts = useMemo(
    () => list.formatToParts(roles.map((role) => role.title || startCase(role.name))),
    [roles, list],
  )

  return (
    <VStack gap={5}>
      <HStack align="center" gap={2}>
        <Icon icon={AccessDeniedIcon} size="sm" />
        <Text as="div" color="inherit" hasCapsize type="label">
          {t('insufficient-permissions-message.title')}
        </Text>
      </HStack>
      <Text as="div" hasCapsize type="supporting" color="inherit">
        <Translate
          i18nKey="insufficient-permissions-message.not-authorized-explanation"
          t={t}
          context={context}
        />
      </Text>
      <VStack paddingBlockEnd={1}>
        <Text as="div" hasCapsize type="supporting" color="inherit">
          <Translate
            i18nKey="insufficient-permissions-message.roles"
            t={t}
            components={{Roles}}
            componentProps={{parts: roleParts}}
          />
        </Text>
      </VStack>
    </VStack>
  )
}
