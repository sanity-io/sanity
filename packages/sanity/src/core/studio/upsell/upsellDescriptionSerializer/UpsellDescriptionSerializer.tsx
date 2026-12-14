import {Heading} from '@astryxdesign/core/Heading'
import {HStack} from '@astryxdesign/core/HStack'
import {Text} from '@astryxdesign/core/Text'
import {
  PortableText,
  type PortableTextComponents,
  type PortableTextMarkComponentProps,
  type PortableTextTypeComponentProps,
} from '@portabletext/react'
import {primitives, semantic} from '@repo/eval-sanity-theme/astryx/tokens.stylex.ts'
import {Icon as IconWrapper, type IconSymbol} from '@sanity/icons'
import {LinkIcon} from '@sanity/icons/Link'
import {type PortableTextBlock} from '@sanity/types'
import * as stylex from '@stylexjs/stylex'
import {type ReactNode, use, useEffect, useMemo, useState} from 'react'
import {UpsellDescriptionSerializerContext} from 'sanity/_singletons'

import {StudioCard} from '../../../astryx'
import {interpolateTemplate} from '../../../util/interpolateTemplate'
import {transformBlocks} from './helpers'

/** @hidden @alpha */
export type InterpolationProp = {[key: string]: string | number}

const styles = stylex.create({
  // The first block has no top margin and the last no bottom margin: the blocks are the direct
  // children of the serializer's container
  block: {
    ':first-child': {marginTop: 0},
    ':last-child': {marginBottom: 0},
  },
  normalBlock: {
    marginBottom: primitives['--sanity-space-4'],
    paddingInline: primitives['--sanity-space-2'],
  },
  headingBlock: {
    marginBlock: primitives['--sanity-space-4'],
    paddingInline: primitives['--sanity-space-2'],
  },
  muted: {color: 'var(--card-muted-fg-color)'},
  imageBlock: {
    borderRadius: primitives['--sanity-radius-3'],
    objectFit: 'cover',
    width: '100%',
  },
  divider: {marginBlock: primitives['--sanity-space-3']},
  dividerInner: {paddingBlock: primitives['--sanity-space-3']},
  dividerLine: {
    backgroundColor: 'var(--card-border-color)',
    height: 1,
    width: '100%',
  },
  accent: {
    '--card-icon-color': 'var(--card-accent-fg-color)',
    'color': 'var(--card-accent-fg-color)',
  },
  semibold: {fontWeight: 600},
  link: {fontWeight: 600},
  linkTextColor: {color: 'var(--card-muted-fg-color)'},
  linkIcon: {marginLeft: 2},
  dynamicIcon: {
    fontSize: 'calc(21 / 16 * 1rem)',
    lineHeight: 0,
    minWidth: 'calc(21 / 16 * 1rem - 0.375rem)',
  },
  dynamicIconInline: {display: 'inline-block'},
  dynamicIconBlock: {display: 'inline'},
  bulletList: {listStyleType: 'disc'},
  numberList: {listStyleType: 'decimal'},
  listItem: {display: 'list-item', paddingBlock: '0.5rem', paddingInline: 0},
  iconAndText: {
    ':first-child': {marginTop: 0},
    ':last-child': {marginBottom: 0},
    'marginTop': primitives['--sanity-space-2'],
    'paddingBottom': primitives['--sanity-space-2'],
    'paddingInline': primitives['--sanity-space-2'],
    'paddingTop': primitives['--sanity-space-1'],
  },
  iconAndTextHead: {flexShrink: 0},
  suggest: {color: semantic['--sanity-color-surface-suggest-fg']},
  suggestIcon: {color: semantic['--sanity-color-surface-suggest-icon']},
  sanityIcon: {margin: '-0.375rem'},
})

const DYNAMIC_ICON_SVG_STYLE = 'display:inline;font-size:1em;height:1em;margin:-0.375rem;width:1em'

/**
 * The icons the content names are fetched SVG documents, so the rules for their root and their
 * stroked children are applied to the markup rather than to a stylesheet.
 */
function normalizeDynamicIconMarkup(markup: string): string {
  const doc = new DOMParser().parseFromString(markup, 'image/svg+xml')
  const svg = doc.documentElement
  if (svg.localName !== 'svg' || doc.querySelector('parsererror')) return markup

  svg.setAttribute('style', DYNAMIC_ICON_SVG_STYLE)
  for (const element of svg.querySelectorAll('[stroke]')) {
    element.setAttribute('stroke', 'currentColor')
  }
  return new XMLSerializer().serializeToString(svg)
}

