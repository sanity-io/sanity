import {primitives} from '@repo/eval-sanity-theme/stylex/tokens.stylex.ts'
import {type Path, type PortableTextBlock} from '@sanity/types'
import * as PathUtils from '@sanity/util/paths'
import {uuid} from '@sanity/uuid'
import * as stylex from '@stylexjs/stylex'
import {AnimatePresence, motion, type Variants} from 'motion/react'
import {type ComponentProps, use, useCallback, useMemo, useRef, useState} from 'react'

import {useBoundaryElement, useRootTheme, VStack} from '../../../../kit'
import {type FieldProps} from '../../../form/types/fieldProps'
import {getSchemaTypeTitle} from '../../../schema/helpers'
import {useCurrentUser} from '../../../store/user/hooks'
import {isTextSelectionComment, parseCommentFieldPath} from '../../helpers'
import {useComments} from '../../hooks/useComments'
import {useCommentsAuthoringPath} from '../../hooks/useCommentsAuthoringPath'
import {useCommentsEnabled} from '../../hooks/useCommentsEnabled'
import {useCommentsMode} from '../../hooks/useCommentsMode'
import {applyCommentsFieldAttr, useCommentsScroll} from '../../hooks/useCommentsScroll'
import {useCommentsSelectedPath} from '../../hooks/useCommentsSelectedPath'
import {useCommentsUpsell} from '../../hooks/useCommentsUpsell'
import {type CommentCreatePayload, type CommentMessage} from '../../types'
import {CommentsFieldButton} from './CommentsFieldButton'

// When the form is temporarily set to `readOnly` while reconnecting, the form
// will be re-rendered and any comment that is being authored will be lost.
// To avoid this, we cache the comment message in a map and restore it when the
// field is re-rendered.
const messageCache = new Map<string, CommentMessage>()

const EMPTY_ARRAY: [] = []

const HIGHLIGHT_BLOCK_VARIANTS: Variants = {
  initial: {
    opacity: 0,
  },
  animate: {
    opacity: 1,
  },
  exit: {
    opacity: 0,
  },
}

export default function CommentsField(props: FieldProps) {
  const enabled = useCommentsEnabled()

  if (!enabled) {
    return props.renderDefault(props)
  }

  return <CommentFieldInner {...props} />
}

const styles = stylex.create({
  highlight: {
    backgroundColor: `light-dark(${primitives['--sanity-palette-yellow-50']}, ${primitives['--sanity-palette-yellow-900']})`,
    borderRadius: primitives['--sanity-radius-3'],
    bottom: `calc(${primitives['--sanity-space-2']} * -1)`,
    height: `calc(100% + ${primitives['--sanity-space-2']} * 2)`,
    left: `calc(${primitives['--sanity-space-2']} * -1)`,
    pointerEvents: 'none',
    position: 'absolute',
    right: `calc(${primitives['--sanity-space-2']} * -1)`,
    top: `calc(${primitives['--sanity-space-2']} * -1)`,
    width: `calc(100% + ${primitives['--sanity-space-2']} * 2)`,
    zIndex: 1,
  },
  highlightMultiply: {mixBlendMode: 'multiply'},
  highlightScreen: {mixBlendMode: 'screen'},
  fieldStack: {
    // Hide when the field component renders nothing (e.g. a custom field component that returns
    // null) to avoid an empty wrapper taking up space in the form.
    display: {'default': 'flex', ':where([hidden])': 'none', ':empty': 'none'},
    position: 'relative',
  },
})

function HighlightDiv(props: ComponentProps<typeof motion.div>) {
  const {scheme} = useRootTheme()

  return (
    <motion.div
      {...props}
      {...stylex.props(
        styles.highlight,
        scheme === 'dark' ? styles.highlightScreen : styles.highlightMultiply,
      )}
    />
  )
}

