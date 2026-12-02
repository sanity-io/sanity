import {AccessDeniedIcon} from '@sanity/icons/AccessDenied'
import {type CurrentUser} from '@sanity/types'
import {Inline} from '@sanity/ui'
import startCase from 'lodash-es/startCase.js'
import {Fragment, useMemo} from 'react'
import {Text, Box, Icon} from 'ui5'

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
    <Box>
      <Inline gap={2}>
        <Icon size={0} icon={AccessDeniedIcon} style={{margin: '-0.3125rem'}} />
        <Text size={1} weight="medium" as="div" trim={true}>
          {t('insufficient-permissions-message.title')}
        </Text>
      </Inline>
      <Inline marginTop={4}>
        <Text size={1} as="div" trim={true}>
          <Translate
            i18nKey="insufficient-permissions-message.not-authorized-explanation"
            t={t}
            context={context}
          />
        </Text>
      </Inline>
      <Inline marginTop={4} marginBottom={1}>
        <Text size={1} as="div" trim={true}>
          <Translate
            i18nKey="insufficient-permissions-message.roles"
            t={t}
            components={{Roles}}
            componentProps={{parts: roleParts}}
          />
        </Text>
      </Inline>
    </Box>
  )
}
