import {Text} from '@astryxdesign/core/Text'
import {VStack} from '@astryxdesign/core/VStack'
import {type DragStartEvent} from '@dnd-kit/core'
import {useCallback, useMemo, useRef, useState} from 'react'

import {StudioCard} from '../../../../../astryx'
import {useTranslation} from '../../../../../i18n/hooks/useTranslation'
import {shallowEquals} from '../../../../../util/shallowEquals'
import {useItemComponent} from '../../../../form-components-hooks/useItemComponent'
import {type ArrayOfObjectsInputProps} from '../../../../types/inputProps'
import {type ObjectItem, type ObjectItemProps} from '../../../../types/itemProps'
import {UploadTargetCard} from '../../../files/common/uploadTarget/UploadTargetCard'
import {ArrayItemsToggle} from '../../common/ArrayItemsToggle'
import {ArrayValidationProvider} from '../../common/ArrayValidationContext'
import {mutedStyles} from '../../common/typography'
import {
  getFocusedMemberKey,
  useCollapsibleArrayItems,
  useFocusedMemberIndex,
} from '../../common/useCollapsibleArrayItems'
import {ArrayOfObjectsFunctions} from '../ArrayOfObjectsFunctions'
import {createProtoArrayValue} from '../createProtoArrayValue'
import {useMemoCompare} from './useMemoCompare'
import {useVisibilityDetection} from './useVisibilityDetection'
import {VirtualizedArrayList} from './VirtualizedArrayList'

const EMPTY: [] = []

export function ListArrayInput<Item extends ObjectItem>(props: ArrayOfObjectsInputProps<Item>) {
  const {
    arrayFunctions: ArrayFunctions = ArrayOfObjectsFunctions,
    elementProps,
    members,
    onChange,
    onItemMove,
    onSelectFile,
    onUpload,
    focusPath,
    readOnly,
    onItemAppend,
    onItemPrepend,
    renderAnnotation,
    renderBlock,
    renderField,
    renderInlineBlock,
    renderInput,
    renderPreview,
    schemaType,
    validation,
    value = EMPTY,
  } = props
  const {t} = useTranslation()

  // Resolves locally to avoid the deep nesting preview bug (#4780) caused by
  // props.renderItem accumulating callback wrapping through ancestor components.
  const ItemComponent = useItemComponent()
  const renderItem = useCallback(
    (itemProps: Omit<ObjectItemProps, 'renderDefault'>) => <ItemComponent {...itemProps} />,
    [ItemComponent],
  )
  const hasErrors = validation?.some((v) => v.level === 'error')
  const errorTone: 'critical' | undefined = hasErrors ? 'critical' : undefined

  // Stores the index of the item being dragged
  const [activeDragItemIndex, setActiveDragItemIndex] = useState<number | null>(null)

  const parentRef = useRef<HTMLDivElement>(null)
  // Remount the virtualizer when a hidden ancestor reveals the field, so it measures a laid-out list
  const {mountKey} = useVisibilityDetection(parentRef)

  const focusPathKey = useMemo(() => getFocusedMemberKey(focusPath), [focusPath])
  const focusedIndex = useFocusedMemberIndex(members, focusPath)

  const {collapsible, expanded, onToggle, visibleMembers} = useCollapsibleArrayItems({
    members,
    schemaType,
    layout: 'list',
    focusedIndex,
  })

  const memberKeys = useMemoCompare(
    useMemo(() => visibleMembers.map((member) => member.key), [visibleMembers]),
    shallowEquals,
  )

  const handleItemMoveStart = useCallback((event: DragStartEvent) => {
    const {active} = event
    setActiveDragItemIndex(active.data.current?.sortable?.index)
  }, [])

  const handleItemMoveEnd = useCallback(() => {
    setActiveDragItemIndex(null)
  }, [])

  const sortable = schemaType.options?.sortable !== false

  const listGridGap = 1
  const paddingY = 1
  const radius = 2

  return (
    <ArrayValidationProvider schemaType={schemaType} itemCount={members.length}>
      <VStack gap={2} ref={parentRef}>
        <UploadTargetCard
          {...elementProps}
          $radius={radius}
          isReadOnly={readOnly}
          onSelectFile={onSelectFile}
          onUpload={onUpload}
          tabIndex={0}
          types={schemaType.of}
        >
          <VStack data-ui="ArrayInput__content" gap={2}>
            {members.length === 0 ? (
              <StudioCard padding={3} border radius={2} tone={errorTone}>
                <Text
                  display="block"
                  type="supporting"
                  justify="center"
                  hasCapsize
                  xstyle={mutedStyles.text}
                >
                  {/* oxlint-disable-next-line no-deprecated -- will fix in follow up PR */}
                  {schemaType.placeholder || <>{t('inputs.array.no-items-label')}</>}
                </Text>
              </StudioCard>
            ) : (
              <VirtualizedArrayList
                key={mountKey}
                members={visibleMembers}
                tone={errorTone}
                memberKeys={memberKeys}
                activeDragItemIndex={activeDragItemIndex}
                focusPathKey={focusPathKey}
                onItemMove={onItemMove}
                onItemMoveStart={handleItemMoveStart}
                onItemMoveEnd={handleItemMoveEnd}
                sortable={sortable}
                readOnly={readOnly}
                onItemRemove={(key) => props.onItemRemove(key)}
                renderAnnotation={renderAnnotation}
                renderBlock={renderBlock}
                renderField={renderField}
                renderInlineBlock={renderInlineBlock}
                renderInput={renderInput}
                renderItem={renderItem}
                renderPreview={renderPreview}
                listGridGap={listGridGap}
                paddingY={paddingY}
                radius={radius}
              />
            )}
            {collapsible && (
              <ArrayItemsToggle
                expanded={expanded}
                onToggle={onToggle}
                totalCount={members.length}
              />
            )}
          </VStack>
        </UploadTargetCard>
        <ArrayFunctions
          onChange={onChange}
          onItemAppend={onItemAppend}
          onItemPrepend={onItemPrepend}
          onValueCreate={createProtoArrayValue}
          path={props.path}
          readOnly={readOnly}
          schemaType={schemaType}
          value={value}
        />
      </VStack>
    </ArrayValidationProvider>
  )
}
