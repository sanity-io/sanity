import {Text} from '@astryxdesign/core/Text'
import {VStack} from '@astryxdesign/core/VStack'
import {useCallback, useMemo} from 'react'

import {StudioCard} from '../../../../../astryx'
import {useTranslation} from '../../../../../i18n/hooks/useTranslation'
import {useItemComponent} from '../../../../form-components-hooks/useItemComponent'
import {ArrayOfObjectsItem} from '../../../../members/array/items/ArrayOfObjectsItem'
import {type ArrayOfObjectsInputProps} from '../../../../types/inputProps'
import {type ObjectItem, type ObjectItemProps} from '../../../../types/itemProps'
import {UploadTargetCard} from '../../../files/common/uploadTarget/UploadTargetCard'
import {ArrayItemsToggle} from '../../common/ArrayItemsToggle'
import {ArrayValidationProvider} from '../../common/ArrayValidationContext'
import {Item, List} from '../../common/list'
import {mutedStyles} from '../../common/typography'
import {
  useCollapsibleArrayItems,
  useFocusedMemberIndex,
} from '../../common/useCollapsibleArrayItems'
import {ArrayOfObjectsFunctions} from '../ArrayOfObjectsFunctions'
import {createProtoArrayValue} from '../createProtoArrayValue'
import {ErrorItem} from './ErrorItem'
import {GridItem} from './GridItem'

const EMPTY: [] = []

export function GridArrayInput<Item extends ObjectItem>(props: ArrayOfObjectsInputProps<Item>) {
  const {
    arrayFunctions: ArrayFunctions = ArrayOfObjectsFunctions,
    elementProps,
    focusPath,
    members,
    onChange,
    onItemPrepend,
    onItemAppend,
    onItemMove,
    onSelectFile,
    onUpload,
    readOnly,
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

  // Resolves locally so the grid card is not the renderItem nested inputs inherit.
  // Passing it down accumulates callback wrapping through ancestor components (#4780, #15484).
  const ItemComponent = useItemComponent()
  const renderInputItem = useCallback(
    (itemProps: Omit<ObjectItemProps, 'renderDefault'>) => <ItemComponent {...itemProps} />,
    [ItemComponent],
  )

  const hasErrors = validation?.some((v) => v.level === 'error')
  const errorTone: 'critical' | undefined = hasErrors ? 'critical' : undefined

  const sortable = schemaType.options?.sortable !== false

  const renderItem = useCallback((itemProps: Omit<ObjectItemProps, 'renderDefault'>) => {
    // todo: consider using a different item component for references
    return <GridItem {...itemProps} />
  }, [])

  const focusedIndex = useFocusedMemberIndex(members, focusPath)

  const {collapsible, expanded, onToggle, visibleMembers} = useCollapsibleArrayItems({
    members,
    schemaType,
    layout: 'grid',
    focusedIndex,
  })

  const memberKeys = useMemo(() => visibleMembers.map((member) => member.key), [visibleMembers])

  return (
    <ArrayValidationProvider schemaType={schemaType} itemCount={members.length}>
      <VStack gap={2}>
        <UploadTargetCard
          {...elementProps}
          isReadOnly={readOnly}
          onSelectFile={onSelectFile}
          onUpload={onUpload}
          tabIndex={0}
          types={schemaType.of}
        >
          <VStack data-ui="ArrayInput__content" gap={2}>
            {members?.length === 0 && (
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
            )}
            {members?.length > 0 && (
              <StudioCard border radius={1} tone={errorTone}>
                <List
                  gridTemplateColumns={[
                    'repeat(2, minmax(0, 1fr))',
                    'repeat(3, minmax(0, 1fr))',
                    'repeat(4, minmax(0, 1fr))',
                  ]}
                  gap={3}
                  padding={1}
                  margin={1}
                  items={memberKeys}
                  onItemMove={onItemMove}
                  sortable={sortable}
                >
                  {visibleMembers.map((member) => (
                    <Item key={member.key} sortable={sortable} id={member.key}>
                      {member.kind === 'item' && (
                        <ArrayOfObjectsItem
                          member={member}
                          renderAnnotation={renderAnnotation}
                          renderBlock={renderBlock}
                          renderInlineBlock={renderInlineBlock}
                          renderItem={renderItem}
                          renderInputItem={renderInputItem}
                          renderField={renderField}
                          renderInput={renderInput}
                          renderPreview={renderPreview}
                        />
                      )}
                      {member.kind === 'error' && (
                        <ErrorItem sortable={sortable} member={member} readOnly={readOnly} />
                      )}
                    </Item>
                  ))}
                </List>
              </StudioCard>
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
