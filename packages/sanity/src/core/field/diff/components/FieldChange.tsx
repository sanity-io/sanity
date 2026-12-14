import {VStack} from '@astryxdesign/core/VStack'
import {useTelemetry} from '@sanity/telemetry/react'
import {type ObjectSchemaType, type Path} from '@sanity/types'
import {Fragment, type HTMLAttributes, startTransition, useCallback, useMemo, useState} from 'react'
import {DiffContext} from 'sanity/_singletons'

import {useDocumentOperation} from '../../../hooks/useDocumentOperation'
import {
  getPairTarget,
  getTargetScopeId,
  useTargetDocumentState,
} from '../../../hooks/useTargetDocumentState'
import {useTranslation} from '../../../i18n/hooks/useTranslation'
import {useDocumentPairPermissions} from '../../../store/grants/documentPairPermissions'
import {type FieldChangeNode} from '../../types'
import {DocumentChangesReverted} from '../__telemetry__/diff.telemetry'
import {undoChange} from '../changes/undoChange'
import {useDocumentChange} from '../hooks/useDocumentChange'
import {ChangeBreadcrumb} from './ChangeBreadcrumb'
import {DiffErrorBoundary} from './DiffErrorBoundary'
import {DiffInspectWrapper} from './DiffInspectWrapper'
import {FallbackDiff} from './FallbackDiff'
import {changeRailStyles} from './GroupChange.styled'
import {RevertChangesButton} from './RevertChangesButton'
import {RevertChangesConfirmDialog} from './RevertChangesConfirmDialog'
import {ValueError} from './ValueError'

const ParentWrapper = ({
  children,
  path,
  hasRevertHover,
  wrap,
}: {
  children: React.ReactNode
  path: Path
  hasRevertHover: boolean
  wrap: boolean
}) => {
  const {FieldWrapper = Fragment} = useDocumentChange()

  if (wrap) {
    let lastArrayIndex = 0
    for (let i = 0; i < path.length; i++) {
      if (typeof path[i] !== 'string') {
        lastArrayIndex = i
      }
    }

    return (
      <FieldWrapper path={path.slice(0, lastArrayIndex + 1)} hasRevertHover={hasRevertHover}>
        {children}
      </FieldWrapper>
    )
  }
  return children
}

