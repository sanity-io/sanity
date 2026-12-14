import {HStack} from '@astryxdesign/core/HStack'
import {VStack} from '@astryxdesign/core/VStack'
import {semantic} from '@repo/eval-sanity-theme/astryx/tokens.stylex.ts'
import {ChevronLeftIcon} from '@sanity/icons/ChevronLeft'
import {ChevronRightIcon} from '@sanity/icons/ChevronRight'
import * as stylex from '@stylexjs/stylex'
import {useCallback} from 'react'

import {Button} from '../../../../ui-components/button/Button'
import {Tooltip} from '../../../../ui-components/tooltip/Tooltip'
import {TooltipDelayGroupProvider} from '../../../../ui-components/tooltipDelayGroupProvider/TooltipDelayGroupProvider'
import {TextWithTone} from '../../../components/textWithTone/TextWithTone'
import {useTranslation} from '../../../i18n/hooks/useTranslation'
import {useTasksNavigation} from '../../context/navigation/useTasksNavigation'
import {tasksLocaleNamespace} from '../../i18n'
import {type TaskDocument} from '../../types'

interface TasksActiveTabNavigationProps {
  items: TaskDocument[]
}

const styles = stylex.create({
  divider: {
    backgroundColor: semantic['--sanity-color-input-default-enabled-border'],
    height: 25,
    width: 1,
  },
})

/**
 * @internal
 * Navigation buttons for the active tab the user selected, will be shown when editing a task.
 */
export function TasksActiveTabNavigation(props: TasksActiveTabNavigationProps) {
  const {items: allItems} = props
  const {state, setViewMode} = useTasksNavigation()
  const {selectedTask} = state
  const items = allItems.filter((t) => t.status === 'open')
  const currentItemIndex = items.findIndex((item) => item._id === selectedTask)

  const goToPreviousTask = useCallback(() => {
    const prevTaskId =
      currentItemIndex > 0 ? items[currentItemIndex - 1]._id : items[items.length - 1]._id
    setViewMode({type: 'edit', id: prevTaskId})
  }, [currentItemIndex, items, setViewMode])

  const goToNextTask = useCallback(() => {
    const nextTaskId =
      currentItemIndex < items.length - 1 ? items[currentItemIndex + 1]._id : items[0]._id
    setViewMode({type: 'edit', id: nextTaskId})
  }, [currentItemIndex, items, setViewMode])

  const {t} = useTranslation(tasksLocaleNamespace)

  if (!items.length) return null
  return (
    <TooltipDelayGroupProvider>
      <HStack gap={1} align="center">
        <Button
          tooltipProps={{content: t('buttons.previous.tooltip')}}
          mode="bleed"
          icon={ChevronLeftIcon}
          onClick={goToPreviousTask}
        />
        <Tooltip content={t('panel.navigation.tooltip')}>
          <VStack paddingBlock={2}>
            <TextWithTone tone="neutral" size={1}>
              {currentItemIndex + 1} / {items.length}
            </TextWithTone>
          </VStack>
        </Tooltip>
        <Button
          tooltipProps={{content: t('buttons.next.tooltip')}}
          mode="bleed"
          icon={ChevronRightIcon}
          onClick={goToNextTask}
        />
        <div {...stylex.props(styles.divider)} />
      </HStack>
    </TooltipDelayGroupProvider>
  )
}
