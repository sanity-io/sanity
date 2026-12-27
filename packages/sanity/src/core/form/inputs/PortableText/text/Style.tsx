import {type PortableTextMemberSchemaTypes} from '@portabletext/sanity-bridge'
import {useMemo} from 'react'

import {createRenderCallback} from '../../../../util/createRenderCallback'
import {type BlockStyleProps} from '../../../types/blockProps'
import {Normal as FallbackComponent, TEXT_STYLES, TextContainer} from './textStyles'

function DefaultStyleComponent(defaultComponentProps: BlockStyleProps) {
  const style = defaultComponentProps.block.style
  const StyleComponent =
    (style && TEXT_STYLES[style] ? TEXT_STYLES[style] : TEXT_STYLES[0]) || FallbackComponent
  return (
    <StyleComponent>
      <TextContainer data-testid={`text-style--${style}`}>
        {defaultComponentProps.children}
      </TextContainer>
    </StyleComponent>
  )
}

const renderDefaultStyle = createRenderCallback(DefaultStyleComponent)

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
      <DefaultStyleComponent {...componentProps}>{children}</DefaultStyleComponent>
    )
  }, [block, children, focused, sanitySchemaType, selected])
}
