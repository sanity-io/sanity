import {useVirtualizer} from '@tanstack/react-virtual'
import {type KeyboardEvent, type ReactNode, useEffect, useRef, useState} from 'react'
import {useDataset} from 'sanity'
import {
  Box,
  Flex,
  Text,
} from 'sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy'
import {useTranslation} from 'sanity/i18n'

import {visionLocaleNamespace} from '../../../../i18n'
import {
  DOCUMENT_LIST_SHAPE,
  type DocumentListDocument,
  type DocumentListProblem,
  type ParsedDocumentList,
} from '../../../util/documentListResult'
import * as styles from './DocumentList.module.css'
import {DocumentListRow} from './DocumentListRow'

/** Close to the default preview row, and the list measures the real height */
const ROW_HEIGHT = 51

/** What a row's keyboard focus lands on first: its link, or its first button without one */
const ROW_FOCUS_TARGET = 'a,button'

export interface DocumentListViewProps {
  className?: string
  /** The dataset the result came from; rows link only when it is the workspace's dataset */
  datasetName: string
  id: string
  parsed: ParsedDocumentList
  /** Rows show the live preview from their schema type's preview config, for rows without their own */
  resolvePreviews?: boolean
  /**
   * Offered over the rows, or under the expected shape when the result is not a document list:
   * the AI action that changes the query for the list to show it
   */
  action?: ReactNode
}

/**
 * Lists the documents already in the result. There is no second query: the rows are the objects
 * the result returned.
 */
export function DocumentListView({
  className,
  datasetName,
  id,
  parsed,
  resolvePreviews = false,
  action,
}: DocumentListViewProps) {
  const linkDocuments = useDataset() === datasetName
  return (
    <Flex
      className={className ? `${styles.root} ${className}` : styles.root}
      flexDirection="column"
      id={id}
    >
      {action && parsed.ok && parsed.documents.length > 0 && (
        <Box className={styles.action}>{action}</Box>
      )}
      <Box className={styles.body}>
        {parsed.ok ? (
          parsed.documents.length === 0 ? (
            <Empty />
          ) : (
            <DocumentList
              documents={parsed.documents}
              id={id}
              linkDocuments={linkDocuments}
              resolvePreviews={resolvePreviews}
            />
          )
        ) : (
          <Guidance action={action} problem={parsed.problem} />
        )}
      </Box>
    </Flex>
  )
}

function Empty() {
  const {t} = useTranslation(visionLocaleNamespace)
  return (
    <Notice>
      <Text as="span" muted size={1}>
        {t('vision.result.documents.empty')}
      </Text>
    </Notice>
  )
}

/**
 * A list, not a listbox: a row holds links and buttons, which an `option` may not. Each row's
 * controls are in the tab order only while it is the active row, the one that has or last had
 * focus, so Tab crosses the whole list in a few steps. The arrow keys move between rows, and
 * Home and End go to the first and last.
 */
