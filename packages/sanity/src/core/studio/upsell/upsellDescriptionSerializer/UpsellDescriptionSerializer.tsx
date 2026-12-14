import {
  PortableText,
  type PortableTextComponents,
  type PortableTextMarkComponentProps,
  type PortableTextTypeComponentProps,
} from '@portabletext/react'
import {primitives} from '@repo/eval-sanity-theme/stylex/tokens.stylex.ts'
import {Icon as IconWrapper, type IconSymbol} from '@sanity/icons'
import {LinkIcon} from '@sanity/icons/Link'
import {type PortableTextBlock} from '@sanity/types'
import * as stylex from '@stylexjs/stylex'
import {type ReactNode, use, useEffect, useMemo, useState} from 'react'
import {UpsellDescriptionSerializerContext} from 'sanity/_singletons'

import {Box, Card, Flex, Heading, Icon, Text} from '../../../../kit'
import {interpolateTemplate} from '../../../util/interpolateTemplate'
import {transformBlocks} from './helpers'

/** @hidden @alpha */
export type InterpolationProp = {[key: string]: string | number}

// A block is a direct child of the serializer's container. v4 reached it from the container with
// `> div:first-child` and `> [data-ui='Box']:last-child`; the first and last block carry their own
// `:first-child` and `:last-child` conditions instead, inside the same property as the block's
// margin, because a later style that sets `marginTop` on its own would replace them.
const styles = stylex.create({
  divider: {
    backgroundColor: 'var(--card-border-color)',
    height: 1,
    width: '100%',
  },
  blockNormal: {
    marginBottom: {'default': primitives['--sanity-space-4'], ':last-child': 0},
  },
  blockSpaced: {
    marginTop: {'default': primitives['--sanity-space-4'], ':first-child': 0},
    marginBottom: {'default': primitives['--sanity-space-4'], ':last-child': 0},
  },
  dividerBlock: {
    marginTop: {'default': primitives['--sanity-space-3'], ':first-child': 0},
    marginBottom: {'default': primitives['--sanity-space-3'], ':last-child': 0},
  },
  iconAndText: {
    marginTop: {'default': primitives['--sanity-space-2'], ':first-child': 0},
  },
  noShrink: {flexShrink: 0},
  accentSpan: {
    '--card-icon-color': 'var(--card-accent-fg-color)',
    'color': 'var(--card-accent-fg-color)',
  },
  semiboldSpan: {
    fontWeight: primitives['--sanity-font-text-weight-semibold'],
  },
  strong: {
    fontWeight: primitives['--sanity-font-text-weight-bold'],
  },
  listItem: {
    display: 'list-item',
    paddingTop: '0.5rem',
    paddingBottom: '0.5rem',
  },
  image: {
    borderRadius: primitives['--sanity-radius-3'],
    objectFit: 'cover',
    width: '100%',
  },
  link: {
    borderRadius: 1,
    boxShadow: {
      'default': null,
      ':focus-visible': '0 0 0 1px var(--card-bg-color), 0 0 0 3px var(--card-focus-ring-color)',
    },
    fontWeight: 600,
    outline: 'none',
    textDecoration: {
      'default': 'none',
      '@media (hover: hover)': {'default': 'none', ':hover': 'underline'},
    },
  },
  linkAccentColor: {color: 'var(--card-link-color)'},
  linkTextColor: {color: 'var(--card-muted-fg-color)'},
  // What the text around an icon did to it in v4: `[data-sanity-icon]` took the text's colour for
  // icons, a baseline alignment and an inline display, and its paths a non-scaling stroke
  inlineIcon: {
    color: 'var(--card-icon-color)',
    display: 'inline',
    maxWidth: 'none',
    verticalAlign: 'baseline',
    vectorEffect: {'default': null, ':is(*) path': 'non-scaling-stroke'},
  },
  inlineIconStartFlush: {marginLeft: 0},
  inlineIconEndFlush: {marginRight: 0},
  linkIcon: {marginLeft: 2},
  // The SVG markup of a dynamic icon is fetched, so its elements have no class to carry a style:
  // the conditions are descendant selectors on the container, in the property they set
  dynamicIcon: {
    fontSize: 'calc(21 / 16 * 1rem)',
    lineHeight: 0,
    minWidth: 'calc(21 / 16 * 1rem - 0.375rem)',
    display: 'inline',
    // `:is(*)` adds no specificity, the rest of the key selects the fetched SVG
    height: {'default': null, ':is(*) > svg': '1em'},
    width: {'default': null, ':is(*) > svg': '1em'},
    margin: {'default': null, ':is(*) > svg': '-0.375rem'},
    stroke: {'default': null, ':is(*) > svg *[stroke]': 'currentColor'},
  },
  dynamicIconInline: {display: 'inline-block'},
})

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
      .then((data) => setHtml(data))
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
      {...stylex.props(styles.dynamicIcon, props.inline && styles.dynamicIconInline)}
      dangerouslySetInnerHTML={{__html}}
    />
  )
}

