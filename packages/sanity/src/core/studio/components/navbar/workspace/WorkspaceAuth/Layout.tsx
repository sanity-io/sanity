import {Heading} from '@astryxdesign/core/Heading'
import {HStack} from '@astryxdesign/core/HStack'
import {Link} from '@astryxdesign/core/Link'
import {Text} from '@astryxdesign/core/Text'
import {VStack} from '@astryxdesign/core/VStack'
import {primitives} from '@repo/eval-sanity-theme/astryx/tokens.stylex.ts'
import {SanityLogo} from '@sanity/logos'
import * as stylex from '@stylexjs/stylex'
import {Fragment, type ReactNode} from 'react'

import {StudioCard, usePrefersDark} from '../../../../../astryx'
import {layoutStyles} from '../../layoutStyles'

const styles = stylex.create({
  root: {
    gap: primitives['--sanity-space-6'],
  },
  heading: {
    fontSize: primitives['--sanity-font-heading-1-font-size'],
    lineHeight: primitives['--sanity-font-heading-1-line-height'],
  },
  footer: {
    paddingBlockEnd: primitives['--sanity-space-4'],
  },
  // The logo is as tall as the icon of a size 3 text, and its box is pulled in by half a line
  logo: {
    display: 'flex',
    flexShrink: 0,
    fontSize: primitives['--sanity-font-text-3-icon-size'],
    margin: '-0.5rem',
  },
  footerLink: {
    color: 'inherit',
  },
})

const LINKS = [
  {
    url: 'https://snty.link/community',
    i18nKey: 'workspaces.community-title',
    title: 'Community',
  },
  {
    url: 'https://www.sanity.io/docs',
    i18nKey: 'workspaces.docs-title',
    title: 'Docs',
  },
  {
    url: 'https://www.sanity.io/legal/privacy',
    i18nKey: 'workspaces.privacy-title',
    title: 'Privacy',
  },
  {
    url: 'https://www.sanity.io',
    i18nKey: 'workspaces.sanity-io-title',
    title: 'sanity.io',
  },
]

interface LayoutProps {
  header?: ReactNode
  children: ReactNode
  footer?: ReactNode
}

export function Layout(props: LayoutProps) {
  const {children, footer, header} = props
  const prefersDark = usePrefersDark()

  return (
    <VStack xstyle={[layoutStyles.shrinkable, styles.root]}>
      <StudioCard border radius={3} overflow="auto">
        <VStack xstyle={layoutStyles.shrinkable}>
          {typeof header === 'object' && <div>{header}</div>}
          {typeof header === 'string' && (
            <VStack paddingBlock={5} xstyle={layoutStyles.shrinkable}>
              <Heading hasCapsize justify="center" level={1} xstyle={styles.heading}>
                {header}
              </Heading>
            </VStack>
          )}

          <VStack paddingInline={1} xstyle={layoutStyles.shrinkable}>
            <StudioCard borderBottom={Boolean(footer)} borderTop={Boolean(header)}>
              {children}
            </StudioCard>
          </VStack>

          {footer && <div>{footer}</div>}
        </VStack>
      </StudioCard>

      <VStack
        align="center"
        gap={5}
        justify="center"
        xstyle={[layoutStyles.shrinkable, styles.footer]}
      >
        <span {...stylex.props(styles.logo)}>
          <SanityLogo dark={prefersDark} />
        </span>

        <HStack align="center" gap={2} xstyle={layoutStyles.shrinkable}>
          {LINKS.map((link, index) => (
            <Fragment key={link.title}>
              <Text as="div" color="secondary" hasCapsize type="supporting">
                <Link
                  color="inherit"
                  href={link.url}
                  rel="noopener noreferrer"
                  target="_blank"
                  type="inherit"
                  xstyle={styles.footerLink}
                >
                  {link.title}
                </Link>
              </Text>

              {index < LINKS.length - 1 && (
                <Text as="div" color="secondary" hasCapsize type="supporting">
                  •
                </Text>
              )}
            </Fragment>
          ))}
        </HStack>
      </VStack>
    </VStack>
  )
}
