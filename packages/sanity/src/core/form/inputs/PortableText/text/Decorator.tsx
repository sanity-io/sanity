import {type DecoratorRenderProps, useEditor} from '@portabletext/editor'
import {getSanitySubSchema} from '@portabletext/sanity-bridge'
import {type Path} from '@sanity/types'
import {toString as pathToString} from '@sanity/util/paths'
import * as stylex from '@stylexjs/stylex'
import {type ElementType, type ReactNode, useCallback, useMemo} from 'react'

import {useTheme_v2} from '../../../../../kit'
import {sx} from '../../../../../kit/sx'
import {type BlockDecoratorProps} from '../../../types/blockProps'
import {usePortableTextMemberSchemaTypes} from '../contexts/PortableTextMemberSchemaTypes'
import {warnOnce} from '../warnOnce'
import {TEXT_DECORATOR_TAGS} from './constants'

const styles = stylex.create({
  /*
   * GlobalStyle pins every strong and b to the medium text weight so studio
   * chrome stays quiet. In the editor that leaves this decorator at 500
   * against body text at 400, which is hard to tell apart, especially in
   * dark mode. bolder is the user-agent step: 700 on regular text, and 900
   * on headings that are already 700, so a strong heading does not get lighter.
   */
  strong: {fontWeight: 'bolder'},
  // Make sure the annotation styling is visible
  codeLight: {color: 'inherit', mixBlendMode: 'multiply'},
  codeDark: {color: 'inherit', mixBlendMode: 'screen'},
})

function Root(props: {'as'?: ElementType; 'children'?: ReactNode; 'data-mark': string}) {
  const {'as': Element = 'span', children, 'data-mark': mark} = props
  const dark = useTheme_v2().color._dark
  return (
    <Element
      data-mark={mark}
      {...sx([
        mark === 'strong' && styles.strong,
        mark === 'code' && (dark ? styles.codeDark : styles.codeLight),
      ])}
    >
      {children}
    </Element>
  )
}

type DecoratorProps = DecoratorRenderProps & {portableTextPath: Path}

export function Decorator(props: DecoratorProps) {
  const {decorator, focused, selected, children, path, portableTextPath} = props
  const schemaTypes = usePortableTextMemberSchemaTypes()
  const editor = useEditor()
  // Resolve against the position's sub-schema, not the merged root: a
  // decorator declared only inside a container (or missing from it) must
  // resolve the way the annotation render callback already does.
  const sanitySchemaType = getSanitySubSchema(
    schemaTypes.portableText,
    editor.getSnapshot().context.value,
    path,
  ).decorators.find((type) => type.value === decorator)
  const tag = TEXT_DECORATOR_TAGS[decorator]
  const CustomComponent = sanitySchemaType?.component
  const DefaultComponent = useCallback(
    (defaultComponentProps: BlockDecoratorProps) => {
      return (
        <Root as={tag} data-mark={decorator}>
          {defaultComponentProps.children}
        </Root>
      )
    },
    [tag, decorator],
  )
  return useMemo(() => {
    if (!sanitySchemaType) {
      // The value predates a schema change (for example a decorator that was
      // removed). Render the children without the mark styling instead of
      // crashing.
      warnOnce(
        `Could not find schema type for decorator: ${decorator} at ${pathToString(portableTextPath.concat(path))}`,
      )
      return <>{children}</>
    }
    const componentProps = {
      focused,
      renderDefault: DefaultComponent,
      schemaType: sanitySchemaType,
      selected,
      title: sanitySchemaType.title,
      value: decorator,
    }
    return CustomComponent ? (
      <CustomComponent {...componentProps}>{children}</CustomComponent>
    ) : (
      // oxlint-disable-next-line react/static-components -- this is intentional and how the middleware components has to work
      <DefaultComponent {...componentProps}>{children}</DefaultComponent>
    )
  }, [
    CustomComponent,
    DefaultComponent,
    children,
    focused,
    path,
    portableTextPath,
    sanitySchemaType,
    selected,
    decorator,
  ])
}
