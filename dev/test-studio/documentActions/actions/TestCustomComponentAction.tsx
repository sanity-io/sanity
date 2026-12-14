import {useState} from 'react'
import {type DocumentActionComponent, type DocumentActionDescription} from 'sanity'
import {Text, Flex} from '@sanity/ui'

import {Button} from '../../ui/Button'
import {Dialog} from '../../ui/Dialog'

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
          header="Custom action component"
          id="custom-modal"
          onClose={toggleOpen}
          width={1}
          footer={
            <Flex flexDirection="column">
              <Button onClick={toggleOpen} text="Close" />
            </Flex>
          }
        >
          <Text as="div" trim={true}>
            This dialog is rendered using a custom dialog component.
          </Text>
        </Dialog>
      ),
    },
  } satisfies DocumentActionDescription
}

useTestCustomComponentAction.displayName = 'TestCustomComponentAction'
