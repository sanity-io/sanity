import {Heading} from '@astryxdesign/core/Heading'
import {Text} from '@astryxdesign/core/Text'
import {VStack} from '@astryxdesign/core/VStack'
import {primitives} from '@repo/eval-sanity-theme/astryx/tokens.stylex.ts'
import {type SanityDocument} from '@sanity/types'
import * as stylex from '@stylexjs/stylex'
import {useCallback, useEffect, useMemo, useState} from 'react'
import {type GeneralPreviewLayoutKey} from 'sanity'
import {Translate, useTranslation} from 'sanity/i18n'

import {CommandList} from '../../../core/components/commandList/CommandList'
import {type CommandListRenderItemCallback} from '../../../core/components/commandList/types'
import {Delay} from '../../../core/components/Delay'
import {ErrorActions} from '../../../core/components/errorActions/ErrorActions'
import {LoadingBlock} from '../../../core/components/loadingBlock/LoadingBlock'
import {isDev} from '../../../core/environment'
import {useSchema} from '../../../core/hooks/useSchema'
import {SanityDefaultPreview} from '../../../core/preview/components/SanityDefaultPreview'
import {getPublishedId} from '../../../core/util/draftUtils'
import {paneCommandList} from '../../components/pane/PaneCommandList.styles'
import {PaneContent} from '../../components/pane/PaneContent'
import {usePane} from '../../components/pane/usePane'
import {usePaneLayout} from '../../components/pane/usePaneLayout'
import {PaneItem} from '../../components/paneItem/PaneItem'
import {structureLocaleNamespace} from '../../i18n'
import {FULL_LIST_LIMIT} from './constants'
import {type DocumentListPaneItem, type LoadingVariant, type SortOrder} from './types'

const styles = stylex.create({
  loadingView: {
    paddingInline: primitives['--sanity-space-3'],
    paddingBottom: primitives['--sanity-space-2'],
  },
  rootBox: {
    position: 'relative',
    height: '100%',
    overflow: 'hidden',
    opacity: 1,
    transitionProperty: 'opacity',
    transitionDuration: '0.4s',
  },
  rootBoxMuted: {
    opacity: 0.8,
  },
  commandListBox: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: 0,
    bottom: 0,
  },
  maxItems: {
    marginBlock: primitives['--sanity-space-1'],
    paddingInline: primitives['--sanity-space-3'],
    paddingBlock: primitives['--sanity-space-4'],
  },
  centered: {
    height: '100%',
  },
  container: {
    width: '100%',
    maxWidth: primitives['--sanity-container-1'],
  },
  message: {
    paddingInline: primitives['--sanity-space-4'],
    paddingBlock: primitives['--sanity-space-5'],
  },
})

interface DocumentListPaneContentProps {
  childItemId?: string
  error: {message: string} | null
  filterIsSimpleTypeConstraint: boolean
  hasMaxItems?: boolean
  muted?: boolean
  hasSearchQuery: boolean
  isActive?: boolean
  isLazyLoading: boolean
  isLoading: boolean
  isConnected?: boolean
  autoRetry?: boolean
  canRetry: boolean
  retryCount?: number
  isRetrying?: boolean
  items: DocumentListPaneItem[]
  layout?: GeneralPreviewLayoutKey
  loadingVariant?: LoadingVariant
  onEndReached: () => void
  onRetry?: () => void
  paneTitle: string
  searchInputElement: HTMLInputElement | null
  showIcons: boolean
  sortOrder?: SortOrder
}

const SKELETON_ITEMS = [...Array(30).keys()]

function LoadingView(props: {layout?: GeneralPreviewLayoutKey}) {
  const {layout} = props

  return (
    <VStack gap={1} xstyle={styles.loadingView}>
      {SKELETON_ITEMS.map((num) => (
        <SanityDefaultPreview key={num} isPlaceholder layout={layout} />
      ))}
    </VStack>
  )
}

