import {Icon} from '@astryxdesign/core/Icon'
import {Text} from '@astryxdesign/core/Text'
import {TextInput} from '@astryxdesign/core/TextInput'
import {VStack} from '@astryxdesign/core/VStack'
import {primitives} from '@repo/eval-sanity-theme/astryx/tokens.stylex.ts'
import {ImageIcon} from '@sanity/icons/Image'
import {TrashIcon} from '@sanity/icons/Trash'
import {type FormNodeValidation} from '@sanity/types'
import * as stylex from '@stylexjs/stylex'
import {type ReactNode, useState} from 'react'

import {TestWrapper} from '../../../../../../test/browser/TestWrapper'
import {Menu} from '../../../../../ui-components/menu/Menu'
import {MenuButton} from '../../../../../ui-components/menuButton/MenuButton'
import {MenuItem} from '../../../../../ui-components/menuItem/MenuItem'
import {StudioCard} from '../../../../astryx'
import {ContextMenuButton} from '../../../../components/contextMenuButton/ContextMenuButton'
import {FieldPresenceInner} from '../../../../presence/FieldPresence'
import {FormFieldValidationStatus} from '../../../components/formField/FormFieldValidationStatus'
import {Item, List} from '../common/list'
import {iconSizeStyles, mutedStyles} from '../common/typography'
import {CellLayout} from '../layouts/CellLayout'
import {RowLayout} from '../layouts/RowLayout'

const styles = stylex.create({
  validation: {
    paddingBlock: primitives['--sanity-space-3'],
    paddingInline: primitives['--sanity-space-1'],
  },
  footer: {
    paddingInline: primitives['--sanity-space-2'],
    paddingBottom: primitives['--sanity-space-2'],
  },
  page: {
    maxWidth: 640,
  },
  previewCard: {
    flex: 1,
  },
  media: {
    display: 'flex',
    justifyContent: 'center',
  },
  mediaIcon: {
    margin: '-0.5625rem',
  },
})

const MENU_POPOVER_PROPS = {portal: true, tone: 'default'} as const
const GRID_ITEMS = ['cell-a', 'cell-b', 'cell-c']
const ROW_ITEMS = ['row-a', 'row-b', 'row-c']

const REQUIRED_ERROR: FormNodeValidation[] = [
  {level: 'error', message: 'Required', path: ['items', {_key: 'cell-c'}]},
]

const PRESENCE = [
  {
    user: {id: 'user-ada', displayName: 'Ada Lovelace'},
    path: ['items', {_key: 'cell-b'}],
    sessionId: 'session-ada',
    lastActiveAt: '2024-01-01T00:00:00.000Z',
  },
]

function ItemMenu({id}: {id: string}) {
  return (
    <MenuButton
      button={<ContextMenuButton />}
      id={`${id}-menuButton`}
      menu={
        <Menu>
          <MenuItem icon={TrashIcon} text="Remove" tone="critical" />
        </Menu>
      }
      popover={MENU_POPOVER_PROPS}
    />
  )
}

const validation = (
  <div {...stylex.props(styles.validation)}>
    <FormFieldValidationStatus validation={REQUIRED_ERROR} />
  </div>
)

const presence = <FieldPresenceInner presence={PRESENCE} maxAvatars={1} />

function StoryInput({defaultValue, readOnly}: {defaultValue: string; readOnly?: boolean}) {
  const [value, setValue] = useState(defaultValue)
  return (
    <TextInput
      isLabelHidden
      isReadOnly={readOnly}
      label={defaultValue}
      onChange={setValue}
      value={value}
    />
  )
}

function CellPreview({title, media}: {title: string; media?: ReactNode}) {
  return (
    <StudioCard padding={3} tone="inherit" xstyle={styles.previewCard}>
      <VStack gap={3}>
        {media}
        <Text display="block" type="supporting" weight="medium" maxLines={1} hasCapsize>
          {title}
        </Text>
      </VStack>
    </StudioCard>
  )
}

