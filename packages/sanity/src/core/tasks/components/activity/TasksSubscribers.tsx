import {AvatarGroup, AvatarGroupOverflow} from '@astryxdesign/core/AvatarGroup'
import {HStack} from '@astryxdesign/core/HStack'
import {type Path} from '@sanity/types'
import {AnimatePresence, motion} from 'motion/react'
import {useCallback, useMemo} from 'react'

import {Button} from '../../../../ui-components/button/Button'
import {set} from '../../../form/patch/patch'
import {type PatchEvent} from '../../../form/patch/PatchEvent'
import {type FormPatch} from '../../../form/patch/types'
import {type TaskDocument} from '../../types'
import {TasksUserAvatar} from '../TasksUserAvatar'

interface TasksSubscriberProps {
  value: TaskDocument
  path?: Path
  onChange: (patch: FormPatch | PatchEvent | FormPatch[]) => void
  currentUserId: string
}

export function TasksSubscribers(props: TasksSubscriberProps) {
  const {value, onChange, path, currentUserId} = props

  const userIsSubscribed = value.subscribers?.includes(currentUserId)

  const buttonText = userIsSubscribed ? 'Unsubscribe' : 'Subscribe'

  const handleToggleSubscribe = useCallback(() => {
    const subscribers = value.subscribers || []

    if (!subscribers.includes(currentUserId)) {
      onChange(set(subscribers.concat(currentUserId), path))
    }
    if (subscribers.includes(currentUserId)) {
      onChange(
        set(
          subscribers.filter((subscriberId) => subscriberId !== currentUserId),
          path,
        ),
      )
    }
  }, [value.subscribers, currentUserId, onChange, path])

  return (
    <HStack gap={1} align="center">
      <Button mode="bleed" text={buttonText} onClick={handleToggleSubscribe} />
      {value.subscribers && value.subscribers?.length > 0 && (
        <TasksSubscriberAvatars subscriberIds={value.subscribers} />
      )}
    </HStack>
  )
}

const EMPTY_ARRAY: [] = []
const MAX_AVATARS = 3

interface TasksSubscriberAvatarsProps {
  subscriberIds?: string[]
}

function TasksSubscriberAvatars(props: TasksSubscriberAvatarsProps) {
  const {subscriberIds: subscriberIdsProp} = props

  const subscriberIds = useMemo(() => {
    // Make sure we have valid subscriber IDs
    return subscriberIdsProp?.filter(Boolean) || EMPTY_ARRAY
  }, [subscriberIdsProp])

  return (
    <AnimatePresence initial={false}>
      <AvatarGroup size={20}>
        {subscriberIds.slice(0, MAX_AVATARS).map((subscriberId) => (
          <motion.div
            key={subscriberId}
            exit={{opacity: 0, x: '2px', scale: 0.9}}
            animate={{
              opacity: 1,
              x: 0,
              scale: 1,
              transition: {type: 'spring', visualDuration: 0.2},
            }}
            initial={{opacity: 0, x: '2px', scale: 0.9}}
          >
            <TasksUserAvatar user={{id: subscriberId}} size={0} />
          </motion.div>
        ))}
        {subscriberIds.length > MAX_AVATARS ? (
          <AvatarGroupOverflow count={subscriberIds.length - MAX_AVATARS} />
        ) : null}
      </AvatarGroup>
    </AnimatePresence>
  )
}
