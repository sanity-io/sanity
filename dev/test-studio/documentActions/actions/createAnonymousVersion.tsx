import {Banner} from '@astryxdesign/core/Banner'
import {Button} from '@astryxdesign/core/Button'
import {Dialog, DialogHeader} from '@astryxdesign/core/Dialog'
import {HStack} from '@astryxdesign/core/HStack'
import {Text} from '@astryxdesign/core/Text'
import {TextInput} from '@astryxdesign/core/TextInput'
import {VStack} from '@astryxdesign/core/VStack'
import {AsteriskIcon} from '@sanity/icons/Asterisk'
import {useState} from 'react'
import {useClient, type DocumentActionComponent, type DocumentActionDescription} from 'sanity'
import {
  DEFAULT_STUDIO_CLIENT_OPTIONS,
  getPublishedId,
  useSetPerspective,
} from 'sanity/_dangerously_use_private_internals_that_do_not_follow_semver'
import {useDocumentPane} from 'sanity/_dangerously_use_private_internals_that_do_not_follow_semver/structure'

export const useCreateAnonymousVersion: DocumentActionComponent = (props) => {
  const [open, setOpen] = useState<boolean>(false)
  const [status, setStatus] = useState<'idle' | 'creating' | 'created' | 'error'>('idle')
  const [error, setError] = useState<Error | null>(null)
  const [versionName, setVersionName] = useState('')
  const setPerspective = useSetPerspective()
  const toggleOpen = () => setOpen((v) => !v)
  const {displayed} = useDocumentPane()
  const client = useClient(DEFAULT_STUDIO_CLIENT_OPTIONS)

  const handleSubmit = async (event: {preventDefault(): void; currentTarget: HTMLFormElement}) => {
    event.preventDefault()

    if (!displayed?._id) return
    const name = versionName
    if (!name) {
      setError(new Error('Name is required and must be a string'))
      setStatus('error')
      return
    }
    setStatus('creating')
    try {
      const versionId = name.toLocaleLowerCase().replace(/ /g, '-')
      await client.createVersion({
        baseId: displayed._id,
        publishedId: getPublishedId(displayed._id),
        releaseId: versionId,
      })
      setStatus('created')
      toggleOpen()
      setPerspective(versionId)
    } catch (err) {
      setStatus('error')
      if (err instanceof Error) {
        setError(err)
      } else {
        setError(new Error('Unknown error', {cause: err}))
      }
    }
  }

  return {
    label: 'Create anonymous version',
    tone: 'default',
    icon: AsteriskIcon,
    onHandle: toggleOpen,
    dialog: {
      type: 'custom',
      component: open && (
        <Dialog
          isOpen
          id="create-anonymous-version-dialog"
          onOpenChange={toggleOpen}
          width={320}
          padding={0}
        >
          <DialogHeader title="Create anonymous version" onOpenChange={toggleOpen} />
          <form onSubmit={handleSubmit}>
            <VStack padding={8} gap={3}>
              <VStack gap={5}>
                <Text type="supporting" as="div">
                  Create an anonymous version of the document. This will create a new document with
                  the same content as the original document, but with a new ID.
                </Text>
                <TextInput
                  placeholder="agent-<version-name>"
                  type="text"
                  htmlName="name"
                  label="Name"
                  value={versionName}
                  onChange={setVersionName}
                />
              </VStack>
              {status === 'error' && error && <Banner status="error" title={error.message} />}
              <HStack justify="end" gap={2}>
                <Button variant="ghost" onClick={toggleOpen} label="Close" />
                <Button
                  type="submit"
                  label="Create"
                  isLoading={status === 'creating'}
                  isDisabled={status === 'creating'}
                />
              </HStack>
            </VStack>
          </form>
        </Dialog>
      ),
    },
  } satisfies DocumentActionDescription
}

useCreateAnonymousVersion.displayName = 'CreateAnonymousVersion'
