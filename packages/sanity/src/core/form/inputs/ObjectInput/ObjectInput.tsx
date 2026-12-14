import {components, primitives} from '@repo/eval-sanity-theme/astryx/tokens.stylex.ts'
import {isKeySegment} from '@sanity/types'
import * as stylex from '@stylexjs/stylex'
import last from 'lodash-es/last.js'
import {type FocusEvent, Fragment, memo, useCallback, useMemo, useRef} from 'react'

import {StudioCard} from '../../../astryx'
import {EMPTY_ARRAY} from '../../../util/empty'
import {ColumnsGrid} from '../../components/layout/ColumnsGrid'
import {FormRow} from '../../components/layout/FormRow'
import {ObjectInputMembers} from '../../members/object/ObjectInputMembers'
import {useRenderMembers} from '../../members/object/useRenderMembers'
import {type ObjectInputProps} from '../../types/inputProps'
import {FieldGroupTabs} from './fieldGroups/FieldGroupTabs'
import {UnknownFields} from './UnknownFields'

const styles = stylex.create({
  // Disable focus ring for the object block. We instead highlight the left border on the fieldset
  // for level > 0 to signal that you have focused on the object
  rootStack: {
    display: 'flex',
    flexDirection: 'column',
    gap: components['--sanity-field-gap'],
    outline: 'none',
  },
  // The negative margins here removes the extra space between the tabs and the fields when inside
  // of a grid
  fieldGroupTabs: {
    marginBottom: 0,
    paddingBottom: primitives['--sanity-space-4'],
  },
  fieldGroupTabsNested: {
    marginBottom: `calc(${primitives['--sanity-space-5']} * -1)`,
  },
})

/**
 * @hidden
 * @beta */
export const ObjectInput = memo(function ObjectInput(props: ObjectInputProps) {
  const {
    groups,
    id,
    members,
    onChange,
    onFieldGroupSelect,
    renderAnnotation,
    renderBlock,
    renderField,
    renderInlineBlock,
    renderInput,
    renderItem,
    renderPreview,
    schemaType,
    path,
    level,
    value,
    onPathFocus,
  } = props

  const renderedMembers = useRenderMembers(schemaType, members)

  const wrapperRef = useRef<HTMLDivElement>(null)
  const {columns} = schemaType.options || {}

  // Object inputs should only be focusable if they are not the root object input
  // This includes if they are in the root of a array block
  const isFocusable = useMemo(() => {
    return id !== 'root' && !(path.length > 0 && isKeySegment(last(path)!))
  }, [id, path])

  const renderedUnknownFields = useMemo(() => {
    if (!schemaType.fields) {
      return null
    }

    const knownFieldNames = schemaType.fields.map((field) => field.name)
    const unknownFields = Object.keys(value || {}).filter(
      (key) => !key.startsWith('_') && !knownFieldNames.includes(key),
    )

    if (unknownFields.length === 0) {
      return null
    }

    return (
      <FormRow>
        <UnknownFields
          fieldNames={unknownFields}
          value={value}
          onChange={onChange}
          renderPreview={renderPreview}
        />
      </FormRow>
    )
  }, [onChange, renderPreview, schemaType.fields, value])

  const selectedGroup = useMemo(() => groups.find(({selected}) => selected), [groups])

  const handleFocus = useCallback(
    (event: FocusEvent) => {
      if (!isFocusable) {
        return
      }

      // Since the focus event will bubble up to the wrapper, we need to check if the object input is the actual target
      if (event.target === wrapperRef.current) {
        onPathFocus(EMPTY_ARRAY)
      }
    },
    [isFocusable, onPathFocus],
  )

  const renderObjectMembers = useCallback(
    () => (
      <ObjectInputMembers
        members={renderedMembers}
        renderAnnotation={renderAnnotation}
        renderBlock={renderBlock}
        renderField={renderField}
        renderInlineBlock={renderInlineBlock}
        renderInput={renderInput}
        renderItem={renderItem}
        renderPreview={renderPreview}
      />
    ),
    [
      renderedMembers,
      renderAnnotation,
      renderBlock,
      renderField,
      renderInlineBlock,
      renderInput,
      renderItem,
      renderPreview,
    ],
  )

  if (members.length === 0) {
    return null
  }

  return (
    <div
      {...stylex.props(styles.rootStack)}
      tabIndex={isFocusable ? 0 : undefined}
      onFocus={handleFocus}
      ref={wrapperRef}
    >
      {groups.length > 0 ? (
        <StudioCard
          data-testid="field-groups"
          xstyle={[styles.fieldGroupTabs, level !== 0 && styles.fieldGroupTabsNested]}
        >
          <FieldGroupTabs
            path={path}
            groups={groups}
            inputId={id}
            onClick={onFieldGroupSelect}
            // autofocus is taken care of either by focusPath or focusFirstDescendant in the parent component
            shouldAutoFocus={false}
          />
        </StudioCard>
      ) : null}

      <Fragment
        // A key is used here to create a unique element for each selected group. This ensures
        // virtualized descendants are recalculated when the selected group changes.
        key={selectedGroup?.name}
      >
        {columns ? (
          <ColumnsGrid columns={columns} align="end" gap={4} marginTop={1}>
            {renderObjectMembers()}
          </ColumnsGrid>
        ) : (
          renderObjectMembers()
        )}
      </Fragment>
      {renderedUnknownFields}
    </div>
  )
})
