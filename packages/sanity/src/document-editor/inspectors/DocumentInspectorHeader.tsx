import {CloseIcon} from '@sanity/icons/Close'
import {Card, type CardProps} from '@sanity/ui'
import {clsx} from 'clsx'
import {type ElementType, type HTMLProps, type ReactNode} from 'react'
import {useTranslation} from 'sanity/i18n'
import {Text, Flex, Box, Icon, type IconProps} from 'ui5'

import {documentEditorLocaleNamespace} from '../../core/i18n/localeNamespaces'
import {Button} from '../../ui-components/button/Button'
import {root} from './DocumentInspectorHeader.css'

export interface DocumentInspectorHeaderProps {
  /**
   * Actions rendered before the close button.
   */
  actions?: ReactNode
  as?: ElementType
  closeButtonLabel: string
  flex?: CardProps['flex']
  /** Shown before the title. */
  icon?: IconProps['icon']
  onClose: () => void
  title: ReactNode
}

/**
 * @hidden
 * @internal
 */
export function DocumentInspectorHeader(
  props: DocumentInspectorHeaderProps & Omit<HTMLProps<HTMLDivElement>, 'as' | 'height' | 'ref'>,
) {
  const {
    actions,
    as: forwardedAs,
    children,
    className,
    closeButtonLabel,
    icon,
    onClose,
    title,
    ...restProps
  } = props
  const {t} = useTranslation(documentEditorLocaleNamespace)

  return (
    <Card {...restProps} as={forwardedAs} className={clsx(root, className)}>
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
    </Card>
  )
}
