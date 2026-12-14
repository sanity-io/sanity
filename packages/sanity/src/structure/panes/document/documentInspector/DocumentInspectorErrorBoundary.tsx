import {HStack} from '@astryxdesign/core/HStack'
import {Icon} from '@astryxdesign/core/Icon'
import {Text} from '@astryxdesign/core/Text'
import {VStack} from '@astryxdesign/core/VStack'
import {ErrorOutlineIcon} from '@sanity/icons/ErrorOutline'
import {SyncIcon} from '@sanity/icons/Sync'
import * as stylex from '@stylexjs/stylex'
import {type ReactNode, useCallback, useState} from 'react'
import {useTranslation} from 'sanity/i18n'

import {StudioCard} from '../../../../core/astryx'
import {Button} from '../../../../ui-components/button/Button'
import {ErrorBoundary} from '../../../../ui-components/errorBoundary/ErrorBoundary'
import {structureLocaleNamespace} from '../../../i18n'
import {textStyles} from '../textStyles'
import {DocumentInspectorHeader} from './DocumentInspectorHeader'

const styles = stylex.create({
  root: {
    height: '100%',
    overflow: 'hidden',
  },
  body: {
    flex: 1,
    overflow: 'auto',
  },
  message: {
    flexBasis: '0%',
    flexGrow: 1,
  },
})

const ICON_STYLE = {margin: '-0.375rem'}

interface DocumentInspectorErrorBoundaryProps {
  children: ReactNode
  onClose: () => void
}

/**
 * Contains inspector crashes to the inspector panel. Errors thrown while rendering an inspector
 * would otherwise reach `StructureToolBoundary`, which rethrows anything that isn't a
 * `PaneResolutionError` and brings down the entire structure tool.
 *
 * @internal
 */
export function DocumentInspectorErrorBoundary(props: DocumentInspectorErrorBoundaryProps) {
  const {children, onClose} = props
  const {t} = useTranslation(structureLocaleNamespace)
  const [error, setError] = useState<Error | null>(null)

  const handleCatch = useCallback(({error: caughtError}: {error: Error}) => {
    setError(caughtError)
  }, [])

  // Unmounting the boundary discards its caught error, so a retry mounts a fresh one
  const handleRetry = useCallback(() => setError(null), [])

  if (error) {
    return (
      <VStack xstyle={styles.root}>
        <DocumentInspectorHeader
          as="header"
          closeButtonLabel={t('document-inspector.error.close-button.aria-label')}
          flex="none"
          onClose={onClose}
          title={t('document-inspector.error.title')}
        />

        <StudioCard padding={3} xstyle={styles.body}>
          <VStack gap={3}>
            <StudioCard padding={3} radius={2} tone="critical">
              <HStack gap={3}>
                <Icon
                  size="md"
                  icon={ErrorOutlineIcon}
                  style={ICON_STYLE}
                  xstyle={textStyles.icon}
                />
                <VStack gap={3} xstyle={styles.message}>
                  <Text type="supporting" color="inherit" as="div" hasCapsize>
                    {t('document-inspector.error.description')}
                  </Text>
                  <Text
                    type="supporting"
                    color="inherit"
                    as="div"
                    hasCapsize
                    xstyle={textStyles.muted}
                  >
                    {error.message}
                  </Text>
                </VStack>
              </HStack>
            </StudioCard>

            <div>
              <Button
                icon={SyncIcon}
                mode="ghost"
                onClick={handleRetry}
                text={t('document-inspector.error.retry-button.text')}
              />
            </div>
          </VStack>
        </StudioCard>
      </VStack>
    )
  }

  return <ErrorBoundary onCatch={handleCatch}>{children}</ErrorBoundary>
}