const MEDIA = (
  <StudioCard padding={4} radius={2} tone="transparent" xstyle={styles.media}>
    <Icon
      icon={ImageIcon}
      size="md"
      xstyle={[iconSizeStyles.size4, mutedStyles.text, styles.mediaIcon]}
    />
  </StudioCard>
)

/**
 * Chromatic sentinel for the array item chrome that the ui5 Flex migration
 * touches. `CellLayout` is a `Card` forwarded as `Flex` in column direction:
 * the preview grows and the footer (validation, menu) is pinned to the
 * bottom, so the cells get a minimum height and one cell a taller preview.
 * If the Card's display wins over the Flex's, the footers stop lining up.
 * `RowLayout` puts the drag handle, the input and the presence, validation
 * and menu cluster on one line. Items mount inside the real sortable `List`
 * so the drag handles resolve a dnd-kit context; menus stay closed.
 */
export function ArrayItemLayoutsStory() {
  return (
    <TestWrapper schemaTypes={[]}>
      <StudioCard padding={4} xstyle={styles.page}>
        <VStack gap={5}>
          <VStack gap={2}>
            <Text
              display="block"
              type="supporting"
              weight="medium"
              xstyle={mutedStyles.text}
              hasCapsize
            >
              grid cells (default, presence, error + selected)
            </Text>
            <StudioCard border padding={1} radius={1}>
              <List
                gap={3}
                gridTemplateColumns="repeat(3, minmax(0, 1fr))"
                items={GRID_ITEMS}
                margin={1}
                padding={1}
                sortable
              >
                <Item id="cell-a" sortable>
                  <CellLayout dragHandle menu={<ItemMenu id="cell-a" />} style={{minHeight: 200}}>
                    <CellPreview media={MEDIA} title="Hero image" />
                  </CellLayout>
                </Item>
                <Item id="cell-b" sortable>
                  <CellLayout
                    dragHandle
                    menu={<ItemMenu id="cell-b" />}
                    presence={presence}
                    style={{minHeight: 200}}
                  >
                    <CellPreview title="Short caption" />
                  </CellLayout>
                </Item>
                <Item id="cell-c" sortable>
                  <CellLayout
                    dragHandle
                    menu={<ItemMenu id="cell-c" />}
                    selected
                    style={{minHeight: 200}}
                    tone="critical"
                    validation={validation}
                  >
                    <CellPreview title="A much longer caption that has to truncate in the cell" />
                  </CellLayout>
                </Item>
              </List>
            </StudioCard>
          </VStack>

          <VStack gap={2}>
            <Text
              display="block"
              type="supporting"
              weight="medium"
              xstyle={mutedStyles.text}
              hasCapsize
            >
              rows (default, presence + error + selected, read-only + footer)
            </Text>
            <StudioCard border padding={1} radius={1}>
              <List axis="y" gap={1} items={ROW_ITEMS} sortable>
                <Item id="row-a" sortable>
                  <RowLayout dragHandle menu={<ItemMenu id="row-a" />} readOnly={false}>
                    <StoryInput defaultValue="First tag" />
                  </RowLayout>
                </Item>
                <Item id="row-b" sortable>
                  <RowLayout
                    dragHandle
                    menu={<ItemMenu id="row-b" />}
                    presence={presence}
                    readOnly={false}
                    selected
                    tone="critical"
                    validation={validation}
                  >
                    <StoryInput defaultValue="Second tag" />
                  </RowLayout>
                </Item>
                <Item id="row-c" sortable>
                  <RowLayout
                    dragHandle
                    footer={
                      <div {...stylex.props(styles.footer)}>
                        <Text
                          display="block"
                          type="supporting"
                          xstyle={mutedStyles.text}
                          hasCapsize
                        >
                          Footer slot
                        </Text>
                      </div>
                    }
                    readOnly
                    tone="transparent"
                  >
                    <StoryInput defaultValue="Read-only tag" readOnly />
                  </RowLayout>
                </Item>
              </List>
            </StudioCard>
          </VStack>
        </VStack>
      </StudioCard>
    </TestWrapper>
  )
}