export function DocumentListPaneContent(props: DocumentListPaneContentProps) {
  const {
    childItemId,
    error,
    isRetrying,
    autoRetry,
    filterIsSimpleTypeConstraint,
    hasMaxItems,
    hasSearchQuery,
    isActive,
    isLazyLoading,
    muted,
    isLoading,
    isConnected,
    retryCount,
    canRetry,
    items,
    layout,
    loadingVariant,
    onEndReached,
    onRetry,
    paneTitle,
    searchInputElement,
    showIcons,
    sortOrder,
  } = props

  const schema = useSchema()

  const {collapsed: layoutCollapsed} = usePaneLayout()
  const {collapsed, index} = usePane()
  const [shouldRender, setShouldRender] = useState(!collapsed)
  const {t} = useTranslation(structureLocaleNamespace)

  const handleEndReached = useCallback(() => {
    if (shouldRender) {
      onEndReached()
    }
  }, [onEndReached, shouldRender])

  useEffect(() => {
    if (collapsed) return undefined

    const timer = setTimeout(() => {
      setShouldRender(true)
    }, 0)

    return () => {
      clearTimeout(timer)
    }
    // oxlint-disable-next-line react/exhaustive-effect-dependencies -- pre-existing violation, to be fixed in a follow-up
  }, [collapsed, items])

  const renderItem = useCallback<CommandListRenderItemCallback<SanityDocument>>(
    (item, {activeIndex}) => {
      const publishedId = getPublishedId(item._id)
      const isSelected = childItemId === publishedId
      const pressed = !isActive && isSelected
      const selected = isActive && isSelected
      const isLastItem = activeIndex === items.length - 1
      const showSpinner = isLastItem && isLazyLoading
      const showMaxItemsMessage = isLastItem && hasMaxItems

      return (
        <>
          <PaneItem
            icon={showIcons ? undefined : false}
            id={publishedId}
            layout={layout}
            marginBottom={1}
            pressed={pressed}
            schemaType={schema.get(item._type)}
            selected={selected}
            sortOrder={sortOrder}
            value={item}
          />

          {showSpinner && <LoadingBlock />}

          {showMaxItemsMessage && (
            <div {...stylex.props(styles.maxItems)}>
              <Text as="div" color="secondary" hasCapsize justify="center" type="supporting">
                {t('panes.document-list-pane.max-items.text', {limit: FULL_LIST_LIMIT})}
              </Text>
            </div>
          )}
        </>
      )
    },
    [
      childItemId,
      isActive,
      items.length,
      layout,
      schema,
      showIcons,
      sortOrder,
      hasMaxItems,
      isLazyLoading,
      t,
    ],
  )

  const noDocumentsContent = useMemo(() => {
    if (hasSearchQuery) {
      return (
        <VStack align="center" height="100%" justify="center">
          <div {...stylex.props(styles.container)}>
            <div {...stylex.props(styles.message)}>
              <Text as="div" color="secondary" hasCapsize justify="center" type="body">
                {t('panes.document-list-pane.no-documents.text')}
              </Text>
            </div>
          </div>
        </VStack>
      )
    }

    return (
      <VStack align="center" height="100%" justify="center">
        <div {...stylex.props(styles.container)}>
          <div {...stylex.props(styles.message)}>
            <Text as="div" color="secondary" hasCapsize justify="center" type="body">
              {filterIsSimpleTypeConstraint
                ? t('panes.document-list-pane.no-documents-of-type.text')
                : t('panes.document-list-pane.no-matching-documents.text')}
            </Text>
          </div>
        </div>
      </VStack>
    )
  }, [filterIsSimpleTypeConstraint, hasSearchQuery, t])

  const mainContent = useMemo(() => {
    if (!shouldRender) {
      return null
    }

    const isOnline = window.navigator.onLine
    if (error) {
      return (
        <VStack align="center" height="100%" justify="center">
          <div {...stylex.props(styles.container)}>
            <VStack gap={5} xstyle={styles.message}>
              <Heading hasCapsize level={3}>
                {t('panes.document-list-pane.error.title')}
              </Heading>
              <Text as="p" hasCapsize type="body">
                {isDev ? (
                  <Translate
                    t={t}
                    i18nKey="panes.document-list-pane.error.text.dev"
                    values={{error: error.message}}
                    components={{Code: 'code'}}
                  />
                ) : isOnline ? (
                  t('panes.document-list-pane.error.text')
                ) : (
                  t('panes.document-list-pane.error.text.offline')
                )}
              </Text>
              <ErrorActions
                error={error}
                eventId={null}
                onRetry={isOnline && canRetry ? onRetry : undefined}
                isRetrying={isRetrying}
              />
              {canRetry ? (
                <Text as="p" color="secondary" hasCapsize type="supporting">
                  {isRetrying
                    ? t('panes.document-list-pane.error.retrying', {count: retryCount})
                    : autoRetry
                      ? t('panes.document-list-pane.error.will-retry-automatically', {
                          count: retryCount,
                        })
                      : t('panes.document-list-pane.error.max-retries-attempted', {
                          count: retryCount,
                        })}
                </Text>
              ) : null}
            </VStack>
          </div>
        </VStack>
      )
    }

    if (isConnected && !isLoading && items.length === 0) {
      return noDocumentsContent
    }

    if (loadingVariant === 'initial' && isLoading) {
      return (
        <Delay ms={300}>
          <LoadingView layout={layout} />
        </Delay>
      )
    }

    if (loadingVariant === 'spinner' && isLoading) {
      return null
    }

    // prevents bug when panes won't render if first rendered while collapsed
    const key = `${index}-${collapsed}`

    return (
      <div {...stylex.props(styles.rootBox, muted && styles.rootBoxMuted)}>
        <div {...stylex.props(styles.commandListBox)}>
          <CommandList
            key={key}
            activeItemDataAttr="data-hovered"
            ariaLabel={paneTitle}
            canReceiveFocus
            className={paneCommandList}
            inputElement={searchInputElement}
            itemHeight={51}
            items={items}
            onEndReached={handleEndReached}
            onlyShowSelectionWhenActive
            overscan={10}
            paddingBottom={1}
            paddingLeft={3}
            renderItem={renderItem}
            wrapAround={false}
          />
        </div>
      </div>
    )
  }, [
    autoRetry,
    canRetry,
    collapsed,
    error,
    handleEndReached,
    index,
    isConnected,
    isLoading,
    isRetrying,
    items,
    layout,
    loadingVariant,
    muted,
    noDocumentsContent,
    onRetry,
    paneTitle,
    renderItem,
    retryCount,
    searchInputElement,
    shouldRender,
    t,
  ])

  return (
    <PaneContent
      data-testid="document-list-pane"
      overflow={layoutCollapsed || loadingVariant === 'initial' ? 'hidden' : 'auto'}
    >
      {mainContent}
    </PaneContent>
  )
}
