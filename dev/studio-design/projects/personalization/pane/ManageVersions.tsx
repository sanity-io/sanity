// DS-C14 A (the old studio's C14 A): Manage versions in the pane header, first after the presence
// avatars, drawn in the header's lead slot. It toggles the same inspector as core's button.
// The baseline (#15998) draws core's button in the bottom bar, where the seam's
// `hideInventoryButton` does not reach yet, so this option hides that button with a style rule
// on its test id while it is on.

import {DocumentsIcon} from '@sanity/icons/Documents'
import {Button} from '@sanity/ui'
import {useDocumentPane} from 'sanity/_dangerously_use_private_internals_that_do_not_follow_semver/structure'

/** Core's document group inspector, which holds the version inventory. */
const INVENTORY = 'sanity/structure/document-group'

export function HeaderManageVersions() {
  const {closeInspector, inspector, openInspector} = useDocumentPane()
  const open = inspector?.name === INVENTORY
  return (
    <>
      <style>{'[data-testid="action-document-group-inventory"]{display:none !important}'}</style>
      <Button
        data-testid="ds-c14-manage-versions"
        aria-pressed={open}
        fontSize={1}
        icon={DocumentsIcon}
        mode="ghost"
        onClick={() => (open ? closeInspector(INVENTORY) : openInspector(INVENTORY))}
        padding={2}
        selected={open}
        text="Manage versions"
      />
    </>
  )
}
