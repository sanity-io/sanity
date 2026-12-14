import {Heading} from '@astryxdesign/core/Heading'
import {Text} from '@astryxdesign/core/Text'
import {primitives, semantic} from '@repo/eval-sanity-theme/astryx/tokens.stylex.ts'
import * as stylex from '@stylexjs/stylex'
import {type ComponentType, type HTMLProps} from 'react'

type TextStyleProps = Omit<HTMLProps<HTMLDivElement>, 'as' | 'ref'>
type BlockQuoteStyleProps = Omit<HTMLProps<HTMLQuoteElement>, 'as' | 'ref'>

const styles = stylex.create({
  container: {
    display: 'block',
  },
  heading: {
    fontWeight: primitives['--sanity-font-heading-weight-regular'],
  },
  heading0: {
    fontSize: primitives['--sanity-font-heading-0-font-size'],
    letterSpacing: primitives['--sanity-font-heading-0-letter-spacing'],
    lineHeight: primitives['--sanity-font-heading-0-line-height'],
  },
  heading1: {
    fontSize: primitives['--sanity-font-heading-1-font-size'],
    letterSpacing: primitives['--sanity-font-heading-1-letter-spacing'],
    lineHeight: primitives['--sanity-font-heading-1-line-height'],
  },
  heading2: {
    fontSize: primitives['--sanity-font-heading-2-font-size'],
    letterSpacing: primitives['--sanity-font-heading-2-letter-spacing'],
    lineHeight: primitives['--sanity-font-heading-2-line-height'],
  },
  heading3: {
    fontSize: primitives['--sanity-font-heading-3-font-size'],
    letterSpacing: primitives['--sanity-font-heading-3-letter-spacing'],
    lineHeight: primitives['--sanity-font-heading-3-line-height'],
  },
  heading4: {
    fontSize: primitives['--sanity-font-heading-4-font-size'],
    letterSpacing: primitives['--sanity-font-heading-4-letter-spacing'],
    lineHeight: primitives['--sanity-font-heading-4-line-height'],
  },
  heading5: {
    fontSize: primitives['--sanity-font-heading-5-font-size'],
    letterSpacing: primitives['--sanity-font-heading-5-letter-spacing'],
    lineHeight: primitives['--sanity-font-heading-5-line-height'],
  },
  blockQuote: {
    'position': 'relative',
    'display': 'block',
    'margin': 0,
    'paddingLeft': primitives['--sanity-space-3'],
    '::before': {
      content: '""',
      position: 'absolute',
      left: 0,
      top: '-4px',
      bottom: '-4px',
      width: '3px',
      // The style select lists the quote in a menu item, which sets no card border colour
      backgroundColor: `var(--card-border-color, ${semantic['--sanity-color-selectable-default-enabled-border']})`,
    },
  },
})

const HEADING_SIZES = [
  styles.heading0,
  styles.heading1,
  styles.heading2,
  styles.heading3,
  styles.heading4,
  styles.heading5,
] as const

/**
 * Without this container, editing with Android breaks, because the text element would be the
 * contenteditable's direct text parent.
 */
export function TextContainer({children, ...rest}: TextStyleProps) {
  return (
    <div {...(rest as HTMLProps<HTMLDivElement>)} {...stylex.props(styles.container)}>
      {children}
    </div>
  )
}

interface StyledHeadingProps extends TextStyleProps {
  level: 1 | 2 | 3 | 4 | 5 | 6
  size: 0 | 1 | 2 | 3 | 4 | 5
  testId: string
}

function StyledHeading({children, level, size, testId, ...rest}: StyledHeadingProps) {
  return (
    <Heading
      {...(rest as Record<string, unknown>)}
      color="inherit"
      data-testid={testId}
      hasCapsize
      level={level}
      xstyle={[styles.heading, HEADING_SIZES[size]]}
    >
      <TextContainer>{children}</TextContainer>
    </Heading>
  )
}

/**
 * Portable Text Input built in style
 */
export const Normal = ({children, ...rest}: TextStyleProps) => (
  <Text
    {...(rest as Record<string, unknown>)}
    as="div"
    color="inherit"
    data-testid="text-style--normal"
    data-ui="Text"
    hasCapsize
    type="body"
  >
    <TextContainer>{children}</TextContainer>
  </Text>
)

/**
 * Styled component for Portable Text 'h1' style
 */
export const Heading1 = (props: TextStyleProps) => (
  <StyledHeading {...props} level={1} size={5} testId="text-style--h1" />
)

/**
 * Styled component for Portable Text 'h2' style
 */
export const Heading2 = (props: TextStyleProps) => (
  <StyledHeading {...props} level={2} size={4} testId="text-style--h2" />
)

/**
 * Styled component for Portable Text 'h3' style
 */
export const Heading3 = (props: TextStyleProps) => (
  <StyledHeading {...props} level={3} size={3} testId="text-style--h3" />
)

/**
 * Styled component for Portable Text 'h4' style
 */
export const Heading4 = (props: TextStyleProps) => (
  <StyledHeading {...props} level={4} size={2} testId="text-style--h4" />
)

/**
 * Styled component for Portable Text 'h5' style
 */
export const Heading5 = (props: TextStyleProps) => (
  <StyledHeading {...props} level={5} size={1} testId="text-style--h5" />
)

/**
 * Styled component for Portable Text 'h6' style
 */
export const Heading6 = (props: TextStyleProps) => (
  <StyledHeading {...props} level={6} size={0} testId="text-style--h6" />
)

/**
 * Styled component for Portable Text 'blockquote' style
 */
export const BlockQuote = ({children, ...rest}: TextStyleProps) => (
  <blockquote
    data-testid="text-style--blockquote"
    {...(rest as BlockQuoteStyleProps)}
    {...stylex.props(styles.blockQuote)}
  >
    <Text as="p" color="inherit" hasCapsize type="body">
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
