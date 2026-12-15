import {ArrowRightIcon} from '@sanity/icons/ArrowRight'
import {useCallback, useMemo} from 'react'
import {type SearchParam, useRouter} from 'sanity/router'

import {Button} from '../../../../ui-components/button/Button'
import {Box, Flex, Text, VStack} from '../../../../ui-kit'
import {useTranslation} from '../../../i18n/hooks/useTranslation'
import {Translate} from '../../../i18n/Translate'
import {useGetDefaultPerspective} from '../../../perspective/useGetDefaultPerspective'
import {getVariantStickyParams} from '../../../perspective/useSetVariant'
import {createRouter} from '../../../studio/router/router'
import {useWorkspace} from '../../../studio/workspace'
import {variantsLocaleNamespace} from '../../i18n'
import {type SystemVariant} from '../../types'
import {getVariantType} from '../../util/variantType'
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
  const defaultPerspective = useGetDefaultPerspective()
  const {basePath, tools} = useWorkspace()
  const structureTool = useMemo(
    () => tools.find((tool) => tool.__internalApplicationType === STRUCTURE_APPLICATION_TYPE),
    [tools],
  )
  // The router this page gets is scoped to the Variants tool, so it cannot address another tool.
  // The studio's root router, rebuilt from the same workspace, encodes the path to one.
  const studioRouter = useMemo(() => createRouter({basePath, tools}), [basePath, tools])

  const openStructure = useCallback(() => {
    if (!structureTool) return
    const stickyParams: Record<string, string | null | undefined> = {
      ...router.stickyParams,
      ...getVariantStickyParams(
        {variantId: variant._id, type: getVariantType(variant)},
        typeof router.stickyParams.variant === 'string' ? router.stickyParams.variant : undefined,
        defaultPerspective,
      ),
    }
    const searchParams = Object.entries(stickyParams).filter(
      (entry): entry is SearchParam => typeof entry[1] === 'string' && entry[1] !== '',
    )
    router.navigateUrl({
      path: studioRouter.encode({tool: structureTool.name, _searchParams: searchParams}),
    })
  }, [defaultPerspective, router, structureTool, studioRouter, variant])

  const toolTitle = structureTool ? structureTool.title || structureTool.name : null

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
              i18nKey={
                toolTitle
                  ? 'detail.documents.empty.description'
                  : 'detail.documents.empty.description-without-tool'
              }
              components={MESSAGE_COMPONENTS}
              values={{variantTitle: getVariantTitle(variant), tool: toolTitle ?? ''}}
            />
          </Text>
          {toolTitle && (
            <Flex justifyContent="center">
              <Button
                data-testid="variant-documents-empty-open-structure"
                iconRight={ArrowRightIcon}
                mode="ghost"
                onClick={openStructure}
                text={t('detail.documents.empty.action', {tool: toolTitle})}
              />
            </Flex>
          )}
        </VStack>
      </Flex>
    </Box>
  )
}
