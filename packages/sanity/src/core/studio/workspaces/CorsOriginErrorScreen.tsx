/* eslint-disable i18next/no-literal-string,@sanity/i18n/no-attribute-string-literals */
import {Grid} from '@astryxdesign/core/Grid'
import {Heading} from '@astryxdesign/core/Heading'
import {HStack} from '@astryxdesign/core/HStack'
import {Text} from '@astryxdesign/core/Text'
import {VStack} from '@astryxdesign/core/VStack'
import {media, primitives} from '@repo/eval-sanity-theme/astryx/tokens.stylex.ts'
import {LaunchIcon} from '@sanity/icons/Launch'
import * as stylex from '@stylexjs/stylex'
import {type ReactNode, useMemo} from 'react'

import {Button} from '../../../ui-components/button/Button'
import {StudioCard} from '../../astryx'
import {isProd} from '../../environment'

const CORS_DOCS_URL = 'https://www.sanity.io/docs/cors'
const STUDIO_REGISTRATION_DOCS_URL = 'https://www.sanity.io/docs/dashboard/dashboard-configure'

interface CorsOriginErrorScreenProps {
  projectId?: string
  isStaging: boolean
  /**
   * The project ID of the first workspace in the Studio config.
   * Used to show the "Register Studio" option when it matches the CORS error's project ID.
   */
  primaryProjectId?: string
  /**
   * The origin to register / add as a CORS entry. Passed in (rather than
   * read from `window` here) so the screen stays pure — the live flow
   * passes `window.location.origin`, and the error playground can preview
   * the screen for other origins (e.g. a custom domain, which shows the
   * "Register Studio" option that a localhost dev origin does not).
   */
  origin: string
  /**
   * Mirrors `/check/cors`'s `result.allowed` — whether the origin is in
   * the project's CORS allowlist.
   */
  allowed?: boolean
  /**
   * Mirrors `/check/cors`'s `result.withCredentials` — whether the
   * allowlist entry permits credentialed requests. When `allowed: true`
   * and `withCredentials: false`, the screen shows the "re-add with
   * credentials" branch.
   */
  withCredentials?: boolean
}

const styles = stylex.create({
  screen: {height: '100%'},
  centered: {
    boxSizing: 'border-box',
    minHeight: '100vh',
    padding: primitives['--sanity-space-4'],
  },
  content: {
    maxWidth: 640,
    paddingBottom: primitives['--sanity-space-5'],
    width: '100%',
  },
  helpLink: {
    alignItems: 'center',
    color: 'var(--card-link-fg-color)',
    display: 'inline-flex',
    gap: '0.25em',
    textDecoration: 'none',
  },
  singleColumn: {gridTemplateColumns: 'repeat(1, minmax(0, 1fr))'},
  twoColumns: {
    gridTemplateColumns: {
      default: 'repeat(1, minmax(0, 1fr))',
      [media.media1]: 'repeat(2, minmax(0, 1fr))',
    },
  },
  optionBody: {flexBasis: '0%', flexGrow: 1},
})

