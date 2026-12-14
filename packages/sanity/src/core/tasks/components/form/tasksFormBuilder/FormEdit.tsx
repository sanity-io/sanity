import {HStack} from '@astryxdesign/core/HStack'
import {VStack} from '@astryxdesign/core/VStack'
import {primitives} from '@repo/eval-sanity-theme/astryx/tokens.stylex.ts'
import {CopyIcon} from '@sanity/icons/Copy'
import {LinkIcon} from '@sanity/icons/Link'
import {TrashIcon} from '@sanity/icons/Trash'
import {useTelemetry} from '@sanity/telemetry/react'
import {type PortableTextBlock} from '@sanity/types'
import * as stylex from '@stylexjs/stylex'
import {use, useCallback, useMemo} from 'react'

import {Menu} from '../../../../../ui-components/menu/Menu'
import {MenuDivider} from '../../../../../ui-components/menu/MenuDivider'
import {MenuButton} from '../../../../../ui-components/menuButton/MenuButton'
import {MenuItem} from '../../../../../ui-components/menuItem/MenuItem'
import {TooltipDelayGroupProvider} from '../../../../../ui-components/tooltipDelayGroupProvider/TooltipDelayGroupProvider'
import {StudioCard} from '../../../../astryx'
import {ContextMenuButton} from '../../../../components/contextMenuButton/ContextMenuButton'
import {LoadingBlock} from '../../../../components/loadingBlock/LoadingBlock'
import {set} from '../../../../form/patch/patch'
import {type PatchEvent} from '../../../../form/patch/PatchEvent'
import {type FormPatch} from '../../../../form/patch/types'
import {type ObjectInputProps} from '../../../../form/types/inputProps'
import {TransformPatches} from '../../../../form/utils/TransformPatches'
import {useTranslation} from '../../../../i18n/hooks/useTranslation'
import {useCurrentUser} from '../../../../store/user/hooks'
import {TaskDuplicated, TaskRemoved} from '../../../__telemetry__/tasks.telemetry'
import {useTasksMode} from '../../../context/enabled/useTasksMode'
import {useTasksNavigation} from '../../../context/navigation/useTasksNavigation'
import {useActivityLog} from '../../../hooks/useActivityLog'
import {useRemoveTask} from '../../../hooks/useRemoveTask'
import {tasksLocaleNamespace} from '../../../i18n'
import {type TaskDocument} from '../../../types'
import {CurrentWorkspaceProvider} from '../CurrentWorkspaceProvider'
import {AssigneeEditFormField} from '../fields/assignee/AssigneeEditFormField'
import {DateEditFormField} from '../fields/DateEditFormField'
import {StatusSelector} from '../fields/StatusSelector'
import {Title} from '../fields/TitleField'
import {RemoveTaskDialog} from '../RemoveTaskDialog'
import {getMentionedUsers} from '../utils'
import {TasksCommentsActivity} from './TasksCommentsActivity'

const styles = stylex.create({
  grow: {
    flexBasis: '0%',
    flexGrow: 1,
  },
  firstRow: {
    columnGap: primitives['--sanity-space-2'],
    rowGap: primitives['--sanity-space-3'],
  },
  rowCard: {
    marginTop: 12,
  },
})

function FormActionsMenu({id, value}: {id: string; value: TaskDocument}) {
  const {setViewMode, handleCopyLinkToTask} = useTasksNavigation()
  const mode = use(useTasksMode())
  const telemetry = useTelemetry()

  const onTaskRemoved = useCallback(() => {
    setViewMode({type: 'list'})
    telemetry.log(TaskRemoved)
  }, [setViewMode, telemetry])
  const removeTask = useRemoveTask({id, onRemoved: onTaskRemoved})

  const duplicateTask = useCallback(() => {
    setViewMode({type: 'duplicate', duplicateTaskValues: value})
    telemetry.log(TaskDuplicated)
  }, [setViewMode, telemetry, value])

  const {t} = useTranslation(tasksLocaleNamespace)

  return (
    <>
      <VStack paddingBlockStart={3}>
        <MenuButton
          id="edit-task-menu"
          button={<ContextMenuButton />}
          popover={{
            placement: 'bottom',
            fallbackPlacements: ['bottom-end', 'bottom-start'],
          }}
          menu={
            <Menu>
              <MenuItem
                text={t('menuitem.duplicate.text')}
                icon={CopyIcon}
                onClick={duplicateTask}
                tooltipProps={
                  mode === 'upsell' ? {content: t('menuitem.duplicate.upsell-tooltip')} : undefined
                }
                disabled={mode === 'upsell'}
              />
              <MenuItem
                text={t('menuitem.copylink.text')}
                icon={LinkIcon}
                onClick={handleCopyLinkToTask}
              />
              <MenuDivider />
              <MenuItem
                text={t('menuitem.delete.text')}
                icon={TrashIcon}
                onClick={removeTask.handleOpenDialog}
                tone="critical"
              />
            </Menu>
          }
        />
      </VStack>
      <RemoveTaskDialog {...removeTask} />
    </>
  )
}

