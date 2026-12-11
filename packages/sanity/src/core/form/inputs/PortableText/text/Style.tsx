import {type PortableTextMemberSchemaTypes} from '@portabletext/sanity-bridge'
import {useMemo} from 'react'

import {composeComponents} from '../../../../config/components/composeComponents'
import {type BlockStyleProps} from '../../../types/blockProps'
import {Normal as FallbackComponent, TEXT_STYLES, TextContainer} from './textStyles'

type StyleProps = Pick<BlockStyleProps, 'block' | 'children' | 'focused' | 'selected'> & {
  /**
   * The style's schema type, resolved by the caller against the position's
   * sub-schema. `undefined` when the schema doesn't define the style.
   */
  sanitySchemaType: PortableTextMemberSchemaTypes['styles'][number] | undefined
}

export const Style = (props: StyleProps) => {
  const {block, focused, children, sanitySchemaType, selected} = props
  return useMemo(() => {
    if (!sanitySchemaType) {
      // The value predates a schema change (for example a style that was
      // removed). Render as normal text instead of crashing.
      return (
        <FallbackComponent>
          <TextContainer>{children}</TextContainer>
        </FallbackComponent>
      )
    }
    const {component: CustomComponent, title, value} = sanitySchemaType
    return composeComponents(DefaultStyle, [CustomComponent])({
      block,
      children,
      focused,
      schemaType: sanitySchemaType,
      selected,
      title,
      value,
    })
  }, [block, children, focused, sanitySchemaType, selected])
}

function DefaultStyle(props: BlockStyleProps) {
  const {block, children} = props
  const StyleComponent = (block.style && TEXT_STYLES[block.style]) || FallbackComponent
  return (
    <StyleComponent>
      <TextContainer data-testid={`text-style--${block.style}`}>{children}</TextContainer>
    </StyleComponent>
  )
}
