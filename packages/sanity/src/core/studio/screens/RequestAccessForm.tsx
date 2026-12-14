import {
  type AccessUser,
  getInitials,
  type RequestAccessLoad,
  type RequestAccessOptions,
  type RequestAccessView,
  useRequestAccessForm,
  useRequestAccessLoad,
} from '@sanity/access-ui'
import {LaunchIcon} from '@sanity/icons/Launch'
import * as stylex from '@stylexjs/stylex'
import {type ReactNode, Suspense} from 'react'

import {Avatar, Box, Button, Card, Flex, Spinner, Text, TextArea, VStack} from '../../../kit'

const styles = stylex.create({
  // v4's `TextArea` does not resize
  note: {resize: 'none'},
})

/** @internal */
export interface RequestAccessFormProps extends RequestAccessOptions {
  /**
   * Called when the user chooses "Sign out". The account footer's sign-out
   * action is only rendered when provided; hosts own the actual sign-out
   * mechanism.
   */
  onSignOut?: () => void
  /** Optional slot rendered above the title, e.g. a resource preview. */
  preview?: ReactNode
  /**
   * Renders an optional action area at the bottom of the card's content, e.g.
   * a navigation CTA. Called with the current view so the action can differ
   * per state (or be omitted for some); return null to render nothing.
   */
  renderAction?: (context: {view: RequestAccessView}) => ReactNode
}

/**
 * The request-access screen: explains that the signed-in account lacks
 * access, lets the user request it with an optional note, and reflects the
 * request lifecycle (pending, denied, expired, over-limit, SSO-enforced).
 *
 * Fetches the caller's existing requests once it is mounted and suspends while
 * loading; an internal `Suspense` boundary renders a spinner, so hosts can
 * mount it directly. Remount with a `key` when `client` or `resourceId` change.
 * The logic is `useRequestAccessLoad` and `useRequestAccessForm` from
 * `@sanity/access-ui`.
 *
 * @internal
 */
export function RequestAccessForm(props: RequestAccessFormProps) {
  const {loadPromise, reload} = useRequestAccessLoad(props)

  return (
    <Card border height="fill" overflow="hidden" radius={3} tone="default">
      <Suspense
        fallback={
          <Flex alignItems="center" height="100%" justifyContent="center" padding={5}>
            <Spinner muted />
          </Flex>
        }
      >
        <RequestAccessFormContent {...props} loadPromise={loadPromise} onRetry={reload} />
      </Suspense>
    </Card>
  )
}

function RequestAccessFormContent(
  props: RequestAccessFormProps & {
    loadPromise: RequestAccessLoad['loadPromise']
    onRetry: () => void
  },
) {
  const {currentUser, onSignOut, preview, renderAction, onRetry} = props
  const {
    state,
    labels,
    titleId,
    resourceType,
    note,
    setNote,
    maxNoteLength,
    isSubmitting,
    submitFailed,
    handleSubmit,
    providerTitle,
  } = useRequestAccessForm(props)

  return (
    <Flex flexDirection="column" height="100%">
      <Flex flexDirection="column" flexBasis="0%" flexGrow={1} gap={4} padding={4}>
        {preview ? (
          <Flex justifyContent="center" padding={2}>
            {preview}
          </Flex>
        ) : null}

        <Text as="h1" id={titleId} size={2} weight="semibold" trim={true}>
          {state.title}
        </Text>

        {state.description !== null ? (
          <Text as="p" muted size={1} trim={true}>
            {state.description}
          </Text>
        ) : null}

        {state.view === 'blocked' || state.view === 'sso-enforced' ? (
          <VStack gap={4}>
            <Card border padding={3} radius={2} role="alert" tone="caution">
              <Text as="p" muted size={1} trim={true} tone="caution">
                {state.message}
              </Text>
            </Card>
            {state.view === 'sso-enforced' && state.redirectUrl ? (
              <Button
                as="a"
                href={state.redirectUrl}
                iconRight={LaunchIcon}
                mode="ghost"
                text={labels.ssoSignInCta}
                width="fill"
              />
            ) : null}
            {state.view === 'blocked' && state.retryable ? (
              <Button mode="ghost" onClick={onRetry} text={labels.retry} width="fill" />
            ) : null}
          </VStack>
        ) : null}

        {state.view === 'form' ? (
          <VStack as="form" aria-labelledby={titleId} onSubmit={handleSubmit} gap={4}>
            <Text as="p" size={1} trim={true}>
              {state.expired
                ? labels.expiredMessage
                : resourceType === 'organization'
                  ? labels.promptOrganization
                  : labels.promptProject}
            </Text>
            <VStack gap={2}>
              <TextArea
                aria-label={labels.noteAriaLabel}
                disabled={isSubmitting}
                fontSize={1}
                maxLength={maxNoteLength}
                onChange={(event) => setNote(event.currentTarget.value)}
                placeholder={labels.notePlaceholder}
                rows={3}
                value={note}
                xstyle={styles.note}
              />
              <Text align="right" muted size={0} as="div" trim={true}>
                {`${note.length}/${maxNoteLength}`}
              </Text>
            </VStack>
            {submitFailed ? (
              <Card border padding={3} radius={2} role="alert" tone="critical">
                <Text as="p" muted size={1} trim={true} tone="critical">
                  {labels.submitFailedMessage}
                </Text>
              </Card>
            ) : null}
            <Button
              disabled={isSubmitting}
              loading={isSubmitting}
              text={labels.submit}
              type="submit"
              width="fill"
            />
          </VStack>
        ) : null}

        {renderAction?.({view: state.view})}
      </Flex>

      {currentUser ? (
        <AccountFooter
          currentUser={currentUser}
          providerTitle={providerTitle}
          signOutLabel={labels.signOut}
          wrongAccountLabel={labels.wrongAccount}
          onSignOut={onSignOut}
        />
      ) : null}
    </Flex>
  )
}

function AccountFooter(props: {
  currentUser: AccessUser
  providerTitle: string | undefined
  wrongAccountLabel: ReactNode
  signOutLabel: ReactNode
  onSignOut?: () => void
}) {
  const {currentUser, providerTitle, wrongAccountLabel, signOutLabel, onSignOut} = props

  return (
    <Card borderTop padding={3}>
      <Flex alignItems="center" flexDirection="column" gap={3}>
        <Flex alignItems="center" gap={2} justifyContent="center">
          <Avatar initials={getInitials(currentUser)} size={0} src={currentUser.profileImage} />
          <Box>
            <Text muted size={1} truncate={1} as="div" trim={true}>
              {currentUser.email ?? currentUser.name}
              {providerTitle ? ` · ${providerTitle}` : ''}
            </Text>
          </Box>
        </Flex>
        {onSignOut ? (
          <Button fontSize={0} mode="bleed" onClick={onSignOut} padding={2} textWeight="regular">
            <Text muted size={1} as="div" trim={true}>
              {wrongAccountLabel} <strong>{signOutLabel}</strong>
            </Text>
          </Button>
        ) : null}
      </Flex>
    </Card>
  )
}
