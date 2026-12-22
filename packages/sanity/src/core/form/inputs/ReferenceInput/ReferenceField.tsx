import {type ReferenceSchemaType} from '@sanity/types'
import {useRef} from 'react'

import {FormField} from '../../components/formField/FormField'
import {usePublishedId} from '../../contexts/DocumentIdProvider'
import {FieldActionNodes} from '../../field/actions/FieldActionNodes'
import {FieldActionsProvider} from '../../field/actions/FieldActionsProvider'
import {useDidUpdate} from '../../hooks/useDidUpdate'
import {useScrollIntoViewOnFocusWithin} from '../../hooks/useScrollIntoViewOnFocusWithin'
import {type ObjectFieldProps} from '../../types/fieldProps'

interface ReferenceFieldProps extends Omit<ObjectFieldProps, 'renderDefault'> {
  schemaType: ReferenceSchemaType
}

export function ReferenceField(props: ReferenceFieldProps) {
  const elementRef = useRef<HTMLDivElement | null>(null)
  const {schemaType, path, open, inputId, children, inputProps} = props

  const documentId = usePublishedId()

  // this is here to make sure the item is visible if it's being edited behind a modal
  useScrollIntoViewOnFocusWithin(elementRef, open)

  useDidUpdate(inputProps.focused, (hadFocus, hasFocus) => {
    if (!hadFocus && hasFocus && elementRef.current) {
      // Note: if editing an inline item, focus is handled by the item input itself and no ref is being set
      elementRef.current.focus()
    }
  })

  return (
    <FieldActionNodes
      actions={props.actions}
      documentId={documentId}
      documentType={schemaType.name}
      path={path}
      schemaType={schemaType}
    >
      {(fieldActionsNodes) => (
        <FieldActionsProvider
          actions={fieldActionsNodes}
          focused={Boolean(props.inputProps.focused)}
          path={path}
        >
          <FormField
            // oxlint-disable-next-line no-deprecated -- will fix in follow up PR
            __internal_comments={props.__internal_comments}
            // oxlint-disable-next-line no-deprecated -- will fix in follow up PR
            __internal_slot={props.__internal_slot}
            __unstable_headerActions={fieldActionsNodes}
            __unstable_presence={props.presence}
            description={props.description}
            inputId={inputId}
            level={props.level}
            title={props.title}
            validation={props.validation}
            deprecated={props.schemaType.deprecated}
            path={path}
            changedFromBaseVariant={props.changedFromBaseVariant}
          >
            {children}
          </FormField>
        </FieldActionsProvider>
      )}
    </FieldActionNodes>
  )
}