function CommentFieldInner(props: FieldProps) {
  // Settled in place by the plugin's provider long before a form renders, so this reads
  // synchronously; a form that does get here first waits under the document pane's boundary
  const mode = use(useCommentsMode())

  const currentUser = useCurrentUser()
  const {element: boundaryElement} = useBoundaryElement()

  const rootRef = useRef<HTMLDivElement | null>(null)

  const {
    comments,
    isCommentsOpen,
    isCreatingDataset,
    mentionOptions,
    onCommentsOpen,
    operation,
    setStatus,
    status,
  } = useComments()
  // The upsell content is read where it renders (the dialog), never by the form's fields
  const {handleOpenDialog} = useCommentsUpsell()
  const {selectedPath, setSelectedPath} = useCommentsSelectedPath()
  const {authoringPath, setAuthoringPath} = useCommentsAuthoringPath()
  const {scrollToGroup} = useCommentsScroll({
    boundaryElement,
  })

  const fieldTitle = useMemo(() => getSchemaTypeTitle(props.schemaType), [props.schemaType])
  const stringPath = useMemo(() => PathUtils.toString(props.path), [props.path])

  // Use the cached value if it exists as the initial value
  const cachedValue = messageCache.get(stringPath) || null

  const [value, setValue] = useState<PortableTextBlock[] | null>(cachedValue)

  // If the path of the field matches the authoring path, the comment input should be open.
  const isOpen = useMemo(() => authoringPath === stringPath, [authoringPath, stringPath])

  // Determine if the current field is selected
  const isSelected = useMemo(() => {
    if (!isCommentsOpen) return false
    if (selectedPath?.origin === 'form' || selectedPath?.origin === 'url') return false
    return belongsToField(selectedPath?.fieldPath, props.path)
  }, [isCommentsOpen, selectedPath?.fieldPath, selectedPath?.origin, props.path])

  const isInlineCommentThread = useMemo(() => {
    return comments.data.open
      .filter((c) => c.threadId === selectedPath?.threadId)
      .some((x) => isTextSelectionComment(x.parentComment))
  }, [comments.data.open, selectedPath?.threadId])

  // Total number of comments for the current field, including comments on
  // blocks nested below it (container-nested and dialog-authored comments
  // store the block's data path as their `fieldPath`).
  const count = useMemo(() => {
    const commentsCount = comments.data.open
      .map((c) => (belongsToField(c.fieldPath, props.path) ? c.commentsCount : 0))
      .reduce((acc, val) => acc + val, 0)

    return commentsCount || 0
  }, [comments.data.open, props.path])

  const hasComments = Boolean(count > 0)

  const resetMessageValue = useCallback(() => {
    // Reset the value and remove the message from the cache
    setValue(null)
    messageCache.delete(stringPath)
  }, [stringPath])

  const handleClick = useCallback(() => {
    // When clicking a comment button when the field has comments, we want to:
    if (hasComments) {
      // 1. Change the status to 'open' if it's 'resolved'
      if (status === 'resolved') {
        setStatus('open')
      }

      // 2. Ensure that the authoring path is reset when clicking
      //    the comment button when the field has comments.
      setAuthoringPath(null)

      // 3. Open the comments inspector
      onCommentsOpen?.()

      // 4. Find the latest comment thread for the current field
      const latestThread = comments.data.open.find((c) => belongsToField(c.fieldPath, props.path))

      // 5. Set the latest thread ID as the selected thread ID
      //    and scroll to the it. The selected path carries the thread's own
      //    `fieldPath`: the inspector marks a thread selected by comparing
      //    against the stored path, which for nested threads is deeper than
      //    this field's path.
      if (latestThread) {
        setSelectedPath({
          threadId: latestThread.threadId,
          origin: 'form',
          fieldPath: latestThread.fieldPath,
        })

        scrollToGroup(latestThread.threadId)
      }

      return
    }

    if (mode === null) {
      // The feature check failed: the inspector explains that comments are unavailable
      onCommentsOpen?.()
      return
    }

    if (mode === 'upsell') {
      // The dialog reads the upsell content itself and reports a failed request
      handleOpenDialog('field_action')
      return
    }

    // If the field is open (i.e. the authoring path is set to the current field)
    // we close the field by resetting the authoring path. If the field is not open,
    // we set the authoring path to the current field so that the comment form is opened.
    setAuthoringPath(isOpen ? null : stringPath)
  }, [
    comments.data.open,
    handleOpenDialog,
    hasComments,
    isOpen,
    mode,
    onCommentsOpen,
    props.path,
    scrollToGroup,
    setAuthoringPath,
    setSelectedPath,
    setStatus,
    status,
    stringPath,
  ])

  const handleCommentAdd = useCallback(
    (nextValue: PortableTextBlock[]) => {
      if (nextValue) {
        // Since this is a new comment, we generate a new thread ID
        const newThreadId = uuid()

        // Construct the comment payload
        const nextComment: CommentCreatePayload = {
          type: 'field',
          fieldPath: PathUtils.toString(props.path),
          message: nextValue,
          parentCommentId: undefined,
          status: 'open',
          threadId: newThreadId,
          // New comments have no reactions
          reactions: EMPTY_ARRAY,
        }

        // Execute the create mutation
        void operation.create(nextComment)

        // If a comment is added to a field when viewing resolved comments, we switch
        // to open comments and scroll to the comment that was just added
        // Open the inspector when a new comment is added
        onCommentsOpen?.()

        if (status === 'resolved') {
          // Set the status to 'open' so that the comment is visible
          setStatus('open')
        }

        resetMessageValue()

        // Scroll to the thread
        setSelectedPath({
          threadId: newThreadId,
          origin: 'form',
          fieldPath: PathUtils.toString(props.path),
        })

        scrollToGroup(newThreadId)
      }
    },
    [
      onCommentsOpen,
      operation,
      props.path,
      resetMessageValue,
      scrollToGroup,
      setSelectedPath,
      setStatus,
      status,
    ],
  )

  const handleClose = useCallback(() => setAuthoringPath(null), [setAuthoringPath])

  const handleOnChange = useCallback(
    (nextValue: CommentMessage) => {
      setValue(nextValue)
      messageCache.set(stringPath, nextValue)
    },
    [stringPath],
  )

  const internalComments: FieldProps['__internal_comments'] = useMemo(
    () => ({
      button: currentUser && (
        <CommentsFieldButton
          count={Number(count)}
          currentUser={currentUser}
          fieldTitle={fieldTitle}
          isCreatingDataset={isCreatingDataset}
          mentionOptions={mentionOptions}
          onChange={handleOnChange}
          onClick={handleClick}
          onClose={handleClose}
          onCommentAdd={handleCommentAdd}
          onDiscard={resetMessageValue}
          open={isOpen}
          value={value}
        />
      ),
      hasComments,
      isAddingComment: isOpen,
    }),
    [
      currentUser,
      count,
      fieldTitle,
      isCreatingDataset,
      mentionOptions,
      handleOnChange,
      handleClick,
      handleClose,
      handleCommentAdd,
      resetMessageValue,
      isOpen,
      value,
      hasComments,
    ],
  )

  return (
    <VStack
      {...applyCommentsFieldAttr(PathUtils.toString(props.path))}
      ref={rootRef}
      xstyle={styles.fieldStack}
    >
      {props.renderDefault({
        ...props,
        // oxlint-disable-next-line no-deprecated -- will fix in follow up PR
        __internal_comments: internalComments,
      })}

      <AnimatePresence>
        {isSelected && !isInlineCommentThread && (
          <HighlightDiv
            animate="animate"
            exit="exit"
            initial="initial"
            variants={HIGHLIGHT_BLOCK_VARIANTS}
          />
        )}
      </AnimatePresence>
    </VStack>
  )
}

/**
 * Whether a comment's stored `fieldPath` sits at or below the field's path.
 */
function belongsToField(fieldPath: string | null | undefined, path: Path): boolean {
  const commentFieldPath = parseCommentFieldPath(fieldPath)
  return commentFieldPath ? PathUtils.startsWith(path, commentFieldPath) : false
}