const DynamicIcon = (props: {icon: {url: string}; inline?: boolean}) => {
  const [__html, setHtml] = useState('')
  useEffect(() => {
    const controller = new AbortController()
    const signal = controller.signal

    fetch(props.icon.url, {signal})
      .then((response) => {
        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`)
        }
        return response.text()
      })
      .then((data) => setHtml(normalizeDynamicIconMarkup(data)))
      .catch((error) => {
        if (error.name !== 'AbortError') {
          console.error(error)
        }
      })

    return () => {
      controller.abort()
    }
  }, [props.icon.url])

  return (
    <span
      {...stylex.props(
        styles.dynamicIcon,
        props.inline ? styles.dynamicIconInline : styles.dynamicIconBlock,
      )}
      dangerouslySetInnerHTML={{__html}}
    />
  )
}

function NormalBlock(props: {children: ReactNode}) {
  const {children} = props

  return (
    <div {...stylex.props(styles.block, styles.normalBlock)}>
      <Text type="supporting" color="secondary" as="div" hasCapsize>
        {children}
      </Text>
    </div>
  )
}

function H2Block(props: {children: ReactNode}) {
  const {children} = props
  return (
    <div {...stylex.props(styles.block, styles.headingBlock)}>
      <Heading level={2} hasCapsize>
        {children}
      </Heading>
    </div>
  )
}

function H3Block(props: {children: ReactNode}) {
  const {children} = props
  return (
    <div {...stylex.props(styles.block, styles.headingBlock)}>
      <Heading level={3} hasCapsize>
        {children}
      </Heading>
    </div>
  )
}

function ImageBlock(
  props: PortableTextTypeComponentProps<{
    image?: {url: string}
  }>,
) {
  return (
    <div {...stylex.props(styles.block, styles.headingBlock)}>
      <img src={props.value.image?.url} alt="" {...stylex.props(styles.imageBlock)} />
    </div>
  )
}

/**
 * Render-scoped options for the module-scope PortableText components below, provided through
 * `UpsellDescriptionSerializerContext`. Building the components map per render (even memoized on
 * these values) would give every block a new component identity and remount the description.
 *
 * @internal
 */
export interface UpsellDescriptionSerializerContextValue {
  onLinkClick?: ({url, linkTitle}: {url: string; linkTitle: string}) => void
  interpolation?: InterpolationProp
}

const EMPTY_CONTEXT_VALUE: UpsellDescriptionSerializerContextValue = {}

function useUpsellDescriptionSerializer(): UpsellDescriptionSerializerContextValue {
  return use(UpsellDescriptionSerializerContext) ?? EMPTY_CONTEXT_VALUE
}

function interpolateChildren(children: ReactNode, interpolation?: InterpolationProp): ReactNode {
  if (!children || !interpolation) return children

  const childrenArray = Array.isArray(children) ? children : [children]

  return childrenArray.map((child) => {
    if (typeof child === 'string') {
      return interpolateTemplate(child, interpolation)
    }

    return child
  })
}

/** Replaces `{{placeholders}}` in string children with the serializer's `interpolation` values. */
function Interpolated({children}: {children?: ReactNode}) {
  const {interpolation} = useUpsellDescriptionSerializer()
  return interpolateChildren(children, interpolation)
}

function ListItem({children}: {children?: ReactNode}) {
  return (
    <li {...stylex.props(styles.listItem)}>
      <Text type="supporting" color="secondary" as="div" hasCapsize>
        <Interpolated>{children}</Interpolated>
      </Text>
    </li>
  )
}

interface LinkMarkValue {
  _type: 'link'
  href: string
  useTextColor?: boolean
  showIcon?: boolean
}

interface InlineIconValue {
  _type: 'inlineIcon'
  sanityIcon?: IconSymbol
  icon?: {url: string}
  hasTextLeft?: boolean
  hasTextRight?: boolean
  accent?: boolean
}

interface IconAndTextValue {
  _type: 'iconAndText'
  sanityIcon?: IconSymbol
  icon?: {url: string}
  accent?: boolean
  title?: string
  text?: string
}

function LinkMark(props: PortableTextMarkComponentProps<LinkMarkValue>) {
  const {children, text, value} = props
  const {onLinkClick} = useUpsellDescriptionSerializer()
  const href = value?.href

  return (
    <a
      href={href}
      rel="noopener noreferrer"
      target="_blank"
      {...stylex.props(styles.link, value?.useTextColor && styles.linkTextColor)}
      onClick={onLinkClick && href ? () => onLinkClick({url: href, linkTitle: text}) : undefined}
    >
      {children}
      {value?.showIcon && <LinkIcon {...stylex.props(styles.linkIcon)} />}
    </a>
  )
}

function InlineIconBlock(props: PortableTextTypeComponentProps<InlineIconValue>) {
  const {value} = props
  const children = value.sanityIcon ? (
    <IconWrapper
      symbol={value.sanityIcon}
      // Leaves the icon the room it needs where there is text on that side
      style={{
        marginLeft: value.hasTextLeft ? 0 : undefined,
        marginRight: value.hasTextRight ? 0 : undefined,
      }}
    />
  ) : (
    <>{value.icon?.url && <DynamicIcon icon={value.icon} inline />}</>
  )

  if (value.accent) {
    return <span {...stylex.props(styles.accent)}>{children}</span>
  }
  return children
}

function DividerBlock() {
  return (
    <div {...stylex.props(styles.block, styles.divider)}>
      <div {...stylex.props(styles.dividerInner)}>
        <div {...stylex.props(styles.dividerLine)} />
      </div>
    </div>
  )
}

function IconAndTextBlock(props: PortableTextTypeComponentProps<IconAndTextValue>) {
  const {value} = props
  const accentStyle = value.accent ? styles.suggest : undefined

  return (
    <HStack align="start" gap={2} xstyle={styles.iconAndText}>
      <HStack gap={2} xstyle={styles.iconAndTextHead}>
        {(value.sanityIcon || value.icon?.url) && (
          <span
            {...stylex.props(
              value.accent && styles.suggestIcon,
              value.sanityIcon && styles.sanityIcon,
            )}
          >
            {value.sanityIcon ? (
              <IconWrapper symbol={value.sanityIcon} />
            ) : (
              <DynamicIcon icon={value.icon!} />
            )}
          </span>
        )}
        <Text
          type="supporting"
          weight="semibold"
          color="inherit"
          xstyle={accentStyle}
          as="div"
          hasCapsize
        >
          <Interpolated>{value.title}</Interpolated>
        </Text>
      </HStack>
      <Text
        type="supporting"
        color="inherit"
        xstyle={value.accent ? styles.suggest : styles.muted}
        as="div"
        hasCapsize
      >
        <Interpolated>{value.text}</Interpolated>
      </Text>
    </HStack>
  )
}

const components: PortableTextComponents = {
  block: {
    normal: ({children}) => (
      <NormalBlock>
        <Interpolated>{children}</Interpolated>
      </NormalBlock>
    ),
    h2: ({children}) => (
      <H2Block>
        <Interpolated>{children}</Interpolated>
      </H2Block>
    ),
    h3: ({children}) => (
      <H3Block>
        <Interpolated>{children}</Interpolated>
      </H3Block>
    ),
  },
  list: {
    bullet: ({children}) => (
      <ul {...stylex.props(styles.bulletList)}>
        <Interpolated>{children}</Interpolated>
      </ul>
    ),
    number: ({children}) => (
      <ol {...stylex.props(styles.numberList)}>
        <Interpolated>{children}</Interpolated>
      </ol>
    ),
    checkmarks: ({children}) => <Interpolated>{children}</Interpolated>,
  },
  listItem: {
    bullet: ListItem,
    number: ListItem,
    checkmarks: ({children}) => (
      <Text as="div" hasCapsize>
        {children}
      </Text>
    ),
  },
  marks: {
    strong: ({children}) => (
      <strong>
        <Interpolated>{children}</Interpolated>
      </strong>
    ),
    semibold: ({children}) => (
      <span {...stylex.props(styles.semibold)}>
        <Interpolated>{children}</Interpolated>
      </span>
    ),
    link: LinkMark,
    accent: ({children}) => (
      <span {...stylex.props(styles.accent)}>
        <Interpolated>{children}</Interpolated>
      </span>
    ),
  },
  types: {
    inlineIcon: InlineIconBlock,
    divider: DividerBlock,
    iconAndText: IconAndTextBlock,
    imageBlock: ImageBlock,
  },
}

interface DescriptionSerializerProps {
  blocks: PortableTextBlock[]
  onLinkClick?: ({url, linkTitle}: {url: string; linkTitle: string}) => void
  interpolation?: InterpolationProp
}

/**
 * Portable text serializer for the description text for upsell elements.
 * Not meant for public consumption.
 * @internal
 */
export function UpsellDescriptionSerializer(props: DescriptionSerializerProps) {
  const {blocks, onLinkClick, interpolation} = props

  const value = useMemo(() => transformBlocks(blocks), [blocks])
  const contextValue = useMemo<UpsellDescriptionSerializerContextValue>(
    () => ({onLinkClick, interpolation}),
    [onLinkClick, interpolation],
  )

  return (
    <StudioCard tone="default">
      <div>
        <UpsellDescriptionSerializerContext.Provider value={contextValue}>
          <PortableText
            value={value}
            components={components}
            /* Disable warnings on missing components */
            onMissingComponent={false}
          />
        </UpsellDescriptionSerializerContext.Provider>
      </div>
    </StudioCard>
  )
}
