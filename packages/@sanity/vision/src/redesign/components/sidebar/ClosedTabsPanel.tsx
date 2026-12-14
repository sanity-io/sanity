import {Button} from '@astryxdesign/core/Button'
import {HStack} from '@astryxdesign/core/HStack'
import {Icon} from '@astryxdesign/core/Icon'
import {IconButton} from '@astryxdesign/core/IconButton'
import {VStack} from '@astryxdesign/core/VStack'
import {EllipsisHorizontalIcon} from '@sanity/icons/EllipsisHorizontal'
import {RestoreIcon} from '@sanity/icons/Restore'
import {SearchIcon} from '@sanity/icons/Search'
import {TrashIcon} from '@sanity/icons/Trash'
import {useCallback, useEffect, useMemo, useState} from 'react'
import {useDateTimeFormat} from 'sanity'
import {useTranslation} from 'sanity/i18n'

import {useVisionTelemetry} from '../../../__telemetry__/useVisionTelemetry'
import {visionLocaleNamespace} from '../../../i18n'
import {VisionInput} from '../../../ui/inputs'
import {layoutStyles} from '../../../ui/layout'
import {VisionCard} from '../../../ui/VisionCard'
import {VisionText} from '../../../ui/VisionText'
import {type VisionClosedTab} from '../../store/types'
import {useVisionActor, useVisionSelector} from '../../store/VisionActorContext'
import {selectClosedTabs} from '../../store/visionMachine'
import {cx} from '../../util/cx'
import {deriveTabTitle} from '../../util/tabTitle'
import * as styles from '../redesign.module.css'
import {VisionMenu, VisionMenuButton, VisionMenuDivider, VisionMenuItem} from '../VisionMenu'
import * as sidebarStyles from './sidebar.module.css'

interface ClosedTabItem {
  closed: VisionClosedTab
  /** The title the tab showed in the tab bar */
  title: string
  /** First line of the GROQ, up to the projection */
  preview: string
}

/**
 * The Restore tabs drawer, listing the tabs closed in this browser in the last 30 days, most
 * recently closed first. Restoring one reopens it as it was; deleting one removes it for good.
 */
export function ClosedTabsPanel() {
  const {t} = useTranslation(visionLocaleNamespace)
  const actorRef = useVisionActor()
  const telemetry = useVisionTelemetry()
  const closedTabs = useVisionSelector(selectClosedTabs)
  const formatDate = useDateTimeFormat({dateStyle: 'medium', timeStyle: 'short'})
  const [search, setSearch] = useState('')

  // Loading the tool and closing a tab purge too, but the tool can stay open for days
  useEffect(() => {
    actorRef.send({type: 'closedTabs.purge'})
  }, [actorRef])

  const untitled = t('vision.tabs.untitled')
  const items = useMemo(
    (): ClosedTabItem[] =>
      closedTabs.map((closed) => ({
        closed,
        title: closed.tab.title || deriveTabTitle(closed.tab.query) || untitled,
        preview: closed.tab.query.trim().split('\n')[0].split('{')[0].trim(),
      })),
    [closedTabs, untitled],
  )

  const visibleItems = useMemo(() => {
    const term = search.trim().toLowerCase()
    if (!term) return items
    return items.filter(
      ({closed, title}) =>
        title.toLowerCase().includes(term) || closed.tab.query.toLowerCase().includes(term),
    )
  }, [items, search])

  const restore = useCallback(
    (id: string) => {
      telemetry.closedTab('restore')
      actorRef.send({type: 'closedTab.restore', id})
    },
    [actorRef, telemetry],
  )

  const deletePermanently = useCallback(
    (id: string) => {
      telemetry.closedTab('delete')
      actorRef.send({type: 'closedTab.delete', id})
    },
    [actorRef, telemetry],
  )

  return (
    <VStack xstyle={[layoutStyles.minHeight0, layoutStyles.grow]}>
      <HStack
        align="center"
        gap={2}
        padding={2}
        xstyle={[layoutStyles.noShrink, layoutStyles.borderBottom]}
      >
        <VStack xstyle={layoutStyles.grow}>
          <VisionInput
            fontSize={1}
            icon={SearchIcon}
            onChange={(event) => {
              const next = event.currentTarget.value
              if (!search && next) telemetry.closedTabsSearched()
              setSearch(next)
            }}
            padding={2}
            placeholder={t('label.search-queries')}
            value={search}
          />
        </VStack>
      </HStack>

      <VStack className={styles.scrollArea} xstyle={layoutStyles.grow}>
        {visibleItems.length === 0 ? (
          <VStack padding={5}>
            <VisionText muted size={1} as="div">
              {search.trim() ? t('vision.saved.empty-search') : t('vision.closed-tabs.empty')}
            </VisionText>
          </VStack>
        ) : (
          <VStack xstyle={layoutStyles.minWidth0}>
            {visibleItems.map(({closed, title, preview}) => (
              <VisionCard
                borderBottom
                className={sidebarStyles.queryRow}
                data-testid="vision-closed-tab"
                key={closed.tab.id}
                padding={1}
              >
                <HStack align="start" gap={1}>
                  <VStack xstyle={[layoutStyles.minWidth0, layoutStyles.grow]}>
                    <Button
                      label={title}
                      variant="ghost"
                      size="sm"
                      width="100%"
                      xstyle={layoutStyles.justifyStart}
                      className={cx(styles.listItemButton, sidebarStyles.pressable)}
                      data-testid="vision-closed-tab-restore"
                      onClick={() => restore(closed.tab.id)}
                    >
                      <VStack gap={2} xstyle={layoutStyles.minWidth0}>
                        <VisionText size={1} truncate={1} weight="medium" as="div">
                          {title}
                        </VisionText>
                        {preview && (
                          <VStack className={styles.previewCode}>
                            <VisionText code preserveWhitespace size={0}>
                              {preview}
                            </VisionText>
                          </VStack>
                        )}
                        <VisionText muted size={0} as="div">
                          {t('vision.closed-tabs.closed-at', {
                            date: formatDate.format(new Date(closed.closedAt)),
                          })}
                        </VisionText>
                      </VStack>
                    </Button>
                  </VStack>
                  <VStack className={sidebarStyles.queryRowMenu} paddingBlockStart={1}>
                    <VisionMenuButton
                      button={
                        <IconButton
                          label={t('vision.actions.more')}
                          variant="ghost"
                          icon={<Icon icon={EllipsisHorizontalIcon} />}
                          size="sm"
                          id={`vision-closed-tab-menu-${closed.tab.id}`}
                        />
                      }
                      menu={
                        <VisionMenu>
                          <VisionMenuItem
                            icon={RestoreIcon}
                            onClick={() => restore(closed.tab.id)}
                            text={t('vision.closed-tabs.restore')}
                          />
                          <VisionMenuDivider />
                          <VisionMenuItem
                            data-testid="vision-closed-tab-delete"
                            icon={TrashIcon}
                            onClick={() => deletePermanently(closed.tab.id)}
                            text={t('vision.closed-tabs.delete')}
                            tone="critical"
                          />
                        </VisionMenu>
                      }
                      tooltip={t('vision.actions.more')}
                    />
                  </VStack>
                </HStack>
              </VisionCard>
            ))}
          </VStack>
        )}
      </VStack>
    </VStack>
  )
}
