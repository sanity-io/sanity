import {Text} from '@astryxdesign/core/Text'
import {VStack} from '@astryxdesign/core/VStack'
import noop from 'lodash-es/noop.js'
import {useMemo} from 'react'

import {TestWrapper} from '../../../../../../../../test/browser/TestWrapper'
import {PortalProvider, StudioCard, usePortal} from '../../../../../../astryx'
import {NativeTextField} from '../../../../../../form/inputs/common/nativeControls'
import {DefaultEditDialog} from '../DialogModal'

function ObjectEditDialog() {
  const portal = usePortal()
  const portalElements = useMemo(() => ({default: portal.element}), [portal.element])

  return (
    <PortalProvider __unstable_elements={portalElements} element={portal.element}>
      <StudioCard padding={4} style={{minHeight: 420, maxWidth: 640}}>
        <DefaultEditDialog autoFocus={false} onClose={noop} title="Edit Image" width={1}>
          <VStack gap={4}>
            <VStack gap={2}>
              <Text as="div" color="inherit" hasCapsize type="label" weight="medium">
                Alternative text
              </Text>
              <NativeTextField defaultValue="A mountain lake at dawn" />
            </VStack>
            <VStack gap={2}>
              <Text as="div" color="inherit" hasCapsize type="label" weight="medium">
                Caption
              </Text>
              <NativeTextField defaultValue="" />
            </VStack>
          </VStack>
        </DefaultEditDialog>
      </StudioCard>
    </PortalProvider>
  )
}

/**
 * Chromatic sentinel for the Portable Text object-edit dialog after the ui5
 * Box migration. The dialog is the full-width sibling of the popover already
 * covered by Editor Chrome: header title + close, PresenceOverlay margins,
 * and a scrolling body of fixture fields. Shared with Storybook via a thin
 * CSF wrapper.
 */
export function DialogModalStory() {
  return (
    <TestWrapper schemaTypes={[]}>
      <ObjectEditDialog />
    </TestWrapper>
  )
}
