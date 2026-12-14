import {Button} from '@astryxdesign/core/Button'
import {HStack} from '@astryxdesign/core/HStack'
import {Icon} from '@astryxdesign/core/Icon'
import {IconButton} from '@astryxdesign/core/IconButton'
import {VStack} from '@astryxdesign/core/VStack'
import {ArrowDownIcon} from '@sanity/icons/ArrowDown'
import {ArrowUpIcon} from '@sanity/icons/ArrowUp'
import {RestoreIcon} from '@sanity/icons/Restore'
import {dequal} from 'dequal/lite'
import {useTranslation} from 'sanity/i18n'

import {visionLocaleNamespace} from '../../../i18n'
import {layoutStyles} from '../../../ui/layout'
import {VisionCard} from '../../../ui/VisionCard'
import {VisionText} from '../../../ui/VisionText'
import {type VisionExportSnippetId} from '../../store/types'
import {useVisionSelector} from '../../store/VisionActorContext'
import {EXPORT_SNIPPET_IDS} from '../../store/visionStorage'
import {EXPORT_SNIPPET_TITLES} from '../../util/exportSnippets'
import {SwitchField} from '../SwitchField'
import * as sidebarStyles from './sidebar.module.css'
import {useSettingsUpdate} from './useSettingsUpdate'

function move(order: VisionExportSnippetId[], index: number, offset: -1 | 1) {
  const next = [...order]
  const [id] = next.splice(index, 1)
  next.splice(index + offset, 0, id)
  return next
}

/** Which snippets the Export query dialog shows, and the order of its tabs */
export function ExportSnippetsSettings() {
  const {t} = useTranslation(visionLocaleNamespace)
  const updateSetting = useSettingsUpdate()
  const {order, hidden} = useVisionSelector((snapshot) => snapshot.context.exportSnippets)
  const visibleCount = order.length - hidden.length
  const isDefault = dequal(order, EXPORT_SNIPPET_IDS) && hidden.length === 0

  return (
    <VisionCard border data-testid="vision-settings-export-snippets" padding={3} radius={2}>
      <VStack gap={5}>
        <VStack gap={2}>
          <VisionText size={1} weight="medium" as="div">
            {t('vision.settings.export-snippets.title')}
          </VisionText>
          <VisionText muted size={1} as="div">
            {t('vision.settings.export-snippets.description')}
          </VisionText>
        </VStack>
        <VStack as="ol" gap={3} className={sidebarStyles.plainList}>
          {order.map((id, index) => {
            const visible = !hidden.includes(id)
            const title = EXPORT_SNIPPET_TITLES[id]
            return (
              <HStack align="start" as="li" gap={2} key={id}>
                <VStack xstyle={layoutStyles.growOnly}>
                  <SwitchField
                    checked={visible}
                    // The dialog always has a tab to show
                    disabled={visible && visibleCount === 1}
                    onChange={(checked) =>
                      updateSetting({
                        type: 'exportSnippets.update',
                        settings: {
                          hidden: checked
                            ? hidden.filter((hiddenId) => hiddenId !== id)
                            : [...hidden, id],
                        },
                      })
                    }
                    testId={`vision-settings-export-snippet-${id}`}
                    title={title}
                  />
                </VStack>
                <HStack gap={1} xstyle={layoutStyles.noShrink}>
                  <IconButton
                    label={t('vision.settings.export-snippets.move-up', {snippet: title})}
                    variant="ghost"
                    icon={<Icon icon={ArrowUpIcon} />}
                    size="sm"
                    className={sidebarStyles.pressable}
                    data-testid={`vision-settings-export-snippet-${id}-up`}
                    isDisabled={index === 0}
                    onClick={() =>
                      updateSetting({
                        type: 'exportSnippets.update',
                        settings: {order: move(order, index, -1)},
                      })
                    }
                  />
                  <IconButton
                    label={t('vision.settings.export-snippets.move-down', {snippet: title})}
                    variant="ghost"
                    icon={<Icon icon={ArrowDownIcon} />}
                    size="sm"
                    className={sidebarStyles.pressable}
                    data-testid={`vision-settings-export-snippet-${id}-down`}
                    isDisabled={index === order.length - 1}
                    onClick={() =>
                      updateSetting({
                        type: 'exportSnippets.update',
                        settings: {order: move(order, index, 1)},
                      })
                    }
                  />
                </HStack>
              </HStack>
            )
          })}
        </VStack>
        <HStack>
          <Button
            label={t('vision.settings.export-snippets.reset')}
            variant="secondary"
            icon={<Icon icon={RestoreIcon} />}
            size="sm"
            data-testid="vision-settings-export-snippets-reset"
            isDisabled={isDefault}
            onClick={() =>
              updateSetting({
                type: 'exportSnippets.update',
                settings: {order: [...EXPORT_SNIPPET_IDS], hidden: []},
              })
            }
          />
        </HStack>
      </VStack>
    </VisionCard>
  )
}
