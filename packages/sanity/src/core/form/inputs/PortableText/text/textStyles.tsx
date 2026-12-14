import {primitives} from '@repo/eval-sanity-theme/stylex/tokens.stylex.ts'
import * as stylex from '@stylexjs/stylex'
import {type ComponentProps, type ComponentType, type HTMLProps} from 'react'

import {Heading, Text} from '../../../../../kit'
import {sx} from '../../../../../kit/sx'

const styles = stylex.create({
  // The table plugin sets the header cells' weight on the `<td>`, but the text component sets its
  // own, which breaks the inheritance, so text inside a header cell takes the plugin's token.
  tableHeaderText: {
    fontWeight: {
      'default': primitives['--sanity-font-text-weight-regular'],
      ':is(td[data-pt-plugin-table-header] *)': 'var(--pt-plugin-table-header-weight, 600)',
    },
  },
  container: {
    display: 'block',
  },
  blockQuote: {
    // Makes the bar visible when the block quote sits in a menu item that is highlighted or
    // selected, as the block style select renders it
    '--card-border-color': {
      'default': null,
      ':is([data-ui="MenuItem"]:is([data-highlighted], [data-selected], [data-pressed]) *)':
        'var(--card-muted-fg-color)',
    },
    'position': 'relative',
    'display': 'block',
    'margin': 0,
    'paddingLeft': primitives['--sanity-space-3'],
    '::before': {
      content: '""',
      position: 'absolute',
      left: 0,
      top: -4,
      bottom: -4,
      width: 3,
      backgroundColor: 'var(--card-border-color)',
    },
  },
})

type TextStyleProps = Omit<HTMLProps<HTMLDivElement>, 'as' | 'ref'>
type BlockQuoteStyleProps = Omit<HTMLProps<HTMLQuoteElement>, 'as' | 'ref'>
type HeadingStyleProps = Omit<ComponentProps<typeof Heading>, 'as'>

/**
 * Without this container, editing with Android breaks due to how Text is styled via `responsiveFont` in `@sanity/ui`
 */
export function TextContainer(props: ComponentProps<'div'>) {
  const {className, style, ...rest} = props
  return <div {...rest} {...sx([styles.container], className, style)} />
}

/**
 * Portable Text Input built in style
 */
export const Normal = ({children, ...rest}: TextStyleProps) => (
  <Text
    data-testid="text-style--normal"
    {...(rest as ComponentProps<typeof Text>)}
    as="div"
    trim={true}
    xstyle={styles.tableHeaderText}
  >
    <TextContainer>{children}</TextContainer>
  </Text>
)

/**
 * Styled component for Portable Text 'h1' style
 */
export const Heading1 = ({children, ...rest}: TextStyleProps) => (
  <Heading as="h1" data-testid="text-style--h1" size={5} {...(rest as HeadingStyleProps)} trim>
    <TextContainer>{children}</TextContainer>
  </Heading>
)

/**
 * Styled component for Portable Text 'h2' style
 */
export const Heading2 = ({children, ...rest}: TextStyleProps) => (
  <Heading as="h2" data-testid="text-style--h2" size={4} {...(rest as HeadingStyleProps)} trim>
    <TextContainer>{children}</TextContainer>
  </Heading>
)

/**
 * Styled component for Portable Text 'h3' style
 */
export const Heading3 = ({children, ...rest}: TextStyleProps) => (
  <Heading as="h3" data-testid="text-style--h3" size={3} {...(rest as HeadingStyleProps)} trim>
    <TextContainer>{children}</TextContainer>
  </Heading>
)

/**
 * Styled component for Portable Text 'h4' style
 */
export const Heading4 = ({children, ...rest}: TextStyleProps) => (
  <Heading as="h4" data-testid="text-style--h4" size={2} {...(rest as HeadingStyleProps)} trim>
    <TextContainer>{children}</TextContainer>
  </Heading>
)

/**
 * Styled component for Portable Text 'h5' style
 */
export const Heading5 = ({children, ...rest}: TextStyleProps) => (
  <Heading as="h5" data-testid="text-style--h5" size={1} {...(rest as HeadingStyleProps)} trim>
    <TextContainer>{children}</TextContainer>
  </Heading>
)

/**
 * Styled component for Portable Text 'h6' style
 */
export const Heading6 = ({children, ...rest}: TextStyleProps) => (
  <Heading as="h6" data-testid="text-style--h6" size={0} {...(rest as HeadingStyleProps)} trim>
    <TextContainer>{children}</TextContainer>
  </Heading>
)

/**
 * Styled component for Portable Text 'blockquote' style
 */
export const BlockQuote = ({children, className, style, ...rest}: TextStyleProps) => (
  <blockquote
    data-testid="text-style--blockquote"
    {...(rest as BlockQuoteStyleProps)}
    {...sx([styles.blockQuote], className, style)}
  >
    <Text as="p" trim={true} xstyle={styles.tableHeaderText}>
      {children}
    </Text>
  </blockquote>
)

/**
 * Portable Text built in styles.
 */
export const TEXT_STYLES: Record<string, ComponentType<TextStyleProps>> = {
  normal: Normal,
  h1: Heading1,
  h2: Heading2,
  h3: Heading3,
  h4: Heading4,
  h5: Heading5,
  h6: Heading6,
  blockquote: BlockQuote,
}
