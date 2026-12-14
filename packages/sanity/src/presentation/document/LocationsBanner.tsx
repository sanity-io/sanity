import {ChevronRightIcon} from '@sanity/icons/ChevronRight'
import {DesktopIcon} from '@sanity/icons/Desktop'
import {ErrorOutlineIcon} from '@sanity/icons/ErrorOutline'
import {InfoOutlineIcon} from '@sanity/icons/InfoOutline'
import {WarningOutlineIcon} from '@sanity/icons/WarningOutline'
import * as stylex from '@stylexjs/stylex'
import {type ComponentType, type ReactNode, useCallback, use, useState} from 'react'
import {type ObjectSchemaType} from 'sanity'
import {PresentationContext} from 'sanity/_singletons'
import {useTranslation} from 'sanity/i18n'
import {useIntentLink} from 'sanity/router'

import {Box, Card, Flex, Icon, Spinner, Text} from '../../kit'
import {usePaneRouter} from '../../structure/components/paneRouter/usePaneRouter'
import {DEFAULT_TOOL_NAME, DEFAULT_TOOL_TITLE} from '../constants'
import {presentationLocaleNamespace} from '../i18n'
import {
  type DocumentLocationsState,
  type DocumentLocation,
  type DocumentLocationResolver,
  type DocumentLocationResolvers,
  type PresentationPluginOptions,
} from '../types'
import {useDocumentLocations} from '../useDocumentLocations'
import {useCurrentPresentationToolName} from './useCurrentPresentationToolName'

const styles = stylex.create({
  bleed: {margin: -1},
  icon: {margin: '-0.375rem'},
  chevron: {
    margin: '-0.375rem',
    transform: 'rotate(0)',
    transitionProperty: 'transform',
    transitionDuration: '100ms',
    transitionTimingFunction: 'ease-in-out',
  },
  chevronExpanded: {transform: 'rotate(90deg)'},
})

const TONE_ICONS: Record<'positive' | 'caution' | 'critical', ComponentType> = {
  positive: InfoOutlineIcon,
  caution: WarningOutlineIcon,
  critical: ErrorOutlineIcon,
}

export function LocationsBanner(props: {
  documentId: string
  options: PresentationPluginOptions
  resolvers?: DocumentLocationResolver | DocumentLocationResolvers
  schemaType: ObjectSchemaType
  showPresentationTitle: boolean
  version: string | undefined
}): ReactNode {
  const {documentId, options, resolvers, schemaType, showPresentationTitle, version} = props

  const {state, status} = useDocumentLocations({
    id: documentId,
    version,
    resolvers,
    type: schemaType,
  })

  const isResolving = status === 'resolving'

  const {locations, message, tone} = state
  const locationsCount = locations?.length || 0

  const {t} = useTranslation(presentationLocaleNamespace)
  const presentation = use(PresentationContext)
  const presentationName = presentation?.name
  const [expanded, setExpanded] = useState(false)
  const toggle = useCallback(() => {
    if (!locationsCount) return
    setExpanded((v) => !v)
  }, [locationsCount])

  const title = isResolving
    ? t('locations-banner.resolving.text')
    : message || t('locations-banner.locations-count', {count: locationsCount})

  const ToneIcon = tone ? TONE_ICONS[tone] : undefined

  if (!resolvers || status === 'empty') return null
  return (
    <Card padding={1} radius={2} border tone={tone}>
      <div {...stylex.props(styles.bleed)}>
        {!locations && (
          <Flex alignItems="flex-start" gap={3} padding={3}>
            {tone && ToneIcon && (
              <Box flexBasis="auto" flexGrow={0} flexShrink={0}>
                <Icon size={1} muted icon={ToneIcon} tone={tone} xstyle={styles.icon} />
              </Box>
            )}
            <Box flexBasis="0%" flexGrow={1}>
              <Text size={1} weight="medium" as="div" trim={true} tone={tone}>
                {showPresentationTitle && <>{options.title || DEFAULT_TOOL_TITLE} &middot; </>}
                {title}
              </Text>
            </Box>
          </Flex>
        )}
        {locations && (
          <>
            <Card
              as={locationsCount ? 'button' : undefined}
              onClick={toggle}
              padding={3}
              radius={1}
              tone="inherit"
            >
              <Flex gap={3}>
                <Box flexBasis="auto" flexGrow={0} flexShrink={0}>
                  {isResolving ? (
                    <Spinner size={1} />
                  ) : locationsCount === 0 ? (
                    <Icon size={1} icon={InfoOutlineIcon} tone={tone} xstyle={styles.icon} />
                  ) : (
                    <Icon
                      size={1}
                      icon={ChevronRightIcon}
                      tone={tone}
                      xstyle={[styles.chevron, expanded && styles.chevronExpanded]}
                    />
                  )}
                </Box>
                <Box flexBasis="0%" flexGrow={1}>
                  <Text size={1} weight="medium" as="div" trim={true} tone={tone}>
                    {showPresentationTitle && <>{options.title || DEFAULT_TOOL_TITLE} &middot; </>}
                    {title}
                  </Text>
                </Box>
              </Flex>
            </Card>
            <Flex hidden={!expanded} marginTop={1} gap={1} flexDirection="column">
              {locations.map((l) => {
                let active = false
                if (
                  (options.name || DEFAULT_TOOL_NAME) === presentationName &&
                  presentation?.params.preview
                ) {
                  active = areUrlsMatching(presentation.params.preview, l.href)
                }

                return (
                  <LocationItem
                    key={l.href}
                    active={active}
                    documentId={documentId}
                    documentType={schemaType.name}
                    node={l}
                    toolName={options.name || DEFAULT_TOOL_NAME}
                    tone={tone}
                  />
                )
              })}
            </Flex>
          </>
        )}
      </div>
    </Card>
  )
}

