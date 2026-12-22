import {type DecoratorRenderProps, useEditor} from '@portabletext/editor'
import {getSanitySubSchema} from '@portabletext/sanity-bridge'
import {type Path} from '@sanity/types'
import {useTheme_v2 as useThemeV2} from '@sanity/ui'
import {toString as pathToString} from '@sanity/util/paths'
import {type ElementType, type ReactNode, useMemo} from 'react'

import {createRenderCallback} from '../../../../util/createRenderCallback'
import {type BlockDecoratorProps} from '../../../types/blockProps'
import {usePortableTextMemberSchemaTypes} from '../contexts/PortableTextMemberSchemaTypes'
import {warnOnce} from '../warnOnce'
import {TEXT_DECORATOR_TAGS} from './constants'
import {root} from './Decorator.css'

// Reads the scheme where it renders: a custom decorator can wrap `renderDefault()` in a `Card`
// with a different scheme, and the mark styling has to follow that one
function DecoratorRoot(props: {as: ElementType; children: ReactNode; decorator: string}) {
  const {as: Tag, children, decorator} = props
  const {color} = useThemeV2()

  return (
    <Tag className={root[color._dark ? 'dark' : 'light']} data-mark={decorator}>
      {children}
    </Tag>
  )
}

function DefaultDecoratorComponent(defaultComponentProps: BlockDecoratorProps) {
  // Custom decorators have no tag in the map and render as a `span`
  const tag: ElementType = TEXT_DECORATOR_TAGS[defaultComponentProps.value] ?? 'span'
  return (
    <DecoratorRoot as={tag} decorator={defaultComponentProps.value}>
      {defaultComponentProps.children}
    </DecoratorRoot>
  )
}

const renderDefaultDecorator = createRenderCallback(DefaultDecoratorComponent)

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
  const CustomComponent = sanitySchemaType?.component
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
      renderDefault: renderDefaultDecorator,
      schemaType: sanitySchemaType,
      selected,
      title: sanitySchemaType.title,
      value: decorator,
    }
    return CustomComponent ? (
      <CustomComponent {...componentProps}>{children}</CustomComponent>
    ) : (
      <DefaultDecoratorComponent {...componentProps}>{children}</DefaultDecoratorComponent>
    )
  }, [
    CustomComponent,
    children,
    focused,
    path,
    portableTextPath,
    sanitySchemaType,
    selected,
    decorator,
  ])
}
