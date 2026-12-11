import {type PortableTextMemberSchemaTypes} from '@portabletext/sanity-bridge'
import {useMemo} from 'react'

import {type BlockListItemProps} from '../../../types/blockProps'

/**
 * `renderDefault` for custom list item components, which call it as a plain function: it must not
 * call hooks, and a component name would make the React Compiler add one.
 */
function renderDefaultListItem(props: BlockListItemProps) {
  return <>{props.children}</>
}

type ListItemProps = Pick<BlockListItemProps, 'block' | 'children' | 'focused' | 'selected'> & {
  /**
   * The list type's schema type, resolved by the caller against the
   * position's sub-schema. `undefined` when the schema doesn't define it.
   */
  sanitySchemaType: PortableTextMemberSchemaTypes['lists'][number] | undefined
}

export const ListItem = (props: ListItemProps) => {
  const {block, children, sanitySchemaType, selected, focused} = props
  return useMemo(() => {
    if (!sanitySchemaType) {
      // The value predates a schema change (for example a list type that was
      // removed). Render the block without list decoration instead of
      // crashing, matching the editor's own fallback for unknown list items.
      return <>{children}</>
    }
    const {title, value, component: CustomComponent} = sanitySchemaType
    const componentProps = {
      block,
      focused,
      level: block.level ?? 1,
      renderDefault: renderDefaultListItem,
      schemaType: sanitySchemaType,
      selected,
      title,
      value,
    }
    return CustomComponent ? (
      <CustomComponent {...componentProps}>{children}</CustomComponent>
    ) : (
      renderDefaultListItem({...componentProps, children})
    )
  }, [block, children, focused, sanitySchemaType, selected])
}
