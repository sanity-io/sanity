import {Button} from '@astryxdesign/core/Button'
import {HStack} from '@astryxdesign/core/HStack'
import {Text} from '@astryxdesign/core/Text'
import {TextInput} from '@astryxdesign/core/TextInput'
import {VStack} from '@astryxdesign/core/VStack'
import {useEffect, useState} from 'react'
import {useClient} from 'sanity'

const LISTENER_FLOOD_API_VERSION = '2025-02-07'
const DEFAULT_LISTENER_COUNT = 60

function ListenerFloodItem() {
  const client = useClient({apiVersion: LISTENER_FLOOD_API_VERSION})

  useEffect(() => {
    const subscription = client.listen('*[_type == "listenerFloodDocument"]').subscribe()
    return () => subscription.unsubscribe()
  }, [client])

  return null
}

export function ListenerFlood() {
  const [listenerCount, setListenerCount] = useState(DEFAULT_LISTENER_COUNT)
  const [listenerIds, setListenerIds] = useState<string[]>([])

  function handleOpen() {
    setListenerIds(Array.from({length: listenerCount}, () => crypto.randomUUID()))
  }

  function handleClose() {
    setListenerIds([])
  }

  const isOpen = listenerIds.length > 0
  const isClosed = listenerIds.length === 0

  return (
    <VStack padding={8} gap={5}>
      <Text>
        Opens the given number of listeners through <code>useClient().listen</code>, to trigger the
        dev-mode excessive listener count warning.
      </Text>
      <HStack gap={2} align="end">
        <TextInput
          label="Listener count"
          isLabelHidden
          inputMode="numeric"
          value={String(listenerCount)}
          onChange={(value) => setListenerCount(Number(value))}
          isDisabled={isOpen}
        />
        <Button label="Open" variant="primary" onClick={handleOpen} isDisabled={isOpen} />
        <Button label="Close" variant="destructive" onClick={handleClose} isDisabled={isClosed} />
      </HStack>
      <Text type="supporting" color="secondary" data-testid="listener-flood-count">
        {isOpen ? `${listenerIds.length} listeners open` : 'Listeners closed'}
      </Text>
      {listenerIds.map((listenerId) => (
        <ListenerFloodItem key={listenerId} />
      ))}
    </VStack>
  )
}
