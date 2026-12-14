import {HStack} from '@astryxdesign/core/HStack'
import {Switch} from '@astryxdesign/core/Switch'
import {VStack} from '@astryxdesign/core/VStack'
import {TrashIcon} from '@sanity/icons/Trash'
import {useTelemetry} from '@sanity/telemetry/react'
import * as stylex from '@stylexjs/stylex'
import {useCallback, useEffect, useState, useEffectEvent} from 'react'

import {Button} from '../../../../../ui-components/button/Button'
import {useStudioToast} from '../../../../astryx'
import {set} from '../../../../form/patch/patch'
import {type ObjectInputProps} from '../../../../form/types/inputProps'
import {useTranslation} from '../../../../i18n/hooks/useTranslation'
import {TaskCreated} from '../../../__telemetry__/tasks.telemetry'
import {useTasksNavigation} from '../../../context/navigation/useTasksNavigation'
import {useTasks} from '../../../context/tasks/useTasks'
import {useRemoveTask} from '../../../hooks/useRemoveTask'
import {tasksLocaleNamespace} from '../../../i18n'
import {type TaskDocument} from '../../../types'
import {getMentionedUsers} from '../utils'

const styles = stylex.create({
  grow: {
    flexBasis: '0%',
    flexGrow: 1,
  },
})

const getTaskSubscribers = (task: TaskDocument): string[] => {
  const subscribers = task.subscribers || []

  getMentionedUsers(task.description).forEach((user) => {
    if (!subscribers.includes(user)) subscribers.push(user)
  })

  // Check if the task has been assigned, add the assignee to the subscribers list.
  if (task.assignedTo) {
    if (!subscribers.includes(task.assignedTo)) {
      subscribers.push(task.assignedTo)
    }
  }
  return subscribers
}
export function FormCreate(props: ObjectInputProps) {
  const [creating, setCreating] = useState(false)
  const {onChange} = props
  const {setViewMode, setActiveTab} = useTasksNavigation()
  const toast = useStudioToast()
  const telemetry = useTelemetry()

  const [createMore, setCreateMore] = useState(false)
  const handleCreateMore = useCallback(() => setCreateMore((p) => !p), [])

  const value = props.value as TaskDocument
  const onRemove = useCallback(() => {
    setViewMode({type: 'list'})
  }, [setViewMode])
  const {handleRemove, removeStatus} = useRemoveTask({id: value._id, onRemoved: onRemove})
  const {t} = useTranslation(tasksLocaleNamespace)
  const {data} = useTasks()
  const savedTask = data.find((task) => task._id === value._id)

  const handleCreatingSuccess = useEffectEvent(() => {
    telemetry.log(TaskCreated)
    toast.push({
      closable: true,
      status: 'success',
      title: t('form.status.success'),
    })

    setCreating(false)
    if (createMore) {
      setViewMode({type: 'create'})
    } else {
      setActiveTab('subscribed')
    }
  })
  useEffect(() => {
    // This useEffect takes care of closing the form when a task entered the "creation" state.
    // That action is async and we don't have access to the promise, once the value is updated in the form we will close the form.
    if (creating && savedTask?.createdByUser) {
      // oxlint-disable-next-line react/set-state-in-effect -- closes the form once the task, created asynchronously elsewhere, shows up in the store
      handleCreatingSuccess()
    }
  }, [creating, savedTask?.createdByUser])

  const handleCreatingTimeout = useEffectEvent(() => {
    setCreating(false)
    toast.push({
      closable: true,
      status: 'error',
      title: t('form.status.error.creation-failed'),
    })
  })
  useEffect(() => {
    // If after 10 seconds the task is still in the "creating" state, show an error and reset the creating state.
    let timeoutId: ReturnType<typeof setTimeout> | null = null
    if (creating) {
      timeoutId = setTimeout(() => handleCreatingTimeout(), 10000)
    }
    // Cleanup function to clear the timeout
    return () => {
      if (timeoutId) clearTimeout(timeoutId)
    }
  }, [creating])

  const handleCreate = useCallback(async () => {
    setCreating(true)
    if (!value?.title) {
      toast.push({
        closable: true,
        status: 'error',
        title: t('form.status.error.title-required'),
      })
      return
    }
    onChange([
      set(getTaskSubscribers(value), ['subscribers']),
      set(new Date().toISOString(), ['createdByUser']),
    ])
  }, [value, onChange, t, toast])

  return (
    <>
      {props.renderDefault(props)}

      <VStack paddingBlock={8}>
        <HStack gap={5} paddingBlockStart={1}>
          {value._rev && (
            <Button
              onClick={handleRemove}
              mode="bleed"
              icon={TrashIcon}
              tooltipProps={{
                content: t('buttons.discard.text'),
              }}
              disabled={removeStatus === 'loading'}
              loading={removeStatus === 'loading'}
            />
          )}

          <HStack align="center" gap={2} justify="end" xstyle={styles.grow}>
            <Switch
              label={t('form.input.create-more.text')}
              onChange={handleCreateMore}
              value={createMore}
            />
          </HStack>

          <Button
            text={t('buttons.create.text')}
            onClick={handleCreate}
            disabled={creating}
            loading={creating}
          />
        </HStack>
      </VStack>
    </>
  )
}
