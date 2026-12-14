import {HStack} from '@astryxdesign/core/HStack'
import {Text} from '@astryxdesign/core/Text'
import {primitives} from '@repo/eval-sanity-theme/astryx/tokens.stylex.ts'
import {CheckmarkIcon} from '@sanity/icons/Checkmark'
import {ChevronDownIcon} from '@sanity/icons/ChevronDown'
import {CloseIcon} from '@sanity/icons/Close'
import * as stylex from '@stylexjs/stylex'
import {useCallback, type RefAttributes} from 'react'

import {Button} from '../../../../ui-components/button/Button'
import {Menu} from '../../../../ui-components/menu/Menu'
import {MenuButton} from '../../../../ui-components/menuButton/MenuButton'
import {MenuItem} from '../../../../ui-components/menuItem/MenuItem'
import {StudioCard} from '../../../astryx'
import {useTranslation} from '../../../i18n/hooks/useTranslation'
import {commentsLocaleNamespace} from '../../i18n'
import {type CommentStatus, type CommentsUIMode} from '../../types'

const styles = stylex.create({
  root: {
    lineHeight: 0,
    position: 'relative',
    zIndex: 1,
  },
  title: {
    flexBasis: '0%',
    flexGrow: 1,
    paddingBlock: primitives['--sanity-space-2'],
    paddingInline: primitives['--sanity-space-3'],
  },
  actions: {
    flexBasis: 'auto',
    flexGrow: 0,
    flexShrink: 0,
  },
  menu: {
    width: '180px',
  },
})

interface CommentsInspectorHeaderProps {
  onClose: () => void
  onViewChange: (view: CommentStatus) => void
  view: CommentStatus
  mode: CommentsUIMode
}

export function CommentsInspectorHeader(
  props: CommentsInspectorHeaderProps & RefAttributes<HTMLDivElement>,
) {
  const {t} = useTranslation(commentsLocaleNamespace)
  const {ref, onClose, onViewChange, view, mode} = props

  const handleSetOpenView = useCallback(() => onViewChange('open'), [onViewChange])
  const handleSetResolvedView = useCallback(() => onViewChange('resolved'), [onViewChange])

  return (
    <StudioCard ref={ref} xstyle={styles.root}>
      <HStack padding={2}>
        <HStack align="center" gap={2} xstyle={styles.title}>
          <Text as="h1" color="inherit" hasCapsize type="label">
            {t('feature-name')}
          </Text>
        </HStack>

        <HStack gap={2} padding={1} xstyle={styles.actions}>
          <MenuButton
            id="comment-status-menu-button"
            button={
              <Button
                text={
                  view === 'open'
                    ? t('status-filter.status-open')
                    : t('status-filter.status-resolved')
                }
                mode="bleed"
                iconRight={ChevronDownIcon}
              />
            }
            menu={
              <Menu {...stylex.props(styles.menu)}>
                <MenuItem
                  iconRight={view === 'open' ? CheckmarkIcon : undefined}
                  onClick={handleSetOpenView}
                  text={t('status-filter.status-open-full')}
                />
                <MenuItem
                  iconRight={view === 'resolved' ? CheckmarkIcon : undefined}
                  onClick={handleSetResolvedView}
                  text={t('status-filter.status-resolved-full')}
                  tooltipProps={
                    mode === 'upsell'
                      ? {content: t('status-filter.status-resolved-full-upsell')}
                      : undefined
                  }
                  disabled={mode === 'upsell'}
                />
              </Menu>
            }
            popover={{placement: 'bottom-end'}}
          />

          <Button
            aria-label={t('close-pane-button-text-aria-label')}
            icon={CloseIcon}
            mode="bleed"
            onClick={onClose}
            tooltipProps={{content: t('close-pane-button-text')}}
          />
        </HStack>
      </HStack>
    </StudioCard>
  )
}
