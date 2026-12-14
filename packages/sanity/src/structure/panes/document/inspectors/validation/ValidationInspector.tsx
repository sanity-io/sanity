import {HStack} from '@astryxdesign/core/HStack'
import {Icon} from '@astryxdesign/core/Icon'
import {Text} from '@astryxdesign/core/Text'
import {VStack} from '@astryxdesign/core/VStack'
import {type IconComponent} from '@sanity/icons'
import {ErrorOutlineIcon} from '@sanity/icons/ErrorOutline'
import {InfoOutlineIcon} from '@sanity/icons/InfoOutline'
import {WarningOutlineIcon} from '@sanity/icons/WarningOutline'
import {
  type ObjectSchemaType,
  type Path,
  type SanityDocument,
  type SchemaType,
  type ValidationMarker,
} from '@sanity/types'
import * as stylex from '@stylexjs/stylex'
import {type ErrorInfo, Fragment, type MouseEvent, useCallback, useMemo, useState} from 'react'
import {type DocumentInspectorProps} from 'sanity'
import {useTranslation} from 'sanity/i18n'

import {StudioCard, type StudioCardTone} from '../../../../../core/astryx'
import {mergeParseErrors} from '../../../../../core/form/store/utils/mergeParseErrors'
import {useParseErrors} from '../../../../../core/form/studio/contexts/ParseErrors'
import {isGoingToUnpublish} from '../../../../../core/releases/util/isGoingToUnpublish'
import {ErrorBoundary} from '../../../../../ui-components/errorBoundary/ErrorBoundary'
import {DocumentInspectorHeader} from '../../documentInspector/DocumentInspectorHeader'
import {textStyles} from '../../textStyles'
import {useDocumentPane} from '../../useDocumentPane'
import {getPathTitles} from './getPathTitles'

const layoutStyles = stylex.create({
  layout1: {
    overflow: 'hidden',
  },
  layout2: {
    flex: 1,
  },
  layout3: {
    flexBasis: 'auto',
    flexGrow: 0,
    flexShrink: 0,
  },
  layout4: {
    flexBasis: '0%',
    flexGrow: 1,
  },
})

const MARKER_ICON: Record<'error' | 'warning' | 'info', IconComponent> = {
  error: ErrorOutlineIcon,
  warning: WarningOutlineIcon,
  info: InfoOutlineIcon,
}

const MARKER_TONE: Record<'error' | 'warning' | 'info', StudioCardTone> = {
  error: 'critical',
  warning: 'caution',
  info: 'primary',
}

const ICON_STYLE = {margin: '-0.375rem'}

export function ValidationInspector(props: DocumentInspectorProps) {
  const {onClose} = props
  const {onFocus, onPathOpen, schemaType, validation, value, editState} = useDocumentPane()
  const parseErrors = useParseErrors()
  const mergedValidation = useMemo(
    () => mergeParseErrors(validation, parseErrors),
    [validation, parseErrors],
  )
  const {t} = useTranslation('validation')

  const handleOpen = useCallback(
    (path: Path) => {
      onPathOpen(path)
      onFocus(path)
    },
    [onFocus, onPathOpen],
  )

  const isVersionGoingToUnpublish =
    editState && editState.version && isGoingToUnpublish(editState.version)

  return (
    <VStack height="100%" xstyle={layoutStyles.layout1}>
      <DocumentInspectorHeader
        as="header"
        closeButtonLabel={t('panel.close-button-aria-label')}
        flex="none"
        onClose={onClose}
        title={t('panel.title')}
      />

      <StudioCard overflow="auto" padding={3} xstyle={layoutStyles.layout2}>
        {isVersionGoingToUnpublish ? (
          <VStack padding={2}>
            <Text type="supporting" color="inherit" as="div" hasCapsize xstyle={textStyles.muted}>
              {t('panel.unpublish-message')}
            </Text>
          </VStack>
        ) : (
          <>
            {mergedValidation.length === 0 && (
              <VStack padding={2}>
                <Text
                  type="supporting"
                  color="inherit"
                  as="div"
                  hasCapsize
                  xstyle={textStyles.muted}
                >
                  {t('panel.no-errors-message')}
                </Text>
              </VStack>
            )}
            {mergedValidation.length > 0 && (
              <VStack gap={2}>
                {mergedValidation.map((marker, i) => (
                  <ValidationCard
                    // oxlint-disable-next-line no-array-index-key
                    key={i}
                    marker={marker}
                    onOpen={handleOpen}
                    schemaType={schemaType}
                    value={value}
                  />
                ))}
              </VStack>
            )}
          </>
        )}
      </StudioCard>
    </VStack>
  )
}

function ValidationCard(props: {
  marker: ValidationMarker
  onOpen: (path: Path) => void
  schemaType: ObjectSchemaType
  value: Partial<SanityDocument> | null
}) {
  const {marker, onOpen, schemaType, value} = props
  const handleClick = useCallback(
    (event: MouseEvent) => {
      // Allow text selection: if the user selected text, don't navigate
      const selection = window.getSelection()
      if (
        selection &&
        selection.toString().length > 0 &&
        // It's selecting inside the card, so don't navigate
        event.currentTarget.contains(selection.anchorNode)
      ) {
        return
      }
      onOpen(marker.path)
    },
    [marker, onOpen],
  )
  const [errorInfo, setErrorInfo] = useState<{error: Error; info: ErrorInfo} | null>(null)
  const MarkerIcon = MARKER_ICON[marker.level]

  return (
    <ErrorBoundary onCatch={setErrorInfo}>
      {errorInfo && (
        <StudioCard padding={3} radius={2} tone="critical">
          <Text type="supporting" color="inherit" as="div" hasCapsize>
            {errorInfo.error.message}
          </Text>
        </StudioCard>
      )}

      {!errorInfo && (
        <StudioCard
          focusRing
          as="button"
          onClick={handleClick}
          padding={3}
          radius={2}
          style={{userSelect: 'text'}}
          tone={MARKER_TONE[marker.level]}
        >
          <HStack align="start" gap={3}>
            <VStack xstyle={layoutStyles.layout3}>
              <Icon size="md" icon={MarkerIcon} style={ICON_STYLE} xstyle={textStyles.icon} />
            </VStack>

            <VStack gap={2} xstyle={layoutStyles.layout4}>
              <DocumentNodePathBreadcrumbs
                path={marker.path}
                schemaType={schemaType}
                value={value}
              />

              <Text type="supporting" color="inherit" as="div" hasCapsize xstyle={textStyles.muted}>
                {marker.message}
              </Text>
            </VStack>
          </HStack>
        </StudioCard>
      )}
    </ErrorBoundary>
  )
}

function DocumentNodePathBreadcrumbs(props: {
  path: Path
  schemaType: SchemaType
  value: Partial<SanityDocument> | null
}) {
  const {path, schemaType, value} = props

  const pathTitles = useMemo(() => {
    try {
      return getPathTitles({path, schemaType, value})
    } catch (e) {
      console.error(e)
    }
    return null
  }, [path, schemaType, value])

  if (!pathTitles?.length) return null

  return (
    <Text type="supporting" color="inherit" as="div" hasCapsize>
      {pathTitles.map((t, i) => (
        // oxlint-disable-next-line no-array-index-key
        <Fragment key={i}>
          {i > 0 && <span style={{color: 'var(--card-muted-fg-color)', opacity: 0.5}}> / </span>}
          <span style={{fontWeight: 500}}>{t.title || t.name}</span>
        </Fragment>
      ))}
    </Text>
  )
}
