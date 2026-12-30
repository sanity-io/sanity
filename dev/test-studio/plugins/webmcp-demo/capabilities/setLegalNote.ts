import {type CapabilityPatch, defineCapability, defineField, requiredField} from 'sanity'

import {ARTICLE_TYPE} from '../articleType'

/** Shared with `useStandardLegalNoteAction`, an ordinary document action. */
export const getLegalNotePatch = (note: string): CapabilityPatch => ({
  set: {legalNote: note.trim()},
})

/** Follows the form's rules, so it is refused with `READ_ONLY_FIELD` during a review. */
export const setLegalNote = defineCapability({
  name: 'set_legal_note',
  title: 'Set legal note',
  description: 'Replaces the legal note of an article. Not possible while a review is requested.',
  target: 'document',
  documentTypes: [ARTICLE_TYPE],
  effect: 'modifies',
  input: [requiredField(defineField({name: 'note', type: 'text'}))],
  run: ({input, document}) => document.edit([getLegalNotePatch(input.note)]),
  // People edit the field itself, or use the document action
  surfaces: {documentAction: false},
})