function LocationItem(props: {
  active: boolean
  documentId: string
  documentType: string
  node: DocumentLocation
  toolName: string
  tone?: DocumentLocationsState['tone']
}) {
  const {documentId, documentType, node, active, toolName, tone} = props
  const presentation = use(PresentationContext)
  const currentPresentationToolName = useCurrentPresentationToolName()
  const isCurrentTool = toolName === currentPresentationToolName
  const navigate = presentation?.navigate
  const {params: paneParams} = usePaneRouter()

  const presentationLinkProps = useIntentLink({
    intent: 'edit',
    params: {
      id: documentId,
      type: documentType,
      ...presentation?.structureParams,
      ...paneParams,
      mode: 'presentation',
      presentation: toolName,
      preview: node.href,
    },
  })

  const handleCurrentToolClick = useCallback(() => {
    navigate?.({params: {preview: node.href}})
  }, [node.href, navigate])

  const IconComponent = node.icon ?? DesktopIcon

  return (
    <Card
      key={node.href}
      {...(isCurrentTool ? {} : presentationLinkProps)}
      as="a"
      onClick={isCurrentTool ? handleCurrentToolClick : presentationLinkProps.onClick}
      padding={3}
      radius={1}
      pressed={active}
      tone="inherit"
    >
      <Flex gap={3}>
        <Box flexBasis="auto" flexGrow={0} flexShrink={0}>
          <Icon size={1} icon={IconComponent} tone={tone} xstyle={styles.icon} />
        </Box>
        <Flex flexBasis="0%" flexGrow={1} gap={2} flexDirection="column">
          <Text size={1} weight="medium" as="div" trim={true} tone={tone}>
            {node.title}
          </Text>
          {node.showHref !== false && (
            <Text muted size={1} truncate={1} as="div" trim={true} tone={tone}>
              {node.href}
            </Text>
          )}
        </Flex>
      </Flex>
    </Card>
  )
}

/**
 * Compares two URLs to determine if they match based on origin, pathname, and search parameters
 * The previewUrl should have all the search parameters that are in the locationUrl
 */
function areUrlsMatching(previewUrlString: string, locationUrlString: string): boolean {
  try {
    const previewUrl = new URL(previewUrlString, location.origin)
    const locationUrl = new URL(locationUrlString, previewUrl.origin)

    // First compare origin and pathname
    if (previewUrl.origin !== locationUrl.origin || previewUrl.pathname !== locationUrl.pathname) {
      return false
    }

    // Then check search params
    // All search params in locationUrl must exist with the same values in previewUrl
    const locationParams = new URLSearchParams(locationUrl.search)
    const previewParams = new URLSearchParams(previewUrl.search)

    for (const [key, value] of locationParams.entries()) {
      if (previewParams.get(key) !== value) {
        return false
      }
    }

    return true
  } catch {
    // If URL parsing fails, URLs don't match
    return false
  }
}
