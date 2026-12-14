import {Badge} from '@astryxdesign/core/Badge'
import {Button} from '@astryxdesign/core/Button'
import {Card} from '@astryxdesign/core/Card'
import {Dialog, DialogHeader} from '@astryxdesign/core/Dialog'
import {HStack} from '@astryxdesign/core/HStack'
import {Icon} from '@astryxdesign/core/Icon'
import {Link} from '@astryxdesign/core/Link'
import {Text} from '@astryxdesign/core/Text'
import {VStack} from '@astryxdesign/core/VStack'
import {ArrowLeftIcon} from '@sanity/icons/ArrowLeft'
import {TrashIcon} from '@sanity/icons/Trash'
import * as stylex from '@stylexjs/stylex'
import {useCallback, useEffect, useMemo, useRef, useState} from 'react'
import {useObservable} from 'react-rx'
import {catchError, map, of} from 'rxjs'
import {type SanityClient, useDocumentStore} from 'sanity'

import {CARD_VARIANT} from '../../ui/tones'
import {type RadarToast, useToast} from '../../ui/useToast'
import {commitUrl, compareUrl} from '../trends/links'
import {
  type BisectCommit,
  buildChain,
  buildTimeline,
  chainErrorCopy,
  deriveBisectState,
  type Mark,
  releasesContaining,
  type Verdict,
} from './bisect'
import {BISECT_SESSION_QUERY, type SessionDocument, type TagSlice} from './data'
import {
  appendMark,
  createSession,
  deleteSession,
  type ResultAnnotations,
  setResult,
  undoMark,
  updateResult,
} from './sessions'
import {isSeverity} from './severity'
import {pluralize} from './text'
import {Timeline} from './Timeline'

interface LiveState {
  session: SessionDocument | null | undefined
  error: string | null
}

const styles = stylex.create({
  page: {boxSizing: 'border-box', height: '100%', overflowY: 'auto'},
  container: {marginInline: 'auto', maxWidth: 'var(--sanity-container-2)', width: '100%'},
  grow: {flex: '1 1 0%', minWidth: 0},
})

/** Error-toast curry, hoisted so the persist effect and the handlers share it. */
function toastError(toast: RadarToast, title: string) {
  return (err: unknown) =>
    toast.push({
      status: 'error',
      title,
      description: err instanceof Error ? err.message : String(err),
    })
}

/**
 * The stepper for one bisect session. All state is derived live from the
 * session's marks and the commit chain — `result` on the document is only
 * denormalized bookkeeping for the list view, written in the same patch as
 * the converging mark (and cleared by undo).
 */
