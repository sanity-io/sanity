import {Text} from '@astryxdesign/core/Text'
import {VStack} from '@astryxdesign/core/VStack'
import {useTelemetry} from '@sanity/telemetry/react'
import {type ConditionalProperty, type SanityDocument} from '@sanity/types'
import {
  Fragment,
  type HTMLAttributes,
  startTransition,
  useCallback,
  use,
  useEffect,
  useMemo,
  useState,
} from 'react'
import {DiffContext} from 'sanity/_singletons'

import {useDocumentOperation} from '../../../hooks/useDocumentOperation'
import {
  getPairTarget,
  getTargetScopeId,
  useTargetDocumentState,
} from '../../../hooks/useTargetDocumentState'
import {useDocumentPairPermissions} from '../../../store/grants/documentPairPermissions'
import {useConditionalProperty} from '../../conditional-property/useConditionalProperty'
import {pathsAreEqual} from '../../paths/helpers'
import {type ChangeNode, type GroupChangeNode} from '../../types'
import {isPTSchemaType} from '../../types/portableText/diff/helpers'
import {DocumentChangesReverted} from '../__telemetry__/diff.telemetry'
import {flattenChangeNode} from '../changes/helpers'
import {undoChange} from '../changes/undoChange'
import {isFieldChange} from '../helpers'
import {useDocumentChange} from '../hooks/useDocumentChange'
import {ChangeBreadcrumb} from './ChangeBreadcrumb'
import {FieldChange} from './FieldChange'
import {changeListStyles, changeRailStyles} from './GroupChange.styled'
import {RevertChangesButton} from './RevertChangesButton'
import {RevertChangesConfirmDialog} from './RevertChangesConfirmDialog'

// `ChangeResolver` and `GroupChange` are mutually recursive (groups render their nested changes
// through the resolver), so they live in the same module to avoid circular imports.

/** @internal */
export interface ChangeResolverProps {
  change: ChangeNode
  readOnly?: ConditionalProperty
  hidden?: ConditionalProperty
  addParentWrapper?: boolean
}

/** @internal */
export function ChangeResolver(props: ChangeResolverProps) {
  const {change, hidden, readOnly} = props
  const {value = Fragment} = useDocumentChange()

  const isHidden = useConditionalProperty({
    // @todo: is parent missing here?
    document: value as SanityDocument,
    checkProperty: hidden || change.schemaType?.hidden,
    checkPropertyKey: 'hidden',
    value: change.type === 'field' ? change.diff.toValue : undefined,
    path: change.path,
  })

  const isReadOnly = useConditionalProperty({
    // @todo: is parent missing here?
    document: value as SanityDocument,
    checkProperty: readOnly || change.schemaType?.readOnly,
    checkPropertyKey: 'readOnly',
    value: change.type === 'field' ? change.diff.toValue : undefined,
    path: change.path,
  })

  if (isHidden) return null

  if (change.type === 'field') {
    return (
      <FieldChange
        change={change}
        readOnly={isReadOnly}
        addParentWrapper={props.addParentWrapper}
      />
    )
  }

  if (change.type === 'group') {
    return (
      <GroupChange
        change={change}
        data-testid={`group-change-${change.fieldsetName}`}
        readOnly={isReadOnly}
      />
    )
  }

  return (
    <Text as="div" hasCapsize>
      Unknown change type: <code>{(change as any).type || 'undefined'}</code>
    </Text>
  )
}

