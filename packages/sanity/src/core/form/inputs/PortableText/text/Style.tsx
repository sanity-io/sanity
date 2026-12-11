import {type PortableTextMemberSchemaTypes} from '@portabletext/sanity-bridge'
import {useMemo} from 'react'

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
    const CustomComponent = sanitySchemaType.component
    const {title, value} = sanitySchemaType
    const componentProps = {
      block,
      focused,
      renderDefault: renderDefaultStyle,
      schemaType: sanitySchemaType,
      selected,
      title,
      value,
    }
    return CustomComponent ? (
      <CustomComponent {...componentProps}>{children}</CustomComponent>
    ) : (
      renderDefaultStyle({...componentProps, children})
    )
  }, [block, children, focused, sanitySchemaType, selected])
}

/**
 * `renderDefault` for custom style components, which call it as a plain function: it must not call
 * hooks, and a component name would make the React Compiler add one.
 */
function renderDefaultStyle(props: BlockStyleProps) {
  const {style} = props.block
  const StyleComponent = (style && TEXT_STYLES[style]) || FallbackComponent
  return (
    <StyleComponent>
      <TextContainer data-testid={`text-style--${style}`}>{props.children}</TextContainer>
    </StyleComponent>
  )
}
