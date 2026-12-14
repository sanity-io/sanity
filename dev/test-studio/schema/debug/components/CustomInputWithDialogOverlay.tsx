import {Button} from '@astryxdesign/core/Button'
import {Dialog, DialogHeader} from '@astryxdesign/core/Dialog'
import {type ObjectSchemaType, type Path} from '@sanity/types'
import {
  type FocusEvent,
  Fragment,
  // useCallback,
  useState,
  type RefAttributes,
} from 'react'
import {type DocumentPresence} from 'sanity'
import {
  FieldPresence,
  PresenceOverlay,
} from 'sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy'

export function CustomInputWithDialogOverlay(
  props: {
    // focusPath?: Path
    // level?: number
    // onBlur: () => void
    // onChange: (patches: any) => void
    onFocus: (pathOrEvent?: Path | FocusEvent) => void
    presence: DocumentPresence[]
    schemaType: ObjectSchemaType
    // value?: any
  } & RefAttributes<HTMLDivElement>,
) {
  const {
    ref,
    // focusPath,
    // level = 0,
    // onBlur,
    // onChange,
    onFocus,
    presence,
    schemaType,
    // value,
  } = props

  // const handleFieldChange = useCallback(
  //   (field: any, fieldPatchEvent: any) => {
  //     // Whenever the field input emits a patch event, we need to make sure to each of the included patches
  //     // are prefixed with its field name, e.g. going from:
  //     // {path: [], set: <nextvalue>} to {path: [<fieldName>], set: <nextValue>}
  //     // and ensure this input's value exists
  //     onChange(
  //       fieldPatchEvent.prefixAll(field.name).prepend(setIfMissing({_type: schemaType.name})),
  //     )
  //   },
  //   [onChange, schemaType.name],
  // )

  const [isOpen, setIsOpen] = useState(false)
  return (
    <>
      {isOpen && (
        <Dialog isOpen id="todo" onOpenChange={setIsOpen}>
          <DialogHeader title="Edit" onOpenChange={setIsOpen} />
          <PresenceOverlay>
            <div style={{padding: 10}}>
              {schemaType.fields.map((field) => (
                // Delegate to the generic FormBuilderInput. It will resolve and insert the actual input component
                // for the given field type
                <Fragment key={field.name}>TODO</Fragment>
                // <FormBuilderInput
                //   level={level + 1}
                //   key={field.name}
                //   type={field.type}
                //   value={value && value[field.name]}
                //   onChange={(patchEvent) => handleFieldChange(field, patchEvent)}
                //   path={[field.name]}
                //   focusPath={focusPath || []}
                //   onFocus={onFocus}
                //   onBlur={onBlur}
                //   presence={[]}
                //   validation={[]}
                // />
              ))}
            </div>
          </PresenceOverlay>
        </Dialog>
      )}
      <div ref={ref} tabIndex={-1} onFocus={onFocus}>
        <div>{schemaType.title}</div>
        <em>{schemaType.description}</em>
        <div>
          <Button onClick={() => setIsOpen(true)} label="Click to edit" />
          {!isOpen && <FieldPresence maxAvatars={3} presence={presence} />}
          {/* Show field presence here! */}
        </div>
      </div>
    </>
  )
}