function FormEditInner(props: ObjectInputProps) {
  const statusField = props.schemaType.fields.find((f) => f.name === 'status')
  const value = props.value as TaskDocument
  const currentUser = useCurrentUser()
  const {t} = useTranslation(tasksLocaleNamespace)
  const activityData = useActivityLog(value).changes
  const handleChangeAndSubscribe = useCallback(
    (patch: FormPatch | PatchEvent | FormPatch[]) => {
      const subscribers = value.subscribers || []
      props.onChange(patch)
      if (!currentUser) return
      if (!subscribers.includes(currentUser.id)) {
        props.onChange(set([...subscribers, currentUser.id], ['subscribers']))
      }
    },
    [currentUser, props, value.subscribers],
  )
  if (!statusField) {
    throw new Error('Status field not found')
  }
  if (!value?._id) {
    return <LoadingBlock />
  }

  return (
    <>
      <HStack align="start" gap={3}>
        <VStack xstyle={styles.grow}>
          <Title
            onChange={handleChangeAndSubscribe}
            value={props.value?.title}
            path={['title']}
            placeholder={t('form.input.title.placeholder')}
          />
        </VStack>
        <FormActionsMenu id={props.value?._id} value={value} />
      </HStack>

      <StudioCard borderTop xstyle={styles.rowCard}>
        <HStack
          align="start"
          justify="start"
          paddingBlockEnd={3}
          paddingBlockStart={5}
          wrap="wrap"
          xstyle={styles.firstRow}
        >
          <TooltipDelayGroupProvider>
            <StatusSelector
              value={props.value?.status}
              path={['status']}
              onChange={handleChangeAndSubscribe}
              options={statusField.type.options.list}
            />
            <AssigneeEditFormField
              value={props.value?.assignedTo}
              onChange={handleChangeAndSubscribe}
              path={['assignedTo']}
            />
            <DateEditFormField
              value={props.value?.dueBy}
              onChange={handleChangeAndSubscribe}
              path={['dueBy']}
            />
          </TooltipDelayGroupProvider>
        </HStack>
      </StudioCard>

      {props.renderDefault(props)}
      <CurrentWorkspaceProvider>
        <TasksCommentsActivity
          value={value}
          onChange={props.onChange}
          activityData={activityData}
        />
      </CurrentWorkspaceProvider>
    </>
  )
}

export function FormEdit(props: ObjectInputProps) {
  const value = props.value as TaskDocument
  const currentUser = useCurrentUser()
  const subscribers = useMemo(() => value.subscribers || [], [value.subscribers])

  const transformPatches = useCallback(
    (patches: FormPatch[]) => {
      if (!currentUser) return patches
      if (patches.some((patch) => patch.path[0] === 'subscribers')) {
        return patches
      }
      if (
        patches.some((patch) => patch.path[0] === 'context' && patch.path[1] === 'notification')
      ) {
        return patches
      }

      const newSubscribers = [...subscribers]

      // If the assignee field is changing, we should subscribe the new assignee to the task.
      const changeAssigneePatch = patches.find((patch) => patch.path[0] === 'assignedTo')
      if (
        changeAssigneePatch &&
        changeAssigneePatch.type === 'set' &&
        typeof changeAssigneePatch.value === 'string' &&
        !newSubscribers.includes(changeAssigneePatch.value)
      ) {
        newSubscribers.push(changeAssigneePatch.value)
      }

      // When the user edits the form it should be subscribed to it, unless he is changing the subscribers list.
      if (!newSubscribers.includes(currentUser.id)) {
        newSubscribers.push(currentUser.id)
      }

      // Check if the description field changed, and new mentions have been added.
      const changedDescriptionPatch = patches.find(
        (patch) => patch.path[0] === 'description' && patch.type === 'set',
      )
      if (changedDescriptionPatch) {
        const prevMentionedUser = getMentionedUsers(value.description)
        const newDescription =
          changedDescriptionPatch.type === 'set'
            ? (changedDescriptionPatch.value as PortableTextBlock[] | undefined)
            : undefined

        const newMentionedUser = getMentionedUsers(newDescription)

        const diff = newMentionedUser.filter((user) => !prevMentionedUser.includes(user))
        diff.forEach((user) => {
          if (!newSubscribers.includes(user)) {
            newSubscribers.push(user)
          }
        })
      }

      // If the subscribers list has changed, we should update the subscribers list.
      if (newSubscribers.length !== subscribers.length) {
        patches.push(set(newSubscribers, ['subscribers']))
      }

      return patches
    },
    [currentUser, subscribers, value.description],
  )

  return (
    <TransformPatches transform={transformPatches}>
      <FormEditInner {...props} />
    </TransformPatches>
  )
}