function NormalBlock(props: {children: ReactNode}) {
  const {children} = props

  return (
    <Box paddingX={2} xstyle={styles.blockNormal}>
      <Text size={1} muted as="div" trim={true}>
        {children}
      </Text>
    </Box>
  )
}

function H2Block(props: {children: ReactNode}) {
  const {children} = props
  return (
    <Box paddingX={2} xstyle={styles.blockSpaced}>
      <Heading size={2} as="h2" trim>
        {children}
      </Heading>
    </Box>
  )
}

function H3Block(props: {children: ReactNode}) {
  const {children} = props
  return (
    <Box paddingX={2} xstyle={styles.blockSpaced}>
      <Heading size={1} as="h3" trim>
        {children}
      </Heading>
    </Box>
  )
}

function ImageBlock(
  props: PortableTextTypeComponentProps<{
    image?: {url: string}
  }>,
) {
  return (
    <Box paddingX={2} xstyle={styles.blockSpaced}>
      <img src={props.value.image?.url} alt="" {...stylex.props(styles.image)} />
    </Box>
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
    <Text as="li" size={1} muted xstyle={styles.listItem} trim={true}>
      <Interpolated>{children}</Interpolated>
    </Text>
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
      {...stylex.props(
        styles.link,
        value?.useTextColor ? styles.linkTextColor : styles.linkAccentColor,
      )}
      onClick={onLinkClick && href ? () => onLinkClick({url: href, linkTitle: text}) : undefined}
    >
      {children}
      {value?.showIcon && (
        <Icon icon={LinkIcon} size={1} trim xstyle={[styles.inlineIcon, styles.linkIcon]} />
      )}
    </a>
  )
}

function InlineIconBlock(props: PortableTextTypeComponentProps<InlineIconValue>) {
  const {value} = props
  const children = value.sanityIcon ? (
    <Icon
      icon={<IconWrapper symbol={value.sanityIcon} />}
      size={1}
      trim
      xstyle={[
        styles.inlineIcon,
        value.hasTextLeft && styles.inlineIconStartFlush,
        value.hasTextRight && styles.inlineIconEndFlush,
      ]}
    />
  ) : (
    <>{value.icon?.url && <DynamicIcon icon={value.icon} inline />}</>
  )

  if (value.accent) {
    return <span {...stylex.props(styles.accentSpan)}>{children}</span>
  }
  return children
}

function DividerBlock() {
  return (
    <Box xstyle={styles.dividerBlock}>
      <Box paddingY={3}>
        <Box xstyle={styles.divider} />
      </Box>
    </Box>
  )
}

function IconAndTextBlock(props: PortableTextTypeComponentProps<IconAndTextValue>) {
  const {value} = props

  return (
    <Flex
      alignItems="flex-start"
      paddingX={2}
      paddingTop={1}
      paddingBottom={2}
      gap={2}
      xstyle={styles.iconAndText}
    >
      <Flex gap={2} xstyle={styles.noShrink}>
        {(props.value.sanityIcon || props.value.icon?.url) && (
          <Icon
            size={1}
            tone={props.value.accent ? 'suggest' : undefined}
            trim={Boolean(props.value.sanityIcon)}
            icon={
              props.value.sanityIcon ? (
                <IconWrapper symbol={props.value.sanityIcon} />
              ) : (
                <DynamicIcon icon={props.value.icon!} />
              )
            }
          />
        )}
        <Text
          size={1}
          weight="semibold"
          tone={props.value.accent ? 'suggest' : undefined}
          as="div"
          trim={true}
        >
          <Interpolated>{value.title}</Interpolated>
        </Text>
      </Flex>
      <Text size={1} muted tone={props.value.accent ? 'suggest' : undefined} as="div" trim={true}>
        <Interpolated>{value.text}</Interpolated>
      </Text>
    </Flex>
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
      <ul>
        <Interpolated>{children}</Interpolated>
      </ul>
    ),
    number: ({children}) => (
      <ol>
        <Interpolated>{children}</Interpolated>
      </ol>
    ),
    checkmarks: ({children}) => <Interpolated>{children}</Interpolated>,
  },
  listItem: {
    bullet: ListItem,
    number: ListItem,
    checkmarks: ({children}) => (
      <Text as="div" trim={true}>
        {children}
      </Text>
    ),
  },
  marks: {
    strong: ({children}) => (
      <strong {...stylex.props(styles.strong)}>
        <Interpolated>{children}</Interpolated>
      </strong>
    ),
    semibold: ({children}) => (
      <span {...stylex.props(styles.semiboldSpan)}>
        <Interpolated>{children}</Interpolated>
      </span>
    ),
    link: LinkMark,
    accent: ({children}) => (
      <span {...stylex.props(styles.accentSpan)}>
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
    <Card tone="default">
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
    </Card>
  )
}