function DocumentList({
  documents,
  id,
  linkDocuments,
  resolvePreviews,
}: {
  documents: DocumentListDocument[]
  id: string
  linkDocuments: boolean
  resolvePreviews: boolean
}) {
  const {t} = useTranslation(visionLocaleNamespace)
  const [scroller, setScroller] = useState<HTMLDivElement | null>(null)
  const [activeIndex, setActiveIndex] = useState(0)
  // The row a key moved to that the virtualizer has not rendered yet
  const pendingFocus = useRef<number | null>(null)
  // oxlint-disable-next-line react/incompatible-library -- its functions stay in this component
  const virtualizer = useVirtualizer({
    count: documents.length,
    estimateSize: () => ROW_HEIGHT,
    getItemKey: (index) => `${id}:${documents[index]?._id ?? index}:${index}`,
    getScrollElement: () => scroller,
    overscan: 8,
  })
  const virtualRows = virtualizer.getVirtualItems()

  // The active row can scroll out of the rendered window, and the list must stay reachable
  const lastIndex = documents.length - 1
  const clampedActiveIndex = Math.min(activeIndex, lastIndex)
  const firstRendered = virtualRows[0]?.index ?? 0
  const lastRendered = virtualRows[virtualRows.length - 1]?.index ?? 0
  const tabbableIndex =
    clampedActiveIndex >= firstRendered && clampedActiveIndex <= lastRendered
      ? clampedActiveIndex
      : firstRendered

  const focusRow = (index: number) => {
    const target = scroller
      ?.querySelector(`[data-index="${index}"]`)
      ?.querySelector<HTMLElement>(ROW_FOCUS_TARGET)
    if (target) {
      pendingFocus.current = null
      target.focus()
      return
    }
    pendingFocus.current = index
    virtualizer.scrollToIndex(index)
  }

  useEffect(() => {
    pendingFocus.current = null
  }, [documents])

  useEffect(() => {
    const index = pendingFocus.current
    if (index === null) return
    const target = scroller
      ?.querySelector(`[data-index="${index}"]`)
      ?.querySelector<HTMLElement>(ROW_FOCUS_TARGET)
    if (!target) return
    pendingFocus.current = null
    target.focus()
  })

  const rowIndexOf = (event: {target: EventTarget}) => {
    const row = event.target instanceof Element ? event.target.closest('li[data-index]') : null
    return row instanceof HTMLElement ? Number(row.dataset.index) : undefined
  }

  const handleKeyDown = (event: KeyboardEvent<HTMLUListElement>) => {
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return
    const current = rowIndexOf(event)
    if (current === undefined) return
    const next =
      event.key === 'ArrowDown'
        ? Math.min(current + 1, lastIndex)
        : event.key === 'ArrowUp'
          ? Math.max(current - 1, 0)
          : event.key === 'Home'
            ? 0
            : event.key === 'End'
              ? lastIndex
              : undefined
    if (next === undefined) return
    event.preventDefault()
    if (next !== current) focusRow(next)
  }

  return (
    <div className={styles.scroller} ref={setScroller}>
      {/* oxlint-disable-next-line jsx-a11y/no-noninteractive-element-interactions -- delegates the keys of the links and buttons inside its rows */}
      <ul
        aria-label={t('vision.result.view.documents')}
        className={styles.list}
        onFocus={(event) => {
          const index = rowIndexOf(event)
          if (index === undefined) return
          pendingFocus.current = null
          setActiveIndex(index)
        }}
        onKeyDown={handleKeyDown}
        // An explicit role keeps the list semantics that `list-style: none` removes in Safari
        // oxlint-disable-next-line jsx-a11y/no-redundant-roles -- see above
        role="list"
        style={{height: virtualizer.getTotalSize()}}
      >
        {virtualRows.map((virtualRow) => {
          const document = documents[virtualRow.index]
          return (
            <li
              aria-posinset={virtualRow.index + 1}
              aria-setsize={documents.length}
              className={styles.item}
              data-index={virtualRow.index}
              key={virtualRow.key}
              ref={virtualizer.measureElement}
              style={{transform: `translateY(${virtualRow.start}px)`}}
            >
              <DocumentListRow
                document={document}
                linkDocuments={linkDocuments}
                resolvePreview={resolvePreviews}
                tabIndex={virtualRow.index === tabbableIndex ? undefined : -1}
              />
            </li>
          )
        })}
      </ul>
    </div>
  )
}

function Notice({children}: {children: ReactNode}) {
  return <Box padding={3}>{children}</Box>
}

function Guidance({action, problem}: {action: ReactNode; problem: DocumentListProblem}) {
  const {t} = useTranslation(visionLocaleNamespace)
  const reason =
    problem.kind === 'not-array'
      ? t('vision.result.documents.invalid.not-array')
      : problem.kind === 'missing-id'
        ? t('vision.result.documents.invalid.missing-id', {
            count: problem.count,
            total: problem.total,
          })
        : unreachable(problem)

  return (
    <Notice>
      <Flex flexDirection="column" gap={3}>
        <Text as="span" size={1}>
          {reason}
        </Text>
        <Text as="span" size={1}>
          <code className={styles.shape}>{DOCUMENT_LIST_SHAPE}</code>
        </Text>
        {action}
      </Flex>
    </Notice>
  )
}

function unreachable(value: never): never {
  throw new Error(`Unhandled document list problem: ${JSON.stringify(value)}`)
}
