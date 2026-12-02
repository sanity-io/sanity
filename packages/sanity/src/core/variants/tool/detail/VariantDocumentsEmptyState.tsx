import {ArrowRightIcon} from '@sanity/icons/ArrowRight'
import {useCallback, useMemo} from 'react'
import {useRouter} from 'sanity/router'
import {Box, Flex, Text, VStack} from 'ui5'

import {Button} from '../../../../ui-components/button/Button'
import {useTranslation} from '../../../i18n/hooks/useTranslation'
import {Translate} from '../../../i18n/Translate'
import {useWorkspace} from '../../../studio/workspace'
import {variantsLocaleNamespace} from '../../i18n'
import {type SystemVariant} from '../../types'
import {
  parseVariantStickyParam,
  serializeVariantStickyParam,
  updateVariantSelection,
} from '../../util/variantSelection'
import {DEFAULT_VARIANT_TYPE_KEY} from '../../util/variantType'
import {getVariantTitle} from '../util'

const STRUCTURE_APPLICATION_TYPE = 'sanity/structure'
const MESSAGE_COMPONENTS = {Variant: 'strong', Action: 'strong'} as const

/**
 * What a new variant definition's page shows in place of its empty documents table: where its
 * documents come from, and a way to get there. A definition gets documents in Structure: with the
 * variant selected, a document without a version for it shows a banner whose Create variant makes
 * one. The button opens Structure with this variant already selected.
 *
 * @internal
 */
export function VariantDocumentsEmptyState({variant}: {variant: SystemVariant}): React.JSX.Element {
  const {t} = useTranslation(variantsLocaleNamespace)
  const router = useRouter()
  const {basePath, tools} = useWorkspace()
  const structureTool = useMemo(
    () => tools.find((tool) => tool.__internalApplicationType === STRUCTURE_APPLICATION_TYPE),
    [tools],
  )

  const openStructure = useCallback(() => {
    if (!structureTool) return
    // The tools are scoped routes, so another tool is reached by its path. The sticky params the
    // studio carries (perspective and the rest) come along, with this variant selected.
    const params = new URLSearchParams()
    for (const [key, value] of Object.entries(router.stickyParams)) {
      if (typeof value === 'string') params.set(key, value)
    }
    const current = parseVariantStickyParam(
      typeof router.stickyParams.variant === 'string' ? router.stickyParams.variant : undefined,
    )
    const variantParam = serializeVariantStickyParam(
      updateVariantSelection(current, DEFAULT_VARIANT_TYPE_KEY, variant._id),
    )
    if (variantParam) params.set('variant', variantParam)
    const root = basePath === '/' ? '' : basePath.replace(/\/$/, '')
    const query = params.toString()
    router.navigateUrl({path: `${root}/${structureTool.name}${query ? `?${query}` : ''}`})
  }, [basePath, router, structureTool, variant._id])

  return (
    <Box data-testid="variant-documents-empty-state" paddingY={6} paddingX={4}>
      <Flex justifyContent="center">
        <VStack gap={4} style={{maxWidth: 440}}>
          <Text align="center" as="h3" size={2} weight="semibold">
            {t('detail.documents.empty.title')}
          </Text>
          <Text align="center" muted size={1} as="div">
            <Translate
              t={t}
              i18nKey="detail.documents.empty.description"
              components={MESSAGE_COMPONENTS}
              values={{variantTitle: getVariantTitle(variant)}}
            />
          </Text>
          {structureTool && (
            <Flex justifyContent="center">
              <Button
                data-testid="variant-documents-empty-open-structure"
                iconRight={ArrowRightIcon}
                mode="ghost"
                onClick={openStructure}
                text={t('detail.documents.empty.action', {
                  tool: structureTool.title || structureTool.name,
                })}
              />
            </Flex>
          )}
        </VStack>
      </Flex>
    </Box>
  )
}
