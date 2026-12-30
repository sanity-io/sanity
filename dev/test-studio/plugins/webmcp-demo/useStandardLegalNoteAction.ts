import {type DocumentActionComponent} from 'sanity'
import {useDocumentOperation} from 'sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy'

import {isInReview} from './articleType'
import {getLegalNotePatch} from './capabilities/setLegalNote'

const STANDARD_NOTE = 'The information in this article is not legal advice.'

/** An ordinary document action that shares its patch with the `set_legal_note` capability. */
export const useStandardLegalNoteAction: DocumentActionComponent = ({
  id,
  type,
  release,
  version,
  draft,
  published,
}) => {
  const {patch} = useDocumentOperation(id, type, release)
  const current = release ? version : (draft ?? published)

  return {
    label: 'Use standard legal note',
    disabled: Boolean(patch.disabled) || isInReview(current),
    title: isInReview(current) ? 'The legal note is locked during a review' : undefined,
    onHandle: () => patch.execute([getLegalNotePatch(STANDARD_NOTE)]),
  }
}
