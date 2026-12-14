import {HStack} from '@astryxdesign/core/HStack'
import {Icon} from '@astryxdesign/core/Icon'
import {Spinner} from '@astryxdesign/core/Spinner'
import {VStack} from '@astryxdesign/core/VStack'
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

import {StudioCard} from '../../core/astryx'
import {TextWithTone} from '../../core/components/textWithTone/TextWithTone'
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

const TONE_ICONS: Record<'positive' | 'caution' | 'critical', ComponentType> = {
  positive: InfoOutlineIcon,
  caution: WarningOutlineIcon,
  critical: ErrorOutlineIcon,
}

const ICON_COLORS = {
  positive: 'success',
  caution: 'warning',
  critical: 'error',
} as const

const styles = stylex.create({
  inset: {
    margin: -1,
  },
  fixed: {
    flexBasis: 'auto',
    flexGrow: 0,
    flexShrink: 0,
  },
  grow: {
    flexBasis: '0%',
    flexGrow: 1,
  },
  growColumn: {
    flexBasis: '0%',
    flexGrow: 1,
    minWidth: 0,
  },
  chevron: {
    transitionDuration: '100ms',
    transitionProperty: 'transform',
    transitionTimingFunction: 'ease-in-out',
  },
  chevronExpanded: {
    transform: 'rotate(90deg)',
  },
  list: {
    marginTop: 4,
  },
  hidden: {
    display: 'none',
  },
})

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
    <StudioCard padding={1} radius={2} border tone={tone}>
      <div {...stylex.props(styles.inset)}>
        {!locations && (
          <HStack align="start" gap={3} padding={3}>
            {tone && ToneIcon && (
              <div {...stylex.props(styles.fixed)}>
                <Icon color={ICON_COLORS[tone]} icon={ToneIcon} size="sm" />
              </div>
            )}
            <div {...stylex.props(styles.grow)}>
              <TextWithTone tone={tone ?? 'neutral'} size={1} weight="medium">
                {showPresentationTitle && <>{options.title || DEFAULT_TOOL_TITLE} &middot; </>}
                {title}
              </TextWithTone>
            </div>
          </HStack>
        )}
        {locations && (
          <>
            <StudioCard
              as={locationsCount ? 'button' : undefined}
              onClick={toggle}
              padding={3}
              radius={1}
              tone="inherit"
            >
              <HStack gap={3}>
                <div {...stylex.props(styles.fixed)}>
                  {isResolving ? (
                    <Spinner shade="subtle" size="sm" />
                  ) : locationsCount === 0 ? (
                    <Icon
                      color={tone ? ICON_COLORS[tone] : 'inherit'}
                      icon={InfoOutlineIcon}
                      size="sm"
                    />
                  ) : (
                    <Icon
                      color={tone ? ICON_COLORS[tone] : 'inherit'}
                      icon={ChevronRightIcon}
                      size="sm"
                      xstyle={[styles.chevron, expanded && styles.chevronExpanded]}
                    />
                  )}
                </div>
                <div {...stylex.props(styles.grow)}>
                  <TextWithTone tone={tone ?? 'neutral'} size={1} weight="medium">
                    {showPresentationTitle && <>{options.title || DEFAULT_TOOL_TITLE} &middot; </>}
                    {title}
                  </TextWithTone>
                </div>
              </HStack>
            </StudioCard>
            <VStack gap={1} hidden={!expanded} xstyle={[styles.list, !expanded && styles.hidden]}>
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
            </VStack>
          </>
        )}
      </div>
    </StudioCard>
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
    <StudioCard
      key={node.href}
      {...(isCurrentTool ? {} : presentationLinkProps)}
      as="a"
      onClick={isCurrentTool ? handleCurrentToolClick : presentationLinkProps.onClick}
      padding={3}
      radius={1}
      pressed={active}
      tone="inherit"
    >
      <HStack gap={3}>
        <div {...stylex.props(styles.fixed)}>
          <Icon color={tone ? ICON_COLORS[tone] : 'inherit'} icon={IconComponent} size="sm" />
        </div>
        <VStack gap={2} xstyle={styles.growColumn}>
          <TextWithTone tone={tone ?? 'neutral'} size={1} weight="medium">
            {node.title}
          </TextWithTone>
          {node.showHref !== false && (
            <TextWithTone tone={tone ?? 'neutral'} muted size={1} truncate={1}>
              {node.href}
            </TextWithTone>
          )}
        </VStack>
      </HStack>
    </StudioCard>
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