/** @internal */
export function FieldChange(
  props: {
    change: FieldChangeNode
    readOnly?: boolean
    hidden?: boolean
    addParentWrapper?: boolean
  } & HTMLAttributes<HTMLDivElement>,
) {
  const {change, hidden, readOnly, addParentWrapper, ...restProps} = props
  const DiffComponent = change.diffComponent || FallbackDiff
  const {
    documentId,
    schemaType,
    rootDiff,
    isComparingCurrent,
    FieldWrapper = Fragment,
  } = useDocumentChange()
  const targetDocumentState = useTargetDocumentState(documentId)
  // The scope of the document targeted by the selected perspective (undefined when the target is
  // still resolving or the draft/published pair applies). While resolving, reverting is disabled
  // below instead of silently operating on the base pair.
  const isTargetReady = targetDocumentState.status === 'ready'
  const scopeId = getTargetScopeId(targetDocumentState)
  const ops = useDocumentOperation(documentId, schemaType.name, getPairTarget(targetDocumentState))
  const [confirmRevertOpen, setConfirmRevertOpen] = useState(false)
  const [revertHovered, setRevertHovered] = useState(false)
  const [buttonElement, _setButtonElement] = useState<HTMLButtonElement | null>(null)
  const setButtonElement = (element: HTMLButtonElement | null) => {
    /**
     * The startTransition wrapper here is to avoid an issue when on React 18 where this error can happen:
     * \>Maximum update depth exceeded. This can happen when a component repeatedly calls setState inside componentWillUpdate or componentDidUpdate. React limits the number of nested updates to prevent infinite loops.
     * This doesn't happen on React 19 due to automatic batching of all state updates, the startTransition wrapper here gives a type of batching for 18 users in a way that still works with 19.
     */
    startTransition(() => _setButtonElement(element))
  }
  const {t} = useTranslation()
  const telemetry = useTelemetry()

  const [permissions, isPermissionsLoading] = useDocumentPairPermissions({
    id: documentId,
    type: schemaType.name,
    version: scopeId,
    permission: 'update',
    listener: 'document',
  })

  const handleRevertChanges = useCallback(() => {
    telemetry.log(DocumentChangesReverted, {scope: 'field', changeCount: 1})
    undoChange(change, rootDiff, ops)
    setConfirmRevertOpen(false)
  }, [change, rootDiff, ops, telemetry])

  const handleRevertChangesConfirm = useCallback(() => {
    setConfirmRevertOpen(true)
  }, [])

  const closeRevertChangesConfirmDialog = useCallback(() => {
    setConfirmRevertOpen(false)
  }, [])

  const handleRevertButtonMouseEnter = useCallback(() => {
    setRevertHovered(true)
  }, [])

  const handleRevertButtonMouseLeave = useCallback(() => {
    setRevertHovered(false)
  }, [])

  const isArray =
    change.parentSchema?.jsonType === 'array' &&
    // And it's not a PortableText array
    !change.parentSchema.of.some((ofType) => ofType.type?.name === 'block')

  /* this condition is required in order to avoid situations where an array change has happened
   * but not necessarily an array item change. E.g. when adding one new item to an array, the changes pane
   * would be able to identify that a new item was added but not what array it belonged to (because the change path
   * is only related to the item itself, not the array)
   */
  const fieldPath = isArray ? change.path.slice(0, -1) : change.path

  const value = useMemo(() => ({path: change.path}), [change.path])

  if (hidden) {
    return null
  }

  return (
    <>
      <VStack gap={1} {...restProps}>
        {change.showHeader && <ChangeBreadcrumb change={change} titlePath={change.titlePath} />}
        <ParentWrapper
          path={fieldPath}
          hasRevertHover={revertHovered}
          wrap={Boolean(addParentWrapper)}
        >
          <FieldWrapper path={fieldPath} hasRevertHover={revertHovered}>
            <DiffInspectWrapper
              change={change}
              xstyle={[
                changeRailStyles.field,
                change.error && changeRailStyles.activeOnHover,
                revertHovered && changeRailStyles.active,
              ]}
              data-revert-field-hover={revertHovered ? '' : undefined}
              data-error={change.error ? '' : undefined}
              data-revert-all-hover
              data-ui="field-diff-inspect-wrapper"
            >
              {change.error ? (
                <ValueError error={change.error} />
              ) : (
                <DiffErrorBoundary t={t}>
                  <DiffContext.Provider value={value}>
                    <DiffComponent
                      diff={change.diff}
                      schemaType={change.schemaType as ObjectSchemaType}
                    />
                  </DiffContext.Provider>
                </DiffErrorBoundary>
              )}

              {isComparingCurrent && !isPermissionsLoading && permissions?.granted && (
                <RevertChangesButton
                  changeCount={1}
                  onClick={handleRevertChangesConfirm}
                  onMouseEnter={handleRevertButtonMouseEnter}
                  onMouseLeave={handleRevertButtonMouseLeave}
                  selected={confirmRevertOpen}
                  disabled={readOnly || !isTargetReady}
                  ref={setButtonElement}
                  data-testid={`single-change-revert-button-${change?.key}`}
                />
              )}
            </DiffInspectWrapper>
          </FieldWrapper>
        </ParentWrapper>
      </VStack>

      <RevertChangesConfirmDialog
        open={confirmRevertOpen}
        onConfirm={handleRevertChanges}
        onCancel={closeRevertChangesConfirmDialog}
        changeCount={1}
        referenceElement={buttonElement}
      />
    </>
  )
}