/** @internal */
export function GroupChange(
  props: {
    change: GroupChangeNode
    readOnly?: boolean
    hidden?: boolean
  } & HTMLAttributes<HTMLDivElement>,
): React.JSX.Element | null {
  const {change: group, readOnly, hidden, ...restProps} = props
  const {titlePath, changes, path: groupPath} = group
  const {path: diffPath} = use(DiffContext)
  const telemetry = useTelemetry()
  const {
    documentId,
    schemaType,
    FieldWrapper = Fragment,
    rootDiff,
    isComparingCurrent,
  } = useDocumentChange()

  const isPortableText = changes.every(
    (change) => isFieldChange(change) && isPTSchemaType(change.schemaType),
  )

  const isNestedInDiff = pathsAreEqual(diffPath, groupPath)
  const [revertButtonElement, _setRevertButtonElement] = useState<HTMLButtonElement | null>(null)
  const setRevertButtonElement = (element: HTMLButtonElement | null) => {
    /**
     * The startTransition wrapper here is to avoid an issue when on React 18 where this error can happen:
     * \>Maximum update depth exceeded. This can happen when a component repeatedly calls setState inside componentWillUpdate or componentDidUpdate. React limits the number of nested updates to prevent infinite loops.
     * This doesn't happen on React 19 due to automatic batching of all state updates, the startTransition wrapper here gives a type of batching for 18 users in a way that still works with 19.
     */
    startTransition(() => _setRevertButtonElement(element))
  }
  const isRevertButtonHovered = useHover<HTMLButtonElement>(revertButtonElement)

  const targetDocumentState = useTargetDocumentState(documentId)
  // The scope of the document targeted by the selected perspective (undefined when the target is
  // still resolving or the draft/published pair applies). While resolving, reverting is disabled
  // below instead of silently operating on the base pair.
  const isTargetReady = targetDocumentState.status === 'ready'
  const scopeId = getTargetScopeId(targetDocumentState)
  const docOperations = useDocumentOperation(
    documentId,
    schemaType.name,
    getPairTarget(targetDocumentState),
  )
  const [confirmRevertOpen, setConfirmRevertOpen] = useState(false)

  const [permissions, isPermissionsLoading] = useDocumentPairPermissions({
    id: documentId,
    type: schemaType.name,
    version: scopeId,
    permission: 'update',
    listener: 'document',
  })

  const handleRevertChanges = useCallback(() => {
    telemetry.log(DocumentChangesReverted, {
      scope: 'group',
      changeCount: flattenChangeNode(group).length,
    })
    undoChange(group, rootDiff, docOperations)
    setConfirmRevertOpen(false)
  }, [group, rootDiff, docOperations, telemetry])

  const handleRevertChangesConfirm = useCallback(() => {
    setConfirmRevertOpen(true)
  }, [])

  const closeRevertChangesConfirmDialog = useCallback(() => {
    setConfirmRevertOpen(false)
  }, [])

  const content = useMemo(
    () =>
      hidden ? null : (
        <>
          <VStack
            gap={1}
            xstyle={[changeRailStyles.group, isRevertButtonHovered && changeRailStyles.active]}
            data-ui="group-change-content"
            data-revert-group-hover={isRevertButtonHovered ? '' : undefined}
            data-portable-text={isPortableText ? '' : undefined}
          >
            <VStack gap={8} xstyle={changeListStyles.grid} data-ui="group-change-list">
              {changes.map((change) => (
                <ChangeResolver
                  key={change.key}
                  change={change}
                  readOnly={readOnly}
                  hidden={hidden}
                  // If the path of the nested change is more than two levels deep, we want to add a wrapper
                  // with the parent path, for the change indicator to be shown.
                  addParentWrapper={change.path.length - group.path.length > 1}
                />
              ))}
            </VStack>
            {isComparingCurrent && !isPermissionsLoading && permissions?.granted && (
              <div>
                <RevertChangesButton
                  changeCount={changes.length}
                  onClick={handleRevertChangesConfirm}
                  ref={setRevertButtonElement}
                  selected={confirmRevertOpen}
                  disabled={readOnly || !isTargetReady}
                  data-testid={`group-change-revert-button-${group.key}`}
                />
              </div>
            )}
          </VStack>

          <RevertChangesConfirmDialog
            open={confirmRevertOpen}
            onConfirm={handleRevertChanges}
            onCancel={closeRevertChangesConfirmDialog}
            changeCount={changes.length}
            referenceElement={revertButtonElement}
          />
        </>
      ),
    // oxlint-disable-next-line react/memo-dependencies -- pre-existing violation, to be fixed in a follow-up
    [
      changes,
      confirmRevertOpen,
      group.path.length,
      handleRevertChangesConfirm,
      hidden,
      isComparingCurrent,
      isPermissionsLoading,
      isPortableText,
      isRevertButtonHovered,
      isTargetReady,
      permissions?.granted,
      readOnly,
      handleRevertChanges,
      closeRevertChangesConfirmDialog,
      revertButtonElement,
      group.key,
    ],
  )

  const isPortableTextGroupArray =
    group.schemaType?.jsonType === 'array' &&
    group.schemaType.of.some((ofType) => ofType.name === 'block')

  return hidden ? null : (
    <VStack gap={1} {...restProps}>
      <ChangeBreadcrumb titlePath={titlePath} />
      {isNestedInDiff || isPortableTextGroupArray ? (
        content
      ) : (
        <FieldWrapper hasRevertHover={isRevertButtonHovered} path={groupPath}>
          {content}
        </FieldWrapper>
      )}
    </VStack>
  )
}

function useHover<T extends HTMLElement>(node: T | null): boolean {
  const [value, setValue] = useState(false)

  useEffect(() => {
    if (!node) {
      return undefined
    }

    const handleMouseOver = () => startTransition(() => setValue(true))
    const handleMouseOut = () => startTransition(() => setValue(false))

    node.addEventListener('mouseover', handleMouseOver)
    node.addEventListener('mouseout', handleMouseOut)

    return () => {
      node.removeEventListener('mouseover', handleMouseOver)
      node.removeEventListener('mouseout', handleMouseOut)
    }
  }, [node])

  return value
}
