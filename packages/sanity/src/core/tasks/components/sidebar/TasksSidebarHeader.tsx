import {AddIcon} from '@sanity/icons/Add'
import {ChevronRightIcon} from '@sanity/icons/ChevronRight'
import {CloseIcon} from '@sanity/icons/Close'
import {Text, Flex, Box} from '@sanity/ui'
import {use, useCallback} from 'react'

import {Button} from '../../../../ui-components/button/Button'
import {useTranslation} from '../../../i18n/hooks/useTranslation'
import {useTasksMode} from '../../context/enabled/useTasksMode'
import {useTasksNavigation} from '../../context/navigation/useTasksNavigation'
import {tasksLocaleNamespace} from '../../i18n'
import {type TaskDocument} from '../../types'
import {TasksActiveTabNavigation} from './TasksActiveTabNavigation'
import {TasksHeaderDraftsMenu} from './TasksHeaderDraftsMenu'
import {capitalized} from './TasksSidebarHeader.css'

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
    <Flex justifyContent="space-between" alignItems="center" gap={1}>
      <Flex alignItems="center" flexBasis="0%" flexGrow={1}>
        {viewMode === 'list' ? (
          <Box padding={2}>
            <Text size={2} weight="semibold" as="div" trim={true}>
              {t('panel.title')}
            </Text>
          </Box>
        ) : (
          <>
            <Button mode="bleed" text={t('panel.title')} onClick={handleGoBack} />
            <ChevronRightIcon />
            <Box paddingX={2}>
              <Text className={capitalized} size={1} weight="semibold" as="div" trim={true}>
                {viewMode === 'create' || viewMode === 'draft'
                  ? t('panel.create.title')
                  : activeTabId}
              </Text>
            </Box>
          </>
        )}
      </Flex>
      {(viewMode === 'create' || viewMode === 'draft') && <TasksHeaderDraftsMenu />}
      {viewMode === 'edit' && <TasksActiveTabNavigation items={allItems} />}
      <Flex gap={1}>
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
      </Flex>
    </Flex>
  )
}
