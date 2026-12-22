import {type Meta, type StoryObj} from '@storybook/react-vite'
import {expect, waitFor, within} from 'storybook/test'

import {
  VariantDocumentsEmptyStateStory,
  VariantDocumentsEmptyStateWithoutStructureStory,
  VariantTargetingStory,
} from './VariantDetailBlocksStory'

/**
 * Blocks of a variant definition's page in the states its browser test does not reach: the
 * targeting with a variant type and with no conditions, and the empty state of a definition that
 * no document uses yet.
 */
const meta = {
  title: 'Variants/Detail Blocks',
  component: VariantTargetingStory,
} satisfies Meta<typeof VariantTargetingStory>

export default meta
type Story = StoryObj<typeof meta>

/** Two targeting blocks: conditions with priority and type, and no conditions. */
export const Targeting: Story = {
  play: async () => {
    const body = within(document.body)
    await waitFor(() => expect(body.getAllByTestId('variant-detail-targeting')).toHaveLength(2), {
      timeout: 5000,
    })
  },
}

/** No documents yet, with a Structure tool titled "Content". */
export const DocumentsEmptyState: Story = {
  render: () => <VariantDocumentsEmptyStateStory />,
  play: async () => {
    const body = within(document.body)
    await waitFor(
      () => expect(body.getByTestId('variant-documents-empty-open-structure')).toBeVisible(),
      {timeout: 5000},
    )
    await expect(body.getByTestId('variant-documents-empty-state')).toHaveTextContent(
      'Open a document in Content',
    )
  },
}

/** No documents yet, in a studio without a Structure tool. */
export const DocumentsEmptyStateWithoutStructure: Story = {
  render: () => <VariantDocumentsEmptyStateWithoutStructureStory />,
  play: async () => {
    const body = within(document.body)
    await waitFor(() => expect(body.getByTestId('variant-documents-empty-state')).toBeVisible(), {
      timeout: 5000,
    })
    await expect(
      body.queryByTestId('variant-documents-empty-open-structure'),
    ).not.toBeInTheDocument()
  },
}
