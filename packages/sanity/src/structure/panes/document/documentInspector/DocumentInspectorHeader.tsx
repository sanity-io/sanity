import {HStack} from '@astryxdesign/core/HStack'
import {Icon} from '@astryxdesign/core/Icon'
import {Text} from '@astryxdesign/core/Text'
import {VStack} from '@astryxdesign/core/VStack'
import {CloseIcon} from '@sanity/icons/Close'
import * as stylex from '@stylexjs/stylex'
import {
  type ComponentType,
  type ElementType,
  type HTMLProps,
  isValidElement,
  type ReactElement,
  type ReactNode,
  type SVGProps,
} from 'react'
import {useTranslation} from 'sanity/i18n'

import {StudioCard} from '../../../../core/astryx'
import {Button} from '../../../../ui-components/button/Button'
import {structureLocaleNamespace} from '../../../i18n'

const styles = stylex.create({
  root: {
    lineHeight: 0,
    position: 'relative',
    zIndex: 1,
  },
  title: {
    flexBasis: '0%',
    flexGrow: 1,
  },
  actions: {
    flexBasis: 'auto',
    flexGrow: 0,
    flexShrink: 0,
  },
  // The negative margin trims the icon's box to its glyph, as everywhere an icon sits next to text.
  // Untrimmed, the 21px box made the title block taller than the buttons and pushed the buttons off
  // the title's centre line.
  icon: {
    margin: '-0.375rem',
  },
})

export interface DocumentInspectorHeaderProps {
  /**
   * Actions rendered before the close button.
   */
  actions?: ReactNode
  as?: ElementType
  closeButtonLabel: string
  flex?: number | 'auto' | 'none'
  /** Shown before the title. */
  icon?: ComponentType<Omit<SVGProps<SVGSVGElement>, 'ref'>> | ReactElement<SVGProps<SVGSVGElement>>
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
    flex,
    onClose,
    title,
    ...restProps
  } = props
  const {t} = useTranslation(structureLocaleNamespace)

  return (
    <StudioCard
      {...restProps}
      as={forwardedAs}
      className={className}
      style={flex === undefined ? undefined : {flex}}
      xstyle={styles.root}
    >
      <HStack padding={2}>
        <VStack padding={3} xstyle={styles.title}>
          <HStack align="center" gap={2}>
            {icon &&
              (isValidElement(icon) ? (
                icon
              ) : (
                <Icon icon={icon} size="md" aria-hidden xstyle={styles.icon} />
              ))}
            <Text as="h1" type="supporting" color="inherit" weight="medium" hasCapsize>
              {title}
            </Text>
          </HStack>
        </VStack>
        <VStack padding={1} xstyle={styles.actions}>
          <HStack align="center" gap={1}>
            {actions}
            <Button
              aria-label={closeButtonLabel}
              icon={CloseIcon}
              mode="bleed"
              onClick={onClose}
              tooltipProps={{content: t('document-inspector.close-button.tooltip')}}
            />
          </HStack>
        </VStack>
      </HStack>
      {children}
    </StudioCard>
  )
}