// Mirror of the manage-side validation for registering a Studio host. If
// the user's origin would be rejected by the registration form, we hide
// the "Register Studio" option so they don't get sent to a page where the
// form fails silently. Keep in sync with the Manage validator.
const STUDIO_HOST_PATTERN = /^(https?:\/\/)?[\w-]+(\.[\w-]+)+([/?#].*)?$/
const STUDIO_HOST_DENYLIST = ['127.0.0.1', '0.0.0.0']

interface DocsHelpLinkProps {
  children: ReactNode
  href: string
  testId: string
}

function DocsHelpLink(props: DocsHelpLinkProps) {
  const {children, href, testId} = props
  return (
    <Text type="supporting" as="div" hasCapsize>
      <a
        data-testid={testId}
        href={href}
        rel="noopener noreferrer"
        target="_blank"
        {...stylex.props(styles.helpLink)}
      >
        {children}
      </a>
    </Text>
  )
}

function canRegisterStudioForOrigin(origin: string): boolean {
  // The registration form takes the URL the user types in, but here we
  // already have window.location.origin. Strip the protocol to match the
  // denylist (which contains bare IPs).
  const withoutProtocol = origin.replace(/^https?:\/\//, '')
  // Strip port for the denylist check too — "127.0.0.1:3333" should still
  // match the "127.0.0.1" denylist entry.
  const host = withoutProtocol.split(/[:/?#]/, 1)[0]
  if (STUDIO_HOST_DENYLIST.includes(host)) return false
  return STUDIO_HOST_PATTERN.test(origin)
}

/** @internal */
export function CorsOriginErrorScreen(props: CorsOriginErrorScreenProps) {
  const {projectId, isStaging, primaryProjectId, allowed, withCredentials, origin} = props

  // Show register option only if:
  //   1. the first workspace's projectId matches the CORS error's projectId
  //      (so we know the user actually owns this project), AND
  //   2. the current origin is registerable per the Manage validator —
  //      otherwise we'd send the user to a form they can't submit.
  const showRegisterOption =
    Boolean(primaryProjectId && projectId && primaryProjectId === projectId) &&
    canRegisterStudioForOrigin(origin)
  const manageBaseUrl = isStaging ? 'https://sanity.work' : 'https://sanity.io'

  const corsUrl = useMemo(() => {
    const url = new URL(`/manage/project/${projectId}/api`, manageBaseUrl)
    url.searchParams.set('cors', 'add')
    url.searchParams.set('origin', origin)
    url.searchParams.set('credentials', '')

    return url.toString()
  }, [manageBaseUrl, origin, projectId])

  const registerUrl = useMemo(() => {
    const url = new URL(`/manage/project/${projectId}/studios`, manageBaseUrl)
    url.searchParams.set('studio', 'add')
    url.searchParams.set('origin', origin)
    return url.toString()
  }, [manageBaseUrl, origin, projectId])

  // The origin already has a CORS entry, just without credentials. CORS
  // entries can't be edited in Manage — the user has to remove the old
  // entry and re-add it with credentials enabled. The "add" deeplink
  // pre-fills the origin + credentials so it's a one-click re-add after
  // the manual delete.
  const reAddCorsUrl = useMemo(() => {
    const url = new URL(`/manage/project/${projectId}/api`, manageBaseUrl)
    url.searchParams.set('cors', 'add')
    url.searchParams.set('origin', origin)
    url.searchParams.set('credentials', '1')
    return url.toString()
  }, [manageBaseUrl, origin, projectId])

  if (allowed && !withCredentials) {
    return (
      <StudioCard
        data-testid="studio-error-screen"
        data-error="CORS credentials disabled"
        xstyle={styles.screen}
      >
        <HStack align="center" justify="center" xstyle={styles.centered}>
          <div {...stylex.props(styles.content)}>
            <VStack gap={8}>
              <Heading level={1} hasCapsize>
                Enable credentials for this Studio
              </Heading>

              <Text color="secondary" as="div" hasCapsize>
                This origin is registered with your project, but the existing CORS entry
                doesn&apos;t allow credentialed requests. The Studio needs them for login, drafts,
                and mutations. CORS entries can&apos;t be edited, so remove the existing entry for
                this origin, then re-add it with credentials.
              </Text>

              <HStack>
                <Button
                  as="a"
                  href={reAddCorsUrl}
                  iconRight={LaunchIcon}
                  rel="noopener noreferrer"
                  size="large"
                  target="_blank"
                  text="Re-add CORS origin with credentials"
                />
              </HStack>

              <HStack justify="end">
                <DocsHelpLink href={CORS_DOCS_URL} testId="cors-docs-link">
                  Need help with CORS? &rarr;
                </DocsHelpLink>
              </HStack>
            </VStack>
          </div>
        </HStack>
      </StudioCard>
    )
  }

  return (
    <StudioCard
      data-testid="studio-error-screen"
      data-error="CORS origin error"
      xstyle={styles.screen}
    >
      <HStack align="center" justify="center" xstyle={styles.centered}>
        <div {...stylex.props(styles.content)}>
          <VStack gap={8}>
            <Heading level={1} hasCapsize>
              Connect this Studio to your project
            </Heading>
            <Text color="secondary" as="div" hasCapsize>
              This Studio isn&apos;t connected to your project yet. Pick an option below to connect
              it.
            </Text>
            <Grid
              columnGap={5}
              rowGap={3}
              xstyle={showRegisterOption ? styles.twoColumns : styles.singleColumn}
            >
              {/* Register Studio Option */}
              {showRegisterOption && (
                <StudioCard border padding={4} radius={4}>
                  <VStack gap={5} height="100%">
                    <VStack gap={5} xstyle={styles.optionBody}>
                      <Text weight="medium" as="div" hasCapsize>
                        Register Studio
                      </Text>
                      {isProd && (
                        <Text type="supporting" weight="medium" as="div" hasCapsize>
                          Recommended for production and editor-facing deploys.
                        </Text>
                      )}
                      <Text type="supporting" color="secondary" as="div" hasCapsize>
                        Adds a CORS origin for this URL and registers the Studio so it can sync its
                        schema and manifest with the project. Required for schema-aware search,
                        Content Agent, and other features that read the deployed schema.
                      </Text>
                    </VStack>
                    <Button
                      as="a"
                      href={registerUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      size="large"
                      text="Register Studio"
                      width="fill"
                    />
                  </VStack>
                </StudioCard>
              )}

              {/* Add CORS origin */}
              <StudioCard border padding={4} radius={4}>
                <VStack gap={5} height="100%">
                  <VStack gap={5} xstyle={styles.optionBody}>
                    <Text weight="medium" as="div" hasCapsize>
                      Add CORS origin
                    </Text>

                    <Text type="supporting" color="secondary" as="div" hasCapsize>
                      For URLs that don&apos;t need schema syncing or other registered-Studio
                      features (localhost, preview deploys, and other one-off origins).
                    </Text>
                  </VStack>

                  <Button
                    as="a"
                    href={corsUrl}
                    iconRight={LaunchIcon}
                    target="_blank"
                    rel="noopener noreferrer"
                    text="Add CORS origin"
                    mode="ghost"
                    size="large"
                    width="fill"
                  />
                </VStack>
              </StudioCard>
            </Grid>
            <HStack gap={5} justify="end" wrap="wrap">
              <DocsHelpLink
                href={STUDIO_REGISTRATION_DOCS_URL}
                testId="studio-registration-docs-link"
              >
                Learn about Studio registration &rarr;
              </DocsHelpLink>
              <DocsHelpLink href={CORS_DOCS_URL} testId="cors-docs-link">
                Learn about CORS &rarr;
              </DocsHelpLink>
            </HStack>
          </VStack>
        </div>
      </HStack>
    </StudioCard>
  )
}