export function SessionView(props: {
  sessionId: string
  commitsBySha: Map<string, BisectCommit>
  /** `null` while the tags query is loading (or after it errored) — the
   * distinction matters: releases-only sessions derive their candidate set
   * from the tags, and an empty set would spuriously converge. */
  tags: TagSlice[] | null
  /** Commits/tags query failure, surfaced here since both feed this view. */
  dataError?: string | null
  client: SanityClient
  userName: string
  onBack: () => void
  onOpenSession: (id: string) => void
}) {
  const {sessionId, commitsBySha, tags, dataError, client, userName, onBack, onOpenSession} = props
  const documentStore = useDocumentStore()
  const toast = useToast()
  const [confirmingDelete, setConfirmingDelete] = useState(false)
  const [deleting, setDeleting] = useState(false)

  const live$ = useMemo(
    () =>
      documentStore
        .listenQuery(BISECT_SESSION_QUERY, {id: sessionId}, {tag: 'metrics.bisect.session'})
        .pipe(
          map((result): LiveState => ({session: result as SessionDocument | null, error: null})),
          catchError((error: unknown) =>
            of<LiveState>({
              session: undefined,
              error: error instanceof Error ? error.message : String(error),
            }),
          ),
        ),
    [documentStore, sessionId],
  )
  const live = useObservable(live$, {session: undefined, error: null})
  const session = live.session

  const goodSha = session?.good?.sha
  const badSha = session?.bad?.sha
  const chainResult = useMemo(() => {
    if (!goodSha || !badSha || commitsBySha.size === 0) return null
    return buildChain(commitsBySha, goodSha, badSha)
  }, [commitsBySha, goodSha, badSha])

  const marks: (Mark & {_key: string})[] = useMemo(
    () =>
      (session?.marks ?? [])
        .filter(
          (mark) => mark.verdict === 'good' || mark.verdict === 'bad' || mark.verdict === 'skip',
        )
        .map((mark) => ({_key: mark._key, sha: mark.sha, verdict: mark.verdict as Verdict})),
    [session?.marks],
  )

  // Release tag lookup: sha → npm version ("v6.10.1" → "6.10.1")
  const versionBySha = useMemo(
    () => new Map((tags ?? []).map((tag) => [tag.sha, tag.tag.replace(/^v/, '')])),
    [tags],
  )
  const releasesOnly = Boolean(session?.releasesOnly)
  const reproPath = session?.reproPath ?? undefined
  // `null` = can't derive yet: a releases-only session must wait for the tags
  // to load. An empty candidate set is NOT "unrestricted" to the engine — it
  // is "nothing testable", which would derive a spurious `converged` and the
  // persist effect below would write a false verdict onto the document.
  const bisectOptions = useMemo(
    () => (releasesOnly ? (tags ? {candidateShas: new Set(versionBySha.keys())} : null) : {}),
    [releasesOnly, tags, versionBySha],
  )

  const state = useMemo(
    () =>
      chainResult?.ok && bisectOptions
        ? deriveBisectState(chainResult.chain, marks, bisectOptions)
        : null,
    [chainResult, marks, bisectOptions],
  )

  const timeline = useMemo(
    () =>
      chainResult?.ok && bisectOptions
        ? buildTimeline(chainResult.chain, marks, bisectOptions)
        : [],
    [chainResult, marks, bisectOptions],
  )

  // Releases containing a commit: the timeline asks for whichever commit it
  // puts a test card on (the proposed step, or one picked out of turn), and
  // the culprit's list is memoized here for the verdict card
  const releasesFor = useCallback(
    (sha: string) => releasesContaining(commitsBySha, tags ?? [], sha),
    [commitsBySha, tags],
  )
  const firstBadSha = state?.kind === 'converged' ? state.firstBad.sha : undefined
  const releases = useMemo(
    () => (firstBadSha ? releasesFor(firstBadSha) : []),
    [firstBadSha, releasesFor],
  )

  const onError = (title: string) => toastError(toast, title)

  // Annotations are this session's own: a parent and its refinement may
  // both rate the same regression, and the overview and the Releases tool
  // show the union of the chain (sessionChains.ts)
  const annotate = (patch: ResultAnnotations) =>
    updateResult(client, sessionId, patch).catch(onError('Could not save annotation'))

  // Sessions can be converged FROM BIRTH (adjacent endpoints, a drill-down
  // over an untestable range) — no converging mark ever fires, so appendMark
  // never persists the verdict and the sessions list would show them as
  // forever-active. A deliberate effect-driven write, guarded on the document
  // lacking a result so the realtime echo terminates it; a concurrent
  // duplicate is an idempotent set.
  // Deliberately NO mirror-image auto-clear when the derived state is active
  // while a result is stored. Marks are the source of truth and every mark
  // patch already keeps `result` in sync atomically (appendMark sets or
  // unsets it, undoMark unsets it), so a contradicting concurrent mark never
  // leaves a stale verdict. The only other way the two can disagree is the
  // dataset catching up — a suspect's `testStudioUrl` lands one sync late and
  // becomes testable — and there the concluded verdict (with its annotations
  // and regression pin) must stand until a human's mark says otherwise.
  const hasStoredResult = Boolean(session?.result?.firstBadSha)
  useEffect(() => {
    if (!session || !state) return
    if (state.kind === 'converged' && !hasStoredResult) {
      void setResult(client, sessionId, {
        firstBadSha: state.firstBad.sha,
        lastGoodSha: state.lastGood.sha,
        suspectShas: state.suspects.map((suspect) => suspect.sha),
      }).catch(toastError(toast, 'Could not store the verdict'))
    }
  }, [state, session, hasStoredResult, client, sessionId, toast])

  const mark = (sha: string, verdict: Verdict) => {
    if (!chainResult?.ok || !bisectOptions) return
    // Detect convergence with the new mark included, so the denormalized
    // result lands in the same patch as the mark that concluded the run —
    // and a non-converging mark clears any (now possibly stale) result
    const nextState = deriveBisectState(
      chainResult.chain,
      [...marks, {sha, verdict}],
      bisectOptions,
    )
    const result =
      nextState.kind === 'converged'
        ? {
            firstBadSha: nextState.firstBad.sha,
            lastGoodSha: nextState.lastGood.sha,
            suspectShas: nextState.suspects.map((suspect) => suspect.sha),
          }
        : undefined
    appendMark(client, sessionId, {sha, verdict, markedBy: userName}, result).catch(
      onError('Could not save mark'),
    )
  }

  const undo = () => {
    const last = marks.at(-1)
    if (last) undoMark(client, sessionId, last._key).catch(onError('Could not undo mark'))
  }

  // On failure the confirm dialog stays open, so the toast lands next to a
  // retryable Delete button
  const removeSession = () => {
    setDeleting(true)
    deleteSession(client, sessionId)
      .then(() => {
        setConfirmingDelete(false)
        onBack()
      })
      .catch((err: unknown) => {
        setDeleting(false)
        onError('Could not delete session')(err)
      })
  }

  // Drill-down from a releases-only verdict: a fresh commit-granular session
  // over exactly the suspect range. Ref-guarded rather than disabling the
  // (deeply nested) button: a repeat click during the round-trip would
  // otherwise create a duplicate session.
  const continuePending = useRef(false)
  const continueBisect = () => {
    if (state?.kind !== 'converged' || continuePending.current) return
    continuePending.current = true
    const label = (sha: string) => {
      const version = versionBySha.get(sha)
      return version ? {sha, label: `v${version}`} : {sha}
    }
    // Linked to this session: the two are one regression (sessionChains.ts),
    // and the issue text travels along
    createSession(client, {
      good: label(state.lastGood.sha),
      bad: label(state.firstBad.sha),
      reproPath,
      description: session?.description ?? undefined,
      refines: sessionId,
      createdBy: userName,
    })
      .then(onOpenSession)
      .catch(onError('Could not create session'))
      .finally(() => {
        continuePending.current = false
      })
  }

  return (
    <VStack padding={5} xstyle={styles.page}>
      <VStack gap={5} xstyle={styles.container}>
        <HStack align="center" gap={3}>
          <Button
            variant="ghost"
            icon={<Icon icon={ArrowLeftIcon} />}
            label="Sessions"
            onClick={onBack}
          />
          <div {...stylex.props(styles.grow)}>
            <VStack gap={2}>
              <Text weight="semibold" as="div">
                {session?.description || session?.title || 'Bisect session'}
              </Text>
              {session?.description && (
                <Text type="supporting" color="secondary" as="div">
                  {session.title ?? sessionId}
                </Text>
              )}
              {reproPath && (
                <Text size="xsm" color="secondary" maxLines={1} as="div">
                  Preview builds open at <code>{reproPath}</code>
                </Text>
              )}
              {/* A refinement and its parent are one regression; say so
                  both ways so neither reads as a duplicate */}
              {session?.refines && (
                <Text size="xsm" color="secondary" as="div">
                  Narrows down{' '}
                  <Link
                    href={`?session=${encodeURIComponent(session.refines._id)}`}
                    onClick={(event) => {
                      event.preventDefault()
                      onOpenSession(session.refines!._id)
                    }}
                    type="inherit"
                  >
                    {session.refines.title ?? session.refines._id}
                  </Link>{' '}
                  — counted as one regression
                </Text>
              )}
              {session && session.refinedBy.length > 0 && (
                <Text size="xsm" color="secondary" as="div">
                  Narrowed down by{' '}
                  {session.refinedBy.map((child, index) => (
                    <span key={child._id}>
                      {index > 0 && ', '}
                      <Link
                        href={`?session=${encodeURIComponent(child._id)}`}
                        onClick={(event) => {
                          event.preventDefault()
                          onOpenSession(child._id)
                        }}
                        type="inherit"
                      >
                        {child.title ?? child._id}
                      </Link>
                    </span>
                  ))}{' '}
                  — counted as one regression
                </Text>
              )}
            </VStack>
          </div>
          {session && (
            <Button
              variant="destructive"
              icon={<Icon icon={TrashIcon} />}
              label="Delete session"
              onClick={() => setConfirmingDelete(true)}
            />
          )}
        </HStack>

        {dataError && (
          <Card padding={5} variant={CARD_VARIANT.critical}>
            <Text type="supporting" as="div">
              Failed to load: {dataError}
            </Text>
          </Card>
        )}
        {live.error && (
          <Card padding={5} variant={CARD_VARIANT.critical}>
            <Text type="supporting" as="div">
              Failed to load session: {live.error}
            </Text>
          </Card>
        )}
        {!live.error && session === undefined && (
          <Text type="supporting" color="secondary" as="div">
            Loading…
          </Text>
        )}
        {session === null && (
          <Card padding={5} variant={CARD_VARIANT.caution}>
            <Text type="supporting" as="div">
              This session no longer exists.
            </Text>
          </Card>
        )}
        {session && !dataError && !chainResult && (
          <Text type="supporting" color="secondary" as="div">
            Loading commit history…
          </Text>
        )}
        {session && !dataError && chainResult?.ok && !bisectOptions && (
          <Text type="supporting" color="secondary" as="div">
            Loading release tags…
          </Text>
        )}

        {session && chainResult && !chainResult.ok && (
          <Card padding={5} variant={CARD_VARIANT.caution}>
            <Text type="supporting" as="div">
              {chainErrorCopy(
                chainResult.reason,
                session.good?.label ?? session.good?.sha?.slice(0, 7) ?? 'unknown',
                session.bad?.label ?? session.bad?.sha?.slice(0, 7) ?? 'unknown',
              )}{' '}
              The session is kept as a record.
            </Text>
          </Card>
        )}

        {state?.kind === 'inconsistent' && (
          <Card padding={5} variant={CARD_VARIANT.caution}>
            {/* The timeline (and its undo control) doesn't render for an
                inconsistent session, so the resolution the copy asks for has
                to be offered right here. Undo peels the newest mark; repeat
                until the conflicting one is gone. */}
            <HStack align="center" gap={3}>
              <div {...stylex.props(styles.grow)}>
                <Text type="supporting" as="div">
                  Conflicting marks: <code>{state.goodMarkSha.slice(0, 10)}</code> is marked good
                  but is newer than bad-marked <code>{state.badMarkSha.slice(0, 10)}</code>. Undo a
                  mark to resolve.
                </Text>
              </div>
              {marks.length > 0 && (
                <Button variant="secondary" label="Undo last mark" onClick={undo} />
              )}
            </HStack>
          </Card>
        )}

        {state?.kind === 'active' && <RangeStatus state={state} releasesOnly={releasesOnly} />}
        {timeline.length > 0 && (
          <Timeline
            entries={timeline}
            onMark={mark}
            onUndo={marks.length > 0 ? undo : undefined}
            stepsLeft={state?.kind === 'active' ? state.stepsLeft : undefined}
            releasesFor={releasesFor}
            versionBySha={versionBySha}
            reproPath={reproPath}
            converged={
              state?.kind === 'converged'
                ? {
                    state,
                    releases,
                    releasesOnly,
                    annotations: {
                      regression: session?.result?.regression ?? undefined,
                      description: session?.description ?? undefined,
                      note: session?.result?.note ?? undefined,
                      severity: isSeverity(session?.result?.severity)
                        ? session.result.severity
                        : undefined,
                      linearIssue: session?.result?.linearIssue ?? undefined,
                    },
                    onAnnotate: annotate,
                    onContinue: releasesOnly ? continueBisect : undefined,
                  }
                : undefined
            }
          />
        )}
      </VStack>

      {confirmingDelete && (
        <Dialog
          isOpen
          id="bisect-delete-session"
          width="var(--sanity-container-0)"
          onOpenChange={(isOpen) => {
            if (!isOpen) setConfirmingDelete(false)
          }}
        >
          <DialogHeader title="Delete session" onOpenChange={() => setConfirmingDelete(false)} />
          <VStack gap={5}>
            <Text type="supporting" as="div">
              Delete “{session?.title ?? sessionId}”? The session, its marks log, and any verdict
              (including a regression pinned on a release) are permanently removed.
            </Text>
            <HStack gap={2} justify="end">
              <Button
                variant="secondary"
                label="Cancel"
                onClick={() => setConfirmingDelete(false)}
              />
              <Button
                variant="destructive"
                label={deleting ? 'Deleting…' : 'Delete'}
                isDisabled={deleting}
                onClick={removeSession}
              />
            </HStack>
          </VStack>
        </Dialog>
      )}
    </VStack>
  )
}

