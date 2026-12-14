import {HStack} from '@astryxdesign/core/HStack'
import {VStack} from '@astryxdesign/core/VStack'
import {AddIcon} from '@sanity/icons/Add'
import {ChevronRightIcon} from '@sanity/icons/ChevronRight'
import {CloseIcon} from '@sanity/icons/Close'
import * as stylex from '@stylexjs/stylex'
import {use, useCallback} from 'react'

import {Button} from '../../../../ui-components/button/Button'
import {TextWithTone} from '../../../components/textWithTone/TextWithTone'
import {useTranslation} from '../../../i18n/hooks/useTranslation'
import {useTasksMode} from '../../context/enabled/useTasksMode'
import {useTasksNavigation} from '../../context/navigation/useTasksNavigation'
import {tasksLocaleNamespace} from '../../i18n'
import {type TaskDocument} from '../../types'
import {TasksActiveTabNavigation} from './TasksActiveTabNavigation'
import {TasksHeaderDraftsMenu} from './TasksHeaderDraftsMenu'

const styles = stylex.create({
  grow: {
    flexBasis: '0%',
    flexGrow: 1,
  },
  capitalize: {
    textTransform: 'capitalize',
  },
})

interface TasksSidebarHeaderProps {
  items: TaskDocument[]
}

/**
 * @internal
 */
export function TasksSidebarHeader(props: TasksSidebarHeaderProps) {
  const {items: allItems} = props
  const mode = use(useTasksMode())
  const {state, setViewMode, handleCloseTasks} = useTasksNavigation()
  const {viewMode, activeTabId} = state

  const handleTaskCreate = useCallback(() => {
    setViewMode({type: 'create'})
  }, [setViewMode])

  const handleGoBack = useCallback(() => {
    setViewMode({type: 'list'})
  }, [setViewMode])

  const {t} = useTranslation(tasksLocaleNamespace)

  return (
    <HStack justify="between" align="center" gap={1}>
      <HStack align="center" xstyle={styles.grow}>
        {viewMode === 'list' ? (
          <VStack padding={2}>
            <TextWithTone tone="neutral" size={2} weight="semibold">
              {t('panel.title')}
            </TextWithTone>
          </VStack>
        ) : (
          <>
            <Button mode="bleed" onClick={handleGoBack} text={t('panel.title')} />
            <ChevronRightIcon />
            <VStack paddingInline={2}>
              <div {...stylex.props(styles.capitalize)}>
                <TextWithTone tone="neutral" size={1} weight="semibold">
                  {viewMode === 'create' || viewMode === 'draft'
                    ? t('panel.create.title')
                    : activeTabId}
                </TextWithTone>
              </div>
            </VStack>
          </>
        )}
      </HStack>
      {(viewMode === 'create' || viewMode === 'draft') && <TasksHeaderDraftsMenu />}
      {viewMode === 'edit' && <TasksActiveTabNavigation items={allItems} />}
      <HStack gap={1}>
        {viewMode === 'list' && (
          <Button
            icon={AddIcon}
            onClick={handleTaskCreate}
            mode="bleed"
            text={t('buttons.new.text')}
            // Disabled in upsell mode and when the feature check failed (`null`)
            disabled={mode !== 'default'}
            tooltipProps={
              mode === 'upsell'
                ? {
                    content: t('buttons.new.upsell-tooltip'),
                  }
                : undefined
            }
          />
        )}

        <Button
          tooltipProps={{
            content: t('panel.close.tooltip'),
          }}
          iconRight={CloseIcon}
          mode="bleed"
          onClick={handleCloseTasks}
        />
      </HStack>
    </HStack>
  )
}
