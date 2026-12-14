import {CloseIcon} from '@sanity/icons/Close'
import {clsx} from 'clsx'
import {type ComponentProps, type ElementType, type ReactNode} from 'react'
import {useTranslation} from 'sanity/i18n'
import {Text, Flex, Box, Icon, type IconProps} from '@sanity/ui'

import {Button} from '../../../../ui-components/button/Button'
import {structureLocaleNamespace} from '../../../i18n'
import {root} from './DocumentInspectorHeader.css'

export interface DocumentInspectorHeaderProps {
  /**
   * Actions rendered before the close button.
   */
  actions?: ReactNode
  as?: ElementType
  closeButtonLabel: string
  flex?: 'none' | number
  /** Shown before the title. */
  icon?: IconProps['icon']
  onClose: () => void
  title: ReactNode
}

function flexProps(flex: DocumentInspectorHeaderProps['flex']) {
  if (flex === undefined) return undefined
  if (flex === 'none') return {flexBasis: 'auto', flexGrow: 0, flexShrink: 0} as const
  return {flexBasis: '0%', flexGrow: flex, flexShrink: 1} as const
}

/**
 * @hidden
 * @internal
 */
export function DocumentInspectorHeader(
  props: DocumentInspectorHeaderProps & Omit<ComponentProps<'div'>, 'as' | 'ref'>,
) {
  const {
    actions,
    as: forwardedAs,
    children,
    className,
    closeButtonLabel,
    flex,
    icon,
    onClose,
    title,
    ...restProps
  } = props
  const {t} = useTranslation(structureLocaleNamespace)

  return (
    <Box
      {...restProps}
      as={forwardedAs}
      className={clsx(root, className)}
      tone="default"
      {...flexProps(flex)}
    >
      <Flex padding={2}>
        <Box flexBasis="0%" flexGrow={1} padding={3}>
          <Flex alignItems="center" gap={2}>
            {/* The negative margin trims the icon's box to its glyph, as everywhere an icon sits
                next to text. Untrimmed, the 21px box made the title block taller than the buttons
                and pushed the buttons off the title's centre line. */}
            {icon && <Icon icon={icon} size={1} aria-hidden style={{margin: '-0.375rem'}} />}
            <Text as="h1" size={1} weight="medium" trim={true}>
              {title}
            </Text>
          </Flex>
        </Box>
        <Box flexBasis="auto" flexGrow={0} flexShrink={0} padding={1}>
          <Flex alignItems="center" gap={1}>
            {actions}
            <Button
              aria-label={closeButtonLabel}
              icon={CloseIcon}
              mode="bleed"
              onClick={onClose}
              tooltipProps={{content: t('document-inspector.close-button.tooltip')}}
            />
          </Flex>
        </Box>
      </Flex>
      {children}
    </Box>
  )
}