/** Where the search stands — rendered as the timeline's preamble. */
function RangeStatus(props: {
  state: Extract<ReturnType<typeof deriveBisectState>, {kind: 'active'}>
  releasesOnly?: boolean
}) {
  const {state, releasesOnly} = props
  return (
    <VStack gap={3}>
      <HStack align="center" gap={2} wrap="wrap">
        <Text type="supporting" color="secondary" as="div">
          The bad commit is between
        </Text>
        <Badge
          variant="success"
          label={
            <Link
              href={commitUrl(state.goodBound.sha)}
              isExternalLink
              type="inherit"
              color="inherit"
            >
              good {state.goodBound.sha.slice(0, 7)}
            </Link>
          }
        />
        <Text type="supporting" color="secondary" as="div">
          and
        </Text>
        <Badge
          variant="error"
          label={
            <Link
              href={commitUrl(state.badBound.sha)}
              isExternalLink
              type="inherit"
              color="inherit"
            >
              bad {state.badBound.sha.slice(0, 7)}
            </Link>
          }
        />
        <Text type="supporting" color="secondary" as="div">
          —{' '}
          <Link
            href={compareUrl(state.goodBound.sha, state.badBound.sha)}
            isExternalLink
            type="inherit"
          >
            {pluralize(state.unknownCount, 'commit')} in range
          </Link>
          , about {pluralize(state.stepsLeft, 'commit')} left to test.
        </Text>
      </HStack>
      {releasesOnly ? (
        <Text type="supporting" color="secondary" as="div">
          Bisecting released versions only — {pluralize(state.testableCount, 'release')} left to
          test in the range; the commits between releases are reported as suspects at the end.
        </Text>
      ) : (
        state.unknownCount > state.testableCount && (
          <Text type="supporting" color="secondary" as="div">
            {state.unknownCount - state.testableCount} of these have no preview build (or were
            skipped) and can't be tested directly — if the range narrows down to them, they're
            reported as suspects.
          </Text>
        )
      )}
    </VStack>
  )
}
