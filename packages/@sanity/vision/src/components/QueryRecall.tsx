import {AddIcon} from '@sanity/icons/Add'
import {LockIcon} from '@sanity/icons/Lock'
import {SearchIcon} from '@sanity/icons/Search'
import {TrashIcon} from '@sanity/icons/Trash'
import {UnpublishIcon} from '@sanity/icons/Unpublish'
import {UsersIcon} from '@sanity/icons/Users'
import {Badge, Button, Card, Dialog, Tab, TabList, TextInput} from '@sanity/ui'
import {Menu, MenuButton, MenuItem} from '@sanity/ui/menu'
import {useToast} from '@sanity/ui/toast'
import {Tooltip} from '@sanity/ui/tooltip'
import {dequal as isEqual} from 'dequal/lite'
import {type ComponentProps, type ReactElement, useCallback, useState} from 'react'
import {UserAvatar, useDateTimeFormat, useTranslation} from 'sanity'
import {ContextMenuButton} from 'sanity/_dangerously_use_private_internals_that_do_not_follow_semver'
import {Code, Text, Flex, Box, VStack, type VStackProps} from 'ui5'

import {type QueryConfig, useSavedQueries} from '../hooks/useSavedQueries'
import {visionLocaleNamespace} from '../i18n'
import {useVisionTelemetry} from '../telemetry/useVisionTelemetry'
import * as styles from './QueryRecall.module.css'
import {type ParsedUrlState} from './VisionGui'
import {StyledLabel} from './VisionGui.styled'

type SavedQueryOwnerFilter = 'all' | 'personal' | 'shared'

function FixedHeader(props: VStackProps) {
  return <VStack {...props} className={styles.fixedHeader} />
}

function ScrollContainer(props: ComponentProps<typeof Flex>) {
  return (
    <Flex
      {...props}
      flexDirection="column"
      flexBasis="0%"
      flexGrow={1}
      overflow="hidden"
      className={styles.scrollContainer}
    />
  )
}

function QueryList(props: ComponentProps<typeof Box>) {
  return <Box {...props} flexBasis="0%" flexGrow={1} overflow="auto" className={styles.queryList} />
}

