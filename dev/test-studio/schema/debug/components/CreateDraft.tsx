import {Button} from '@astryxdesign/core/Button'
import {Text} from '@astryxdesign/core/Text'
import {VStack} from '@astryxdesign/core/VStack'
import {useCallback, useState} from 'react'
import {useClient, usePerspective} from 'sanity'
import {
  getDraftId,
  getDefaultVariant,
} from 'sanity/_dangerously_use_private_internals_that_do_not_follow_semver'
import {
  getTargetSiblings,
  useVariantDocumentOperations,
} from 'sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy'
import {useDocumentPane} from 'sanity/_dangerously_use_private_internals_that_do_not_follow_semver/structure'

export function CreateDraft() {
  const {documentId, documentType, value, targetDocumentState} = useDocumentPane()
  const {selectedVariants} = usePerspective()
  const selectedVariant = getDefaultVariant(selectedVariants)
  const {createVariantDocument} = useVariantDocumentOperations()
  const client = useClient({apiVersion: '2025-01-30'})
  const [creatingDraft, setCreatingDraft] = useState(false)
  const [error, setError] = useState<Error | null>(null)
  const siblings = getTargetSiblings(targetDocumentState)
  const draftId = siblings?.draft?._id

  const createDraft = useCallback(async () => {
    const handleCreate = async () => {
      const baseDocument = {
        ...value,
        _type: documentType,
        name: `${value.name} (draft)`,
      }
      if (selectedVariant?._id) {
        await createVariantDocument({
          document: baseDocument,
          documentGroupId: documentId,
          selectedPerspective: 'drafts',
          variant: {_id: selectedVariant._id},
          location: 'document_pane',
        })
      } else {
        await client.createIfNotExists({
          ...baseDocument,
          _id: getDraftId(documentId),
        })
      }
    }
    try {
      setCreatingDraft(true)
      await handleCreate()
    } catch (e) {
      setError(e)
    }
    setCreatingDraft(false)
  }, [client, documentId, documentType, value, selectedVariant, createVariantDocument])

  return (
    <VStack gap={2}>
      <Button
        isLoading={creatingDraft}
        onClick={createDraft}
        width="100%"
        label="Create Draft"
        isDisabled={Boolean(draftId) || creatingDraft}
      />
      {error && (
        <Text size="xsm" as="div">
          {error.message}
        </Text>
      )}
    </VStack>
  )
}
