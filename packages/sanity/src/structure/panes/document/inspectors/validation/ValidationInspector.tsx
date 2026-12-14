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
import {type ErrorInfo, Fragment, type MouseEvent, useCallback, useMemo, useState} from 'react'
import {type DocumentInspectorProps} from 'sanity'
import {useTranslation} from 'sanity/i18n'
import {Text, Flex, Box, VStack, Icon} from '@sanity/ui'

import {mergeParseErrors} from '../../../../../core/form/store/utils/mergeParseErrors'
import {useParseErrors} from '../../../../../core/form/studio/contexts/ParseErrors'
import {isGoingToUnpublish} from '../../../../../core/releases/util/isGoingToUnpublish'
import {ErrorBoundary} from '../../../../../ui-components/errorBoundary/ErrorBoundary'
import {SelectableCard} from '../../../../../ui-components/selectableCard/SelectableCard'
import {type CardTone} from '../../../../../ui-components/tones/tones'
import {DocumentInspectorHeader} from '../../documentInspector/DocumentInspectorHeader'
import {useDocumentPane} from '../../useDocumentPane'
import {getPathTitles} from './getPathTitles'
import {validationCard} from './ValidationInspector.css'

const MARKER_ICON: Record<'error' | 'warning' | 'info', IconComponent> = {
  error: ErrorOutlineIcon,
  warning: WarningOutlineIcon,
  info: InfoOutlineIcon,
}

const MARKER_TONE: Record<'error' | 'warning' | 'info', CardTone> = {
  error: 'critical',
  warning: 'caution',
  info: 'primary',
}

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
    <Flex flexDirection="column" height="100%" overflow="hidden">
      <DocumentInspectorHeader
        as="header"
        closeButtonLabel={t('panel.close-button-aria-label')}
        flex="none"
        onClose={onClose}
        title={t('panel.title')}
      />

      <Box flexBasis="0%" flexGrow={1} overflow="auto" padding={3} tone="default">
        {isVersionGoingToUnpublish ? (
          <Box padding={2}>
            <Text muted size={1} as="div" trim={true}>
              {t('panel.unpublish-message')}
            </Text>
          </Box>
        ) : (
          <>
            {mergedValidation.length === 0 && (
              <Box padding={2}>
                <Text muted size={1} as="div" trim={true}>
                  {t('panel.no-errors-message')}
                </Text>
              </Box>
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
      </Box>
    </Flex>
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
        <Box padding={3} radius={2} tone="critical">
          <Text size={1} as="div" trim={true} tone="critical">
            {errorInfo.error.message}
          </Text>
        </Box>
      )}

      {!errorInfo && (
        <SelectableCard
          __unstable_focusRing
          className={validationCard}
          onClick={handleClick}
          padding={3}
          radius={2}
          tone={MARKER_TONE[marker.level]}
        >
          <Flex alignItems="flex-start" gap={3}>
            <Box flexBasis="auto" flexGrow={0} flexShrink={0}>
              <Icon
                size={1}
                icon={MarkerIcon}
                style={{color: 'var(--card-icon-color)', margin: '-0.375rem'}}
              />
            </Box>

            <Flex flexBasis="0%" flexGrow={1} gap={2} flexDirection="column">
              <DocumentNodePathBreadcrumbs
                path={marker.path}
                schemaType={schemaType}
                value={value}
              />

              <Text
                muted
                size={1}
                as="div"
                trim={true}
                style={{color: 'var(--card-muted-fg-color)'}}
              >
                {marker.message}
              </Text>
            </Flex>
          </Flex>
        </SelectableCard>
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
    <Text size={1} as="div" trim={true} style={{color: 'var(--card-fg-color)'}}>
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
