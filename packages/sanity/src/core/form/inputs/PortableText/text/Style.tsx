import {type PortableTextMemberSchemaTypes} from '@portabletext/sanity-bridge'
import {useMemo} from 'react'

import {createRenderDefault} from '../../../form-components-hooks/createRenderDefault'
import {type BlockStyleProps} from '../../../types/blockProps'
import {Normal as FallbackComponent, TEXT_STYLES, TextContainer} from './textStyles'

function DefaultStyleComponent(props: BlockStyleProps) {
  const {block, children} = props
  const DefaultComponentWithFallback =
    (block.style && TEXT_STYLES[block.style] ? TEXT_STYLES[block.style] : TEXT_STYLES[0]) ||
    FallbackComponent
  return (
    <DefaultComponentWithFallback>
      <TextContainer data-testid={`text-style--${block.style}`}>{children}</TextContainer>
    </DefaultComponentWithFallback>
  )
}

const renderDefaultStyle = createRenderDefault(DefaultStyleComponent)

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
