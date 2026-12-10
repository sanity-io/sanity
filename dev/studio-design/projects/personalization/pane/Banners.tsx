// DS-C7 A and B (the old studio's C7 A and B, Figma C7 225:437 and 225:441): the banner, or its
// absence, on a document with no version of the chosen variant in the perspective in view. Drawn in
// the document pane's banner slot; core's own not-in-variant banner is left out while it is on.
//  - A: an explicit banner with Create variant in Drafts and releases; in Published a reason line,
//    since variants are created in Drafts or in a release.
//  - B: in Drafts no banner, a hint under the header; Published and releases as A.
// Create variant runs `sanity.action.document.variant.create` from the document's base, only when
// clicked, and never on the borrowed dataset, which this studio only reads.

import {Box, Button, Card, Flex, Text} from '@sanity/ui'
import {useToast} from '@sanity/ui/toast'
import {useState} from 'react'
import {type SanityClient, useClient, useDataset, usePerspective} from 'sanity'
import {isReleaseDocument} from 'sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy'

import {STOPGAP_DATASET} from '../../../kit/workspaces'
import {hasVersionHere, useVariantBundles} from './useVariantBundles'

const shortId = (id: string) => id.replace(/^_\.variants\./, '')

/** Creates the variant version from the document's base; the failure message, or `null` when it worked. */
async function createVariantVersion(
  studio: SanityClient,
  target: {documentId: string; variantId: string; bundleId: string},
): Promise<string | null> {
  const client = studio.withConfig({apiVersion: 'X', perspective: 'raw', useCdn: false})
  try {
    const base = (await client.fetch('coalesce(*[_id == "drafts." + $id][0], *[_id == $id][0])', {
      id: target.documentId,
    })) as Record<string, unknown> | null
    if (!base) return 'The document has no base version to copy.'
    const content = Object.fromEntries(
      Object.entries(base).filter(([key]) => !key.startsWith('_') || key === '_type'),
    )
    await client.action({
      actionType: 'sanity.action.document.variant.create',
      publishedId: target.documentId,
      variantId: target.variantId,
      bundleId: target.bundleId,
      document: content,
    } as never)
    return null
  } catch (error) {
    return error instanceof Error ? error.message : String(error)
  }
}

export function VariantBanner(props: {documentId: string; option: 'A' | 'B'}) {
  const {documentId, option} = props
  const {selectedPerspective, selectedPerspectiveName, selectedVariants} = usePerspective()
  const variant = selectedVariants[0]
  const bundles = useVariantBundles(documentId, variant?._id)
  const client = useClient({apiVersion: 'X'})
  const dataset = useDataset()
  const toast = useToast()
  const [creating, setCreating] = useState(false)

  if (!variant || !bundles) return null
  const perspective = selectedPerspectiveName ?? 'drafts'
  if (hasVersionHere(bundles, perspective)) return null
  const title = variant.metadata?.title || shortId(variant._id)
  const where = isReleaseDocument(selectedPerspective)
    ? selectedPerspective.metadata.title || perspective
    : perspective === 'published'
      ? 'Published'
      : 'Drafts'

  const create = async () => {
    if (dataset === STOPGAP_DATASET) {
      toast.push({
        closable: true,
        status: 'info',
        title: 'Not created',
        description: `Create variant would write to ${STOPGAP_DATASET}, which this studio only reads.`,
      })
      return
    }
    setCreating(true)
    const failure = await createVariantVersion(client, {
      documentId,
      variantId: shortId(variant._id),
      bundleId: perspective,
    })
    setCreating(false)
    toast.push(
      failure
        ? {
            closable: true,
            status: 'error',
            title: 'Could not create the variant',
            description: failure,
          }
        : {closable: true, status: 'success', title: `${title} variant created in ${where}`},
    )
  }

  if (option === 'B' && perspective === 'drafts') {
    return (
      <Card data-testid="ds-c7-hint" borderBottom paddingX={3} paddingY={2} tone="transparent">
        <Text muted size={1}>
          {title} · not created yet.
        </Text>
      </Card>
    )
  }

  if (perspective === 'published') {
    return (
      <Card data-testid={`ds-c7-${option.toLowerCase()}`} borderBottom padding={3} tone="caution">
        <Text size={1}>This document has no {title} variant.</Text>
        <Box paddingTop={2}>
          <Text muted size={1}>
            Variants are created in Drafts or in a release. Switch the version to create one.
          </Text>
        </Box>
      </Card>
    )
  }

  return (
    <Card data-testid={`ds-c7-${option.toLowerCase()}`} borderBottom padding={3} tone="caution">
      <Flex align="center" gap={3}>
        <Box flex={1}>
          <Text size={1}>This document has no {title} variant.</Text>
        </Box>
        <Button
          disabled={creating}
          fontSize={1}
          onClick={() => void create()}
          padding={2}
          text={creating ? 'Creating…' : 'Create variant'}
          tone="primary"
        />
      </Flex>
    </Card>
  )
}
