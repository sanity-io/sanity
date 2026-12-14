import {HStack} from '@astryxdesign/core/HStack'
import {Icon} from '@astryxdesign/core/Icon'
import {Text} from '@astryxdesign/core/Text'
import {primitives} from '@repo/eval-sanity-theme/astryx/tokens.stylex.ts'
import {type CurrentUser} from '@sanity/types'
import * as stylex from '@stylexjs/stylex'
import {
  type ComponentType,
  isValidElement,
  type MouseEvent,
  useCallback,
  useMemo,
} from 'react'
import {useIntentLink} from 'sanity/router'

import {Tooltip} from '../../../../../ui-components/tooltip/Tooltip'
import {StudioCard} from '../../../../astryx'
import {InsufficientPermissionsMessage} from '../../../../components/InsufficientPermissionsMessage'
import {useI18nText} from '../../../../i18n/hooks/useI18nText'
import {usePerspective} from '../../../../perspective/usePerspective'
import {type NewDocumentOption, type PreviewLayout} from './types'

// This value is used to calculate the max-height of the popover and for the virtual list item size.
// This value is not used anywhere in this file, but it is exported
// from here to make it easier to maintain the value in the future
// if the design changes.
export const INLINE_PREVIEW_HEIGHT = 33

const styles = stylex.create({
  card: {
    marginBlockEnd: primitives['--sanity-space-1'],
  },
  // The row is as tall as the trimmed text it holds (cap height, without the line's leading), so
  // the card around it is `INLINE_PREVIEW_HEIGHT` tall with its 12px padding. An icon taller
  // than that overflows the row evenly instead of stretching it.
  contentInline: {
    height: '9px',
  },
  contentDefault: {
    height: '11px',
  },
  noPermission: {
    color: 'var(--card-fg-color)',
  },
})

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
    <HStack
      align="center"
      gap={3}
      xstyle={[
        preview === 'inline' ? styles.contentInline : styles.contentDefault,
        !option.hasPermission && styles.noPermission,
      ]}
    >
      {cardIcon &&
        (isValidElement(cardIcon) ? (
          cardIcon
        ) : (
          <Icon
            color="inherit"
            icon={cardIcon as ComponentType}
            size={preview === 'inline' ? 'md' : 'lg'}
          />
        ))}
      <Text
        as="div"
        color="inherit"
        hasCapsize
        type={preview === 'inline' ? 'supporting' : 'body'}
      >
        {title}
      </Text>
    </HStack>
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
          <StudioCard
            as="a"
            data-testid={`create-new-${option.templateId}`}
            href={href}
            onClick={handleDocumentClick}
            padding={preview === 'inline' ? 3 : 4}
            radius={2}
            xstyle={styles.card}
          >
            {cardContent}
          </StudioCard>
        ) : (
          <StudioCard
            as="button"
            data-testid={`create-new-${option.templateId}`}
            disabled
            onClick={handleDocumentClick}
            padding={preview === 'inline' ? 3 : 4}
            radius={2}
            xstyle={styles.card}
          >
            {cardContent}
          </StudioCard>
        )}
      </div>
    </Tooltip>
  )
}
