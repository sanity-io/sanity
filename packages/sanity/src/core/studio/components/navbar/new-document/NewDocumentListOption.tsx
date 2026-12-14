import {type CurrentUser} from '@sanity/types'
import {Text, Flex, Box, Icon, type IconProps} from '@sanity/ui'
import {type MouseEvent, useCallback, useMemo} from 'react'
import {useIntentLink} from 'sanity/router'

import {SelectableCard} from '../../../../../ui-components/selectableCard/SelectableCard'
import {Tooltip} from '../../../../../ui-components/tooltip/Tooltip'
import {InsufficientPermissionsMessage} from '../../../../components/InsufficientPermissionsMessage'
import {useI18nText} from '../../../../i18n/hooks/useI18nText'
import {usePerspective} from '../../../../perspective/usePerspective'
import {type NewDocumentOption, type PreviewLayout} from './types'

// This value is used to calculate the max-height of the popover and for the virtual list item size.
// This value is not used anywhere in this file, but it is exported
// from here to make it easier to maintain the value in the future
// if the design changes.
export const INLINE_PREVIEW_HEIGHT = 33

interface NewDocumentListOptionProps {
  currentUser: CurrentUser | null
  onClick: (option: NewDocumentOption) => void
  option: NewDocumentOption
  preview: PreviewLayout
}

export function NewDocumentListOption(props: NewDocumentListOptionProps) {
  const {option, currentUser, onClick, preview} = props
  const {selectedReleaseId} = usePerspective()
  const params = useMemo(
    () => ({template: option.templateId, type: option.schemaType, version: selectedReleaseId}),
    [option.schemaType, option.templateId, selectedReleaseId],
  )
  const {onClick: onIntentClick, href} = useIntentLink({
    intent: 'create',
    params,
  })

  const handleDocumentClick = useCallback(
    (event: MouseEvent<HTMLElement>) => {
      onIntentClick(event)
      onClick(option)
    },
    [onIntentClick, onClick, option],
  )

  const {title} = useI18nText(option)
  const cardIcon = option.icon

  const cardContent = (
    <Flex alignItems="center" gap={3}>
      {cardIcon && (
        <Box>
          <Icon
            icon={cardIcon as IconProps['icon']}
            size={preview === 'inline' ? 1 : 2}
            style={{
              margin: preview === 'inline' ? '-0.375rem' : '-0.4375rem',
              ...(!option.hasPermission && {
                color: 'var(--card-fg-color)',
              }),
            }}
          />
        </Box>
      )}
      <Text
        size={preview === 'inline' ? 1 : undefined}
        as="div"
        trim={true}
        style={option.hasPermission ? {} : {color: 'var(--card-fg-color)'}}
      >
        {title}
      </Text>
    </Flex>
  )

  return (
    <Tooltip
      key={option.id}
      disabled={option.hasPermission}
      portal
      content={
        <InsufficientPermissionsMessage currentUser={currentUser} context="create-document" />
      }
    >
      <div>
        {option.hasPermission ? (
          <SelectableCard
            as="a"
            data-testid={`create-new-${option.templateId}`}
            href={href}
            marginBottom={1}
            onClick={handleDocumentClick}
            padding={preview === 'inline' ? 3 : 4}
            radius={2}
          >
            {cardContent}
          </SelectableCard>
        ) : (
          <SelectableCard
            data-testid={`create-new-${option.templateId}`}
            disabled
            marginBottom={1}
            onClick={handleDocumentClick}
            padding={preview === 'inline' ? 3 : 4}
            radius={2}
          >
            {cardContent}
          </SelectableCard>
        )}
      </div>
    </Tooltip>
  )
}
