import {type ObjectSchemaType, type ValidationMarker} from '@sanity/types'
import {useState} from 'react'
import {CommentsEnabledContext} from 'sanity/_singletons'

import {ChangeIndicatorsTracker} from '../../changeIndicators/tracker'
import {SuppressFormRowGutter} from '../../form/components/layout/FormRow'
import {DivergencesProvider} from '../../form/contexts/DivergencesProvider'
import {createPatchChannel} from '../../form/patch/PatchChannel'
import {useFormState} from '../../form/store/useFormState'
import {FormBuilder} from '../../form/studio/FormBuilder'
import {type FormDocumentValue} from '../../form/types/formDocumentValue'
import {
  useBindFormBuilderState,
  useFormBuilderState,
  useFormPatchHandler,
} from '../../form/useFormBuilderState'
import {EMPTY_ARRAY} from '../../util/empty'

interface InputFormProps {
  schemaType: ObjectSchemaType
  value: FormDocumentValue
  onChange: (value: FormDocumentValue) => void
  validation: ValidationMarker[]
  readOnly: boolean
}

/**
 * The Studio's own form for the input of a capability. The value lives only in memory.
 *
 * @internal
 */
export const InputForm = ({schemaType, value, onChange, validation, readOnly}: InputFormProps) => {
  const [patchChannel] = useState(createPatchChannel)
  const [initialFocusPath] = useState(() => {
    const firstField = schemaType.fields.find(({type}) => type.hidden !== true)
    return firstField ? [firstField.name] : EMPTY_ARRAY
  })
  const builderState = useFormBuilderState({initialFocusPath})
  const handleChange = useFormPatchHandler(value, onChange)
  const formState = useFormState({
    schemaType,
    documentValue: value,
    comparisonValue: value,
    focusPath: builderState.focusPath,
    openPath: builderState.openPath,
    collapsedPaths: builderState.collapsedPaths,
    collapsedFieldSets: builderState.collapsedFieldSets,
    fieldGroupState: builderState.fieldGroupState,
    presence: EMPTY_ARRAY,
    validation,
    readOnly,
    perspective: 'drafts',
    hasUpstreamVersion: false,
  })
  useBindFormBuilderState(builderState, formState, true)

  if (!formState) return null

  return (
    // The form opens inside the document pane, but its fields are not fields of that document.
    // The markers for divergences would also keep Escape from closing the dialog.
    <CommentsEnabledContext value={false}>
      <DivergencesProvider enabled={false}>
        <ChangeIndicatorsTracker>
          <SuppressFormRowGutter>
            <FormBuilder
              __internal_patchChannel={patchChannel}
              changed={false}
              changesOpen={false}
              collapsedFieldSets={builderState.collapsedFieldSets}
              collapsedPaths={builderState.collapsedPaths}
              focused={formState.focused}
              focusPath={formState.focusPath}
              groups={formState.groups}
              hasBaseVariant={false}
              hasUpstreamVersion={false}
              id="capability-input"
              members={formState.members}
              onChange={handleChange}
              onFieldGroupSelect={builderState.onFieldGroupSelect}
              onPathBlur={builderState.onPathBlur}
              onPathFocus={builderState.onPathFocus}
              onPathOpen={builderState.onPathOpen}
              onSetFieldSetCollapsed={builderState.onSetFieldSetCollapsed}
              onSetPathCollapsed={builderState.onSetPathCollapsed}
              openPath={builderState.openPath}
              presence={EMPTY_ARRAY}
              readOnly={readOnly}
              schemaType={schemaType}
              validation={validation}
              value={value}
            />
          </SuppressFormRowGutter>
        </ChangeIndicatorsTracker>
      </DivergencesProvider>
    </CommentsEnabledContext>
  )
}
