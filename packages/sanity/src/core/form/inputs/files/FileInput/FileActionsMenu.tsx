import {HStack} from '@astryxdesign/core/HStack'
import {Icon} from '@astryxdesign/core/Icon'
import {Text} from '@astryxdesign/core/Text'
import {VStack} from '@astryxdesign/core/VStack'
import {primitives} from '@repo/eval-sanity-theme/astryx/tokens.stylex.ts'
import {BinaryDocumentIcon} from '@sanity/icons/BinaryDocument'
import * as stylex from '@stylexjs/stylex'
import {type ReactNode, type RefObject} from 'react'

import {StudioCard} from '../../../../astryx'
import {iconSizeStyles, mutedStyles} from '../../arrays/common/typography'
import {formatBytes} from '../../common/helper'
import {AccessPolicyBadge} from '../common/AccessPolicyBadge'
import {OptionsMenuPopover} from '../common/OptionsMenuPopover'
import {type AssetAccessPolicy} from '../types'

const styles = stylex.create({
  card: {
    flex: 1,
    minWidth: 0,
  },
  details: {
    flexBasis: '0%',
    flexGrow: 1,
    marginLeft: primitives['--sanity-space-3'],
    minWidth: 0,
  },
  icon: {
    margin: '-0.4375rem',
  },
  menu: {
    padding: primitives['--sanity-space-2'],
  },
})

type Props = {
  accessPolicy?: AssetAccessPolicy
  children: ReactNode
  size: number
  originalFilename: string
  onClick?: () => void
  muted?: boolean
  disabled?: boolean
  isMenuOpen: boolean
  onMenuOpen: (flag: boolean) => void
  menuButtonRef: RefObject<HTMLButtonElement | null>
}

export function FileActionsMenu(props: Props) {
  const {
    accessPolicy,
    originalFilename,
    size,
    children,
    muted,
    disabled,
    onClick,
    isMenuOpen,
    onMenuOpen,
    menuButtonRef,
  } = props

  return (
    <HStack align="center" justify="between">
      <StudioCard
        as={muted || disabled ? undefined : 'button'}
        radius={2}
        padding={2}
        tone="inherit"
        onClick={onClick}
        xstyle={styles.card}
      >
        {/* todo: consider replacing with <SanityDefaultPreview> */}
        <HStack align="center">
          <StudioCard padding={3} tone="transparent" shadow={1} radius={1}>
            <Icon
              color="inherit"
              icon={BinaryDocumentIcon}
              size="lg"
              xstyle={[iconSizeStyles.size2, muted && mutedStyles.text, styles.icon]}
            />
          </StudioCard>
          <VStack gap={2} xstyle={styles.details}>
            <Text
              as="div"
              color="inherit"
              data-testid="file-name"
              hasCapsize
              hasTruncateTooltip={false}
              maxLines={1}
              type="label"
              xstyle={muted ? mutedStyles.text : undefined}
            >
              {originalFilename}
            </Text>
            <Text
              as="div"
              color="inherit"
              data-testid="file-size"
              hasCapsize
              type="supporting"
              xstyle={mutedStyles.text}
            >
              {formatBytes(size)}
            </Text>
          </VStack>
        </HStack>
      </StudioCard>

      <div {...stylex.props(styles.menu)}>
        <HStack gap={2} justify="center">
          {accessPolicy === 'private' && <AccessPolicyBadge />}
          <OptionsMenuPopover
            // oxlint-disable-next-line @sanity/i18n/no-attribute-string-literals -- it's a translation key, not an attribute string literal
            ariaLabelKey="inputs.file.actions-menu.file-options.aria-label"
            id="file-actions-menu"
            isMenuOpen={isMenuOpen}
            menuButtonRef={menuButtonRef}
            onMenuOpen={onMenuOpen}
          >
            {children}
          </OptionsMenuPopover>
        </HStack>
      </div>
    </HStack>
  )
}
