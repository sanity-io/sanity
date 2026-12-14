import {Button} from '@astryxdesign/core/Button'
import {Dialog, DialogHeader} from '@astryxdesign/core/Dialog'
import {HStack} from '@astryxdesign/core/HStack'
import {Text} from '@astryxdesign/core/Text'
import {VStack} from '@astryxdesign/core/VStack'
import {useState} from 'react'
import {type DocumentActionComponent, type DocumentActionDescription} from 'sanity'

export const useTestCustomComponentAction: DocumentActionComponent = () => {
  const [open, setOpen] = useState<boolean>(false)
  const toggleOpen = () => setOpen((v) => !v)

  return {
    label: 'Custom modal',
    tone: 'primary',
    onHandle: toggleOpen,
    dialog: {
      type: 'custom',
      component: open && (
        <Dialog
          isOpen
          onOpenChange={toggleOpen}
          id="custom-modal"
          width="var(--sanity-container-1)"
        >
          <DialogHeader title="Custom action component" onOpenChange={toggleOpen} />
          <VStack>
            <Text as="div">This dialog is rendered using a custom dialog component.</Text>
          </VStack>
          <HStack justify="end" padding={2}>
            <Button onClick={toggleOpen} label="Close" />
          </HStack>
        </Dialog>
      ),
    },
  } satisfies DocumentActionDescription
}

useTestCustomComponentAction.displayName = 'TestCustomComponentAction'
