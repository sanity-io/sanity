import {rem, useTheme_v2 as useThemeV2} from '@sanity/ui'
import {clsx} from 'clsx'
import {type ComponentProps, type CSSProperties} from 'react'

import {
  codeFamilyVar,
  codeFontSizeVar,
  codeLineHeightVar,
  jsonInspectorWrapper,
  space3Var,
  space4HalfVar,
  space4Var,
  syntaxBooleanVar,
  syntaxConstantVar,
  syntaxNumberVar,
  syntaxPropertyVar,
  syntaxStringVar,
} from './InspectInspector.css'

export function JSONInspectorWrapper(props: ComponentProps<'div'>) {
  const {className, style, ...rest} = props
  const {color, font, space} = useThemeV2()

  return (
    <div
      {...rest}
      className={clsx(jsonInspectorWrapper, className)}
      style={
        {
          [codeFamilyVar]: font.code.family,
          [codeFontSizeVar]: `${font.code.sizes[1].fontSize}px`,
          [codeLineHeightVar]: `${font.code.sizes[1].lineHeight}px`,
          [space3Var]: String(rem(space[3])),
          [space4Var]: String(rem(space[4])),
          [space4HalfVar]: String(rem(space[4] / 2)),
          [syntaxPropertyVar]: color.syntax.property,
          [syntaxConstantVar]: color.syntax.constant,
          [syntaxStringVar]: color.syntax.string,
          [syntaxBooleanVar]: color.syntax.boolean,
          [syntaxNumberVar]: color.syntax.number,
          ...style,
        } as CSSProperties
      }
    />
  )
}
