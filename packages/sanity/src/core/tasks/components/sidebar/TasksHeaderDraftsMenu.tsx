import {VStack} from '@astryxdesign/core/VStack'
import {CheckmarkIcon} from '@sanity/icons/Checkmark'
import {ChevronDownIcon} from '@sanity/icons/ChevronDown'
import * as stylex from '@stylexjs/stylex'
import {useCallback} from 'react'

import {Button} from '../../../../ui-components/button/Button'
import {Menu} from '../../../../ui-components/menu/Menu'
import {MenuDivider} from '../../../../ui-components/menu/MenuDivider'
import {MenuButton, type MenuButtonProps} from '../../../../ui-components/menuButton/MenuButton'
import {MenuItem} from '../../../../ui-components/menuItem/MenuItem'
import {TextWithTone} from '../../../components/textWithTone/TextWithTone'
import {useTranslation} from '../../../i18n/hooks/useTranslation'
import {useCurrentUser} from '../../../store/user/hooks'
import {EMPTY_ARRAY} from '../../../util/empty'
import {useTasksNavigation} from '../../context/navigation/useTasksNavigation'
import {useTasks} from '../../context/tasks/useTasks'
import {tasksLocaleNamespace} from '../../i18n'
import {type TaskDocument} from '../../types'

const styles = stylex.create({
  menu: {
    width: 220,
  },
})

const MENU_BUTTON_POPOVER_PROPS: MenuButtonProps['popover'] = {
  constrainSize: true,
  fallbackPlacements: ['bottom-end'],
  placement: 'bottom-end',
  portal: true,
}

interface TasksDraftsMenuItemProps {
  isSelected: boolean
  item: TaskDocument
  onSelect: (id: string) => void
}

function TasksDraftsMenuItem(props: TasksDraftsMenuItemProps) {
  const {isSelected, item, onSelect} = props
  const {t} = useTranslation(tasksLocaleNamespace)

  const handleClick = useCallback(() => {
    onSelect(item._id)
  }, [item._id, onSelect])

  const iconRight = isSelected ? CheckmarkIcon : undefined
  const text = item.title || t('panel.drafts.untitled')

  return (
    <MenuItem
      iconRight={iconRight}
      onClick={handleClick}
      pressed={isSelected}
      selected={isSelected}
      text={text}
    />
  )
}

export function TasksHeaderDraftsMenu() {
  const {data} = useTasks()
  const {state, setViewMode} = useTasksNavigation()
  const {viewMode, selectedTask} = state

  const currentUser = useCurrentUser()

  const draftTasks = currentUser?.id
    ? data.filter((task) => {
        const isAuthoredByUser = task.authorId === currentUser.id
        const isDraft = !task.createdByUser
        const hasEdits = task._updatedAt !== task._createdAt
        const isNotTheTaskBeingCreated = viewMode === 'create' ? task._id !== selectedTask : true
        return isAuthoredByUser && isDraft && isNotTheTaskBeingCreated && hasEdits
      })
    : EMPTY_ARRAY

  const handleSelectTask = useCallback(
    (id: string) => {
      setViewMode({type: 'draft', id})
    },
    [setViewMode],
  )

  const {t} = useTranslation(tasksLocaleNamespace)

  if (!draftTasks.length) return null

  return (
    <MenuButton
      button={<Button text={t('buttons.draft.text')} mode="ghost" iconRight={ChevronDownIcon} />}
      id="edit-task-menu"
      menu={
        <Menu {...stylex.props(styles.menu)}>
          <VStack padding={3}>
            <TextWithTone tone="neutral" size={1} weight="semibold">
              {t('panel.drafts.title')}
            </TextWithTone>
          </VStack>

          <MenuDivider />

          {draftTasks?.map((task) => {
            return (
              <TasksDraftsMenuItem
                key={task._id}
                isSelected={selectedTask === task._id}
                item={task}
                onSelect={handleSelectTask}
              />
            )
          })}
        </Menu>
      }
      popover={MENU_BUTTON_POPOVER_PROPS}
    />
  )
}