export function QueryRecall({
  url,
  getStateFromUrl,
  setStateFromParsedUrl,
  currentQuery,
  currentParams,
  generateUrl,
  compactMode = false,
}: {
  url?: string
  getStateFromUrl: (data: string) => ParsedUrlState | null
  setStateFromParsedUrl: (parsedUrlObj: ParsedUrlState) => void
  currentQuery: string
  currentParams: Record<string, unknown>
  generateUrl: (query: string, params: Record<string, unknown>) => string
  compactMode?: boolean
}): ReactElement {
  const toast = useToast()
  const telemetry = useVisionTelemetry()
  const {saveQuery, updateQuery, queries, deleteQuery, shareQuery, unshareQuery, saving, deleting} =
    useSavedQueries()
  const {t} = useTranslation(visionLocaleNamespace)
  const formatDate = useDateTimeFormat({
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  })
  const [editingKey, setEditingKey] = useState<string | null>(null)
  const [editingTitle, setEditingTitle] = useState('')
  const [optimisticTitles, setOptimisticTitles] = useState<Record<string, string>>({})
  const [searchQuery, setSearchQuery] = useState('')
  const [queryFilter, setQueryFilter] = useState<SavedQueryOwnerFilter>('all')
  const [selectedUrl, setSelectedUrl] = useState<string | undefined>(url)
  const [pendingUnshareKeys, setPendingUnshareKeys] = useState<string[]>([])
  const [shareDialogQuery, setShareDialogQuery] = useState<QueryConfig | null>(null)
  const [searchLogged, setSearchLogged] = useState(false)

  const handleOwnerFilterChange = useCallback(
    (filter: SavedQueryOwnerFilter) => {
      if (filter === queryFilter) return
      setQueryFilter(filter)
      telemetry.savedQueriesFiltered(filter)
    },
    [queryFilter, telemetry],
  )

  const handleSearchChange = useCallback(
    (value: string) => {
      setSearchQuery(value)
      // Once per search session: the first non-empty value after being empty, not per keystroke
      if (value.trim()) {
        if (!searchLogged) {
          telemetry.savedQueriesFiltered('search')
          setSearchLogged(true)
        }
      } else {
        setSearchLogged(false)
      }
    },
    [searchLogged, telemetry],
  )

  const handleSave = useCallback(async () => {
    // Generate the correct URL first
    const newUrl = generateUrl(currentQuery, currentParams)

    // Check for duplicates by comparing query content and params
    const isDuplicate = queries?.some((q) => {
      if (q.shared) return false
      const savedQueryObj = getStateFromUrl(q.url)
      return (
        savedQueryObj &&
        savedQueryObj.query === currentQuery &&
        isEqual(savedQueryObj.params, currentParams)
      )
    })

    if (isDuplicate) {
      const duplicateQuery = queries?.find((q) => {
        if (q.shared) return false
        const savedQueryObj = getStateFromUrl(q.url)
        return (
          savedQueryObj &&
          savedQueryObj.query === currentQuery &&
          isEqual(savedQueryObj.params, currentParams)
        )
      })
      toast.push({
        closable: true,
        status: 'warning',
        title: t('save-query.already-saved'),
        description: `${duplicateQuery?.title} - ${formatDate.format(new Date(duplicateQuery?.savedAt || ''))}`,
      })
      return
    }

    if (!newUrl) return

    try {
      await saveQuery({
        shared: false,
        url: newUrl,
        savedAt: new Date().toISOString(),
        title: t('label.untitled-query'),
      })
      setSelectedUrl(newUrl)
      telemetry.savedQueryUsed('save', false)
      toast.push({
        closable: true,
        status: 'success',
        title: t('save-query.success'),
      })
    } catch (err) {
      toast.push({
        closable: true,
        status: 'error',
        title: t('save-query.error'),
        description: err instanceof Error ? err.message : String(err),
      })
    }
  }, [
    queries,
    toast,
    t,
    currentQuery,
    currentParams,
    getStateFromUrl,
    generateUrl,
    formatDate,
    saveQuery,
    telemetry,
  ])

  const handleShareQuery = useCallback((query: QueryConfig) => {
    setShareDialogQuery(query)
  }, [])

  const handleConfirmShareQuery = useCallback(async () => {
    if (!shareDialogQuery) return

    try {
      // One move: when removing the personal copy fails, the shared one is taken back and the
      // move rejects, rather than the query staying in both lists behind a success toast
      await shareQuery(shareDialogQuery._key)
      // The query acted on was personal (`shared: false`) before the share
      telemetry.savedQueryUsed('share', false)
      toast.push({
        closable: true,
        status: 'success',
        title: t('save-query.shared-success'),
      })
    } catch (err) {
      toast.push({
        closable: true,
        status: 'error',
        title: t('save-query.error'),
        description: err instanceof Error ? err.message : String(err),
      })
    }
    setShareDialogQuery(null)
  }, [shareDialogQuery, shareQuery, t, telemetry, toast])

  const handleUnshareQuery = useCallback(
    async (query: QueryConfig) => {
      setPendingUnshareKeys((prev) => [...prev, query._key])
      const clearPending = () =>
        setPendingUnshareKeys((prev) => prev.filter((key) => key !== query._key))
      const nextQueryObj = getStateFromUrl(query.url)
      const duplicatePersonalQuery = queries?.find((existingQuery) => {
        if (existingQuery._key === query._key) return false
        if (existingQuery.shared) return false
        const existingQueryObj = getStateFromUrl(existingQuery.url)
        return (
          nextQueryObj &&
          existingQueryObj &&
          existingQueryObj.query === nextQueryObj.query &&
          isEqual(existingQueryObj.params, nextQueryObj.params)
        )
      })
      if (duplicatePersonalQuery) {
        toast.push({
          closable: true,
          status: 'warning',
          title: t('save-query.already-saved'),
          description: `${duplicatePersonalQuery.title} - ${formatDate.format(
            new Date(duplicatePersonalQuery.savedAt || ''),
          )}`,
        })
        clearPending()
        return
      }

      try {
        // One move, like sharing: a personal copy that cannot replace the shared one is taken back
        await unshareQuery(query._key)
        telemetry.savedQueryUsed('unshare', true)
        toast.push({
          closable: true,
          status: 'success',
          title: t('save-query.unshared-success'),
        })
      } catch (err) {
        toast.push({
          closable: true,
          status: 'error',
          title: t('save-query.error'),
          description: err instanceof Error ? err.message : String(err),
        })
      }
      clearPending()
    },
    [formatDate, getStateFromUrl, queries, t, telemetry, toast, unshareQuery],
  )

  const handleTitleSave = useCallback(
    async (query: QueryConfig, newTitle: string) => {
      setEditingKey(null)
      if (newTitle === (query.title || '')) {
        return
      }
      setOptimisticTitles((prev) => ({...prev, [query._key]: newTitle}))

      try {
        await updateQuery({
          ...query,
          title: newTitle,
        })
        telemetry.savedQueryUsed('rename', Boolean(query.shared))
        // Clear optimistic title on success
        setOptimisticTitles((prev) => {
          const next = {...prev}
          delete next[query._key]
          return next
        })
      } catch (err) {
        // Clear optimistic title on error
        setOptimisticTitles((prev) => {
          const next = {...prev}
          delete next[query._key]
          return next
        })
        toast.push({
          closable: true,
          status: 'error',
          title: t('save-query.error'),
          description: err.message,
        })
      }
    },
    [updateQuery, telemetry, toast, t],
  )

  const handleUpdate = useCallback(
    async (query: QueryConfig) => {
      const newUrl = generateUrl(currentQuery, currentParams)

      // Check for duplicates by comparing query content and params
      const isDuplicate = queries?.some((q) => {
        // Skip the current query when checking for duplicates
        if (q._key === query._key) return false
        const savedQueryObj = getStateFromUrl(q.url)
        return (
          savedQueryObj &&
          savedQueryObj.query === currentQuery &&
          isEqual(savedQueryObj.params, currentParams)
        )
      })

      if (isDuplicate) {
        const duplicateQuery = queries?.find((q) => {
          if (q._key === query._key) return false
          const savedQueryObj = getStateFromUrl(q.url)
          return (
            savedQueryObj &&
            savedQueryObj.query === currentQuery &&
            isEqual(savedQueryObj.params, currentParams)
          )
        })
        toast.push({
          closable: true,
          status: 'warning',
          title: t('save-query.already-saved'),
          description: `${duplicateQuery?.title} - ${formatDate.format(
            new Date(duplicateQuery?.savedAt || ''),
          )}`,
        })
        return
      }

      try {
        await updateQuery({
          ...query,
          url: newUrl,
          savedAt: new Date().toISOString(),
        })
        setSelectedUrl(newUrl)
        telemetry.savedQueryUsed('update', Boolean(query.shared))
        toast.push({
          closable: true,
          status: 'success',
          title: t('save-query.success'),
        })
      } catch (err) {
        toast.push({
          closable: true,
          status: 'error',
          title: t('save-query.error'),
          description: err.message,
        })
      }
    },
    [
      currentQuery,
      currentParams,
      formatDate,
      generateUrl,
      updateQuery,
      telemetry,
      toast,
      t,
      queries,
      getStateFromUrl,
    ],
  )

  const visibleQueries = queries?.filter((q) => !pendingUnshareKeys.includes(q._key))

  const filteredQueries = visibleQueries?.filter((q) => {
    const matchesSearch = (q.title ?? '').toLowerCase().includes(searchQuery.toLowerCase())
    const matchesFilter =
      queryFilter === 'all' ||
      (queryFilter === 'personal' && !q.shared) ||
      (queryFilter === 'shared' && q.shared)
    return matchesSearch && matchesFilter
  })

  return (
    <ScrollContainer>
      <FixedHeader gap={3}>
        <Flex
          padding={3}
          paddingTop={2}
          paddingBottom={0}
          justifyContent="space-between"
          alignItems="center"
        >
          <StyledLabel muted>{t('label.saved-queries')}</StyledLabel>
          <Button
            aria-label={t('action.save-query')}
            icon={AddIcon}
            disabled={saving}
            onClick={() => void handleSave()}
            mode="bleed"
          />
        </Flex>
        <Box padding={3} paddingTop={0}>
          <TextInput
            placeholder={t('label.search-queries')}
            icon={SearchIcon}
            value={searchQuery}
            onChange={(event) => handleSearchChange(event.currentTarget.value)}
          />
        </Box>
        <Box paddingX={3} paddingBottom={2}>
          <TabList gap={1}>
            <Tab
              id="query-filter-all"
              aria-controls="vision-query-recall-list"
              label={t('label.all')}
              selected={queryFilter === 'all'}
              onClick={() => handleOwnerFilterChange('all')}
            />
            <Tab
              id="query-filter-personal"
              aria-controls="vision-query-recall-list"
              label={t('label.personal')}
              selected={queryFilter === 'personal'}
              onClick={() => handleOwnerFilterChange('personal')}
            />
            <Tab
              id="query-filter-shared"
              aria-controls="vision-query-recall-list"
              label={t('label.shared')}
              selected={queryFilter === 'shared'}
              onClick={() => handleOwnerFilterChange('shared')}
            />
          </TabList>
        </Box>
      </FixedHeader>
      <QueryList id="vision-query-recall-list">
        <Flex paddingY={3} flexDirection="column">
          {filteredQueries?.map((q, index) => {
            const queryObj = getStateFromUrl(q.url)
            const fullQueryPreview = queryObj?.query || ''
            const shortQueryPreview = fullQueryPreview.split('{')[0]
            const isSelected = selectedUrl === q.url
            const canMutateQuery = !q.shared || q.isOwnedByCurrentUser

            // Compare against current live state
            const areQueriesEqual =
              queryObj && currentQuery === queryObj.query && isEqual(currentParams, queryObj.params)

            const isEdited = isSelected && !areQueriesEqual && canMutateQuery
            return (
              <Card
                key={q._key}
                paddingX={compactMode ? 3 : 4}
                paddingY={compactMode ? 3 : 4}
                tone="default"
                onClick={(event) => {
                  const target = event.target as HTMLElement | null
                  if (target?.closest('[data-query-actions="true"]')) {
                    return
                  }
                  setSelectedUrl(q.url) // Update the selected query immediately
                  const parsedUrl = getStateFromUrl(q.url)
                  if (parsedUrl) {
                    setStateFromParsedUrl(parsedUrl)
                    telemetry.savedQueryUsed('load', Boolean(q.shared))
                  }
                }}
                style={{
                  borderTop: index === 0 ? '1px solid var(--card-border-color)' : undefined,
                  position: 'relative',
                  borderBottom: '1px solid var(--card-border-color)',
                  borderLeft: isSelected
                    ? '2px solid var(--card-muted-fg-color)'
                    : '2px solid transparent',
                  cursor: 'pointer',
                }}
              >
                <VStack gap={compactMode ? 2 : 3}>
                  <Flex
                    justifyContent="space-between"
                    alignItems={'center'}
                    style={{minHeight: '25px'}}
                  >
                    <Flex alignItems="center" gap={2} paddingRight={1} style={{flex: 1}}>
                      {editingKey === q._key ? (
                        <TextInput
                          value={editingTitle}
                          onChange={(event) => setEditingTitle(event.currentTarget.value)}
                          onKeyDown={(event) => {
                            if (event.key === 'Enter') {
                              void handleTitleSave(q, editingTitle)
                            } else if (event.key === 'Escape') {
                              setEditingKey(null)
                            }
                          }}
                          onBlur={() => handleTitleSave(q, editingTitle)}
                          autoFocus
                          style={{maxWidth: '170px', height: '24px'}}
                        />
                      ) : (
                        <Text
                          weight="bold"
                          size={compactMode ? 2 : 3}
                          truncate={1}
                          style={{
                            maxWidth: compactMode ? '180px' : '220px',
                            cursor: canMutateQuery ? 'pointer' : 'default',
                            padding: '2px 0',
                          }}
                          title={
                            optimisticTitles[q._key] ||
                            q.title ||
                            q._key.slice(q._key.length - 5, q._key.length)
                          }
                          onClick={
                            canMutateQuery
                              ? () => {
                                  setEditingKey(q._key)
                                  setEditingTitle(q.title || q._key.slice(0, 5))
                                }
                              : undefined
                          }
                          as="div"
                          trim={true}
                        >
                          {optimisticTitles[q._key] ||
                            q.title ||
                            q._key.slice(q._key.length - 5, q._key.length)}
                        </Text>
                      )}
                      {isEdited && (
                        <Box
                          style={{
                            width: '6px',
                            height: '6px',
                            borderRadius: '50%',
                            backgroundColor: 'var(--card-focus-ring-color)',
                          }}
                        />
                      )}
                    </Flex>
                    <Flex alignItems="center" gap={2}>
                      <Box
                        data-query-actions="true"
                        style={{
                          width: '25px',
                          height: '25px',
                          display: 'flex',
                          alignItems: 'center',
                        }}
                      >
                        {(!q.shared || canMutateQuery) && (
                          <MenuButton
                            button={<ContextMenuButton />}
                            id={`${q._key}-menu`}
                            menu={
                              <Menu>
                                {!q.shared && (
                                  <MenuItem
                                    icon={UsersIcon}
                                    padding={3}
                                    text={t('label.share')}
                                    onClick={(event) => {
                                      event.stopPropagation()
                                      handleShareQuery(q)
                                    }}
                                  />
                                )}
                                {q.shared && canMutateQuery && (
                                  <MenuItem
                                    icon={UnpublishIcon}
                                    padding={3}
                                    text={t('action.unshare')}
                                    onClick={(event) => {
                                      event.stopPropagation()
                                      void handleUnshareQuery(q)
                                    }}
                                  />
                                )}
                                {canMutateQuery && (
                                  <MenuItem
                                    tone="critical"
                                    padding={3}
                                    icon={TrashIcon}
                                    text={t('action.delete')}
                                    onClick={(event) => {
                                      event.stopPropagation()
                                      // deleteQuery swallows failures into deleteQueryError; count the action
                                      telemetry.savedQueryUsed('delete', Boolean(q.shared))
                                      void deleteQuery(q._key)
                                    }}
                                  />
                                )}
                              </Menu>
                            }
                            popover={{
                              animate: true,
                              portal: true,
                              placement: 'bottom-end',
                              tone: 'default',
                            }}
                          />
                        )}
                      </Box>
                    </Flex>
                  </Flex>

                  {fullQueryPreview ? (
                    <Tooltip
                      animate
                      content={
                        <Box
                          padding={2}
                          style={{maxWidth: '420px', maxHeight: '220px', overflow: 'auto'}}
                        >
                          <Code size={1} trim>
                            {fullQueryPreview}
                          </Code>
                        </Box>
                      }
                      placement="top"
                      portal
                    >
                      <Code size={1} trim>
                        {shortQueryPreview}
                      </Code>
                    </Tooltip>
                  ) : (
                    <Code trim />
                  )}

                  {compactMode ? (
                    <VStack gap={1} style={{paddingTop: 0, minHeight: '30px'}}>
                      <Flex alignItems="center" gap={2} style={{minHeight: '18px'}}>
                        <Box
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            width: '17px',
                            height: '17px',
                          }}
                        >
                          {q.shared ? (
                            <UserAvatar size={0} user={q.authorId || ''} withTooltip />
                          ) : (
                            <Box
                              style={{
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                lineHeight: 0,
                                color: 'var(--card-muted-fg-color)',
                              }}
                            >
                              <LockIcon />
                            </Box>
                          )}
                        </Box>
                        <Badge
                          tone={q.shared ? 'primary' : 'default'}
                          style={{
                            whiteSpace: 'nowrap',
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                          }}
                        >
                          {q.shared ? t('label.shared') : t('label.personal')}
                        </Badge>
                      </Flex>
                      <Text size={1} muted as="div" trim={true}>
                        {formatDate.format(new Date(q.savedAt || ''))}
                      </Text>
                    </VStack>
                  ) : (
                    <Flex
                      alignItems="center"
                      gap={2}
                      style={{paddingTop: '2px', minHeight: '20px'}}
                    >
                      <Box
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          width: '17px',
                          height: '17px',
                        }}
                      >
                        {q.shared ? (
                          <UserAvatar size={0} user={q.authorId || ''} withTooltip />
                        ) : (
                          <Box
                            style={{
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              lineHeight: 0,
                              color: 'var(--card-muted-fg-color)',
                            }}
                          >
                            <LockIcon />
                          </Box>
                        )}
                      </Box>
                      <Badge
                        tone={q.shared ? 'primary' : 'default'}
                        style={{
                          whiteSpace: 'nowrap',
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                        }}
                      >
                        {q.shared ? t('label.shared') : t('label.personal')}
                      </Badge>
                      <Text size={1} muted as="div" trim={true}>
                        •
                      </Text>
                      <Text size={1} muted as="div" trim={true}>
                        {formatDate.format(new Date(q.savedAt || ''))}
                      </Text>
                    </Flex>
                  )}

                  {isEdited && (
                    <Button
                      mode="ghost"
                      tone="default"
                      padding={2}
                      style={{
                        height: '24px',
                        position: 'absolute',
                        right: '16px',
                        bottom: '16px',
                        fontSize: '12px',
                      }}
                      text={t('action.update')}
                      onClick={(e) => {
                        e.stopPropagation()
                        void handleUpdate(q)
                      }}
                    />
                  )}
                </VStack>
              </Card>
            )
          })}
        </Flex>
      </QueryList>
      {shareDialogQuery && (
        <Dialog
          animate
          id="vision-query-recall-share-dialog"
          width={1}
          header={t('label.share')}
          onClose={() => setShareDialogQuery(null)}
          footer={
            <Flex justifyContent="flex-end" gap={3} padding={3} alignItems="center">
              <Button
                mode="bleed"
                padding={2}
                text={t('action.query-cancel')}
                onClick={() => setShareDialogQuery(null)}
              />
              <Button
                padding={2}
                tone="primary"
                text={t('action.save-shared-query')}
                onClick={() => void handleConfirmShareQuery()}
              />
            </Flex>
          }
        >
          <Box padding={4}>
            <Text size={2} as="div" trim={true}>
              {t('save-query.share-warning')}
            </Text>
          </Box>
        </Dialog>
      )}
    </ScrollContainer>
  )
}
