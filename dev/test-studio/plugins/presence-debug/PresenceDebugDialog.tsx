import {Button} from '@astryxdesign/core/Button'
import {Card} from '@astryxdesign/core/Card'
import {Dialog, DialogHeader} from '@astryxdesign/core/Dialog'
import {HStack} from '@astryxdesign/core/HStack'
import {Spinner} from '@astryxdesign/core/Spinner'
import {Text} from '@astryxdesign/core/Text'
import {VStack} from '@astryxdesign/core/VStack'
import * as stylex from '@stylexjs/stylex'
import {useCallback, useMemo, useState} from 'react'
import {
  pathToString,
  type PresenceLocation,
  useCurrentUser,
  useUserListWithPermissions,
  UserAvatar,
  usePresenceStore,
} from 'sanity'

import {type PresenceDebugTarget} from './context'

const styles = stylex.create({
  list: {maxHeight: 280, overflow: 'auto'},
  grow: {flex: 1, minWidth: 0},
})

interface PresenceDebugDialogProps {
  target: PresenceDebugTarget
  onClose: () => void
}

/** Lists the project's users; picking one shows them as present at the target */
export function PresenceDebugDialog(props: PresenceDebugDialogProps) {
  const {target, onClose} = props
  const presenceStore = usePresenceStore()
  const currentUser = useCurrentUser()
  const {data: users, loading} = useUserListWithPermissions({
    documentValue: null,
    permission: 'read',
  })
  const [placed, setPlaced] = useState<string[]>([])

  const location = useMemo(
    (): PresenceLocation =>
      target.location ?? {
        type: 'document',
        documentId: target.documentId,
        path: target.path,
        // oxlint-disable-next-line react/purity -- debug-only plugin; stamps the fake location with the time it was built
        lastActiveAt: new Date().toISOString(),
      },
    [target],
  )

  const place = useCallback(
    (userId: string) => {
      presenceStore.debug.fakePresence(userId, [
        {...location, lastActiveAt: new Date().toISOString()},
      ])
      setPlaced((prev) => (prev.includes(userId) ? prev : [...prev, userId]))
    },
    [location, presenceStore],
  )

  const clearAll = useCallback(() => {
    presenceStore.debug.removeFakePresence()
    setPlaced([])
  }, [presenceStore])

  const where = target.location
    ? `${pathToString(target.location.path)} (cursor)`
    : pathToString(target.path)

  return (
    <Dialog
      isOpen
      id="presence-debug-dialog"
      onOpenChange={onClose}
      width="var(--sanity-container-0)"
    >
      <DialogHeader title="Fake presence here" onOpenChange={onClose} />
      <VStack gap={3}>
        <Card padding={2} variant="transparent">
          <Text type="supporting" color="secondary" as="div">
            Present at{' '}
            <Text as="span" type="code">
              {where}
            </Text>
          </Text>
        </Card>

        {loading && (
          <HStack justify="center" padding={3}>
            <Spinner shade="subtle" />
          </HStack>
        )}

        {/* Keep the dialog short; the list scrolls when the project has many members */}
        <VStack xstyle={styles.list}>
          <VStack gap={1}>
            {(users ?? []).map((user) => {
              const isMe = user.id === currentUser?.id
              const isPlaced = placed.includes(user.id)
              return (
                <Button
                  key={user.id}
                  variant={isPlaced ? 'primary' : 'ghost'}
                  label={`${user.displayName}${isMe ? ' (you)' : ''}`}
                  onClick={() => place(user.id)}
                  size="sm"
                >
                  <HStack align="center" gap={2}>
                    <UserAvatar user={user} size={0} />
                    <div {...stylex.props(styles.grow)}>
                      <Text type="supporting" maxLines={1} as="div">
                        {user.displayName}
                        {isMe ? ' (you)' : ''}
                      </Text>
                    </div>
                    {isPlaced && (
                      <Text size="xsm" color="secondary" as="div">
                        placed
                      </Text>
                    )}
                  </HStack>
                </Button>
              )
            })}
          </VStack>
        </VStack>
      </VStack>
      <HStack justify="between" padding={2}>
        <Button size="sm" variant="ghost" label="Remove all" onClick={clearAll} />
        <Button size="sm" variant="primary" label="Done" onClick={onClose} />
      </HStack>
    </Dialog>
  )
}
