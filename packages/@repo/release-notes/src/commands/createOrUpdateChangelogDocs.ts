import {ConventionalGitClient} from '@conventional-changelog/git-client'
import {MONOREPO_ROOT} from '@repo/utils'
import {type SanityClient, ClientError} from '@sanity/client'
import {
  at,
  createIfNotExists,
  insertIfMissing,
  patch,
  SanityEncoder,
  set,
  setIfMissing,
} from '@sanity/mutate'
import {applyPatches} from '@sanity/mutate/_unstable_apply'
import {type Commit} from 'conventional-commits-parser'
import {format} from 'date-fns/format'
import pMap from 'p-map'

import {getClient} from '../client'
import {STUDIO_PLATFORM_DOCUMENT_ID} from '../constants'
import {type PullRequestInfo, type StudioChangelogEntry} from '../types'
import {flattenCallouts} from '../utils/flattenCallouts'
import {getCoAuthors} from '../utils/getCoAuthors'
import {getCommits, getSemverTags} from '../utils/getCommits'
import {getCommitAuthor, getMergedPRForCommit} from '../utils/github'
import {DEFAULT_SOURCE, getSanityDocumentIdsForBaseVersion} from '../utils/ids'
import {isBreakingChange} from '../utils/isBreakingChange'
import {parseRenovateReleaseNotes} from '../utils/parseRenovateReleaseNotes'
import {type NormalizedMarkdownBlock} from '../utils/portabletext-markdown/markdownToPortableText'
import {
  extractReleaseNotesFromPrBody,
  shouldExcludeReleaseNotes,
} from '../utils/pullRequestReleaseNotes'
import {stripPr} from '../utils/stripPrNumber'
import {uploadImages} from '../utils/uploadImages'

export async function createOrUpdateChangelogDocs(args: {
  tentativeVersion?: string
  baseVersion: string
  /** The branch to collect commits from */
  branch?: string
  /** The release line the changelog documents belong to, see {@link DEFAULT_SOURCE} */
  source?: string
  dryRun?: boolean
}) {
  const {tentativeVersion, baseVersion, branch = 'main', source = DEFAULT_SOURCE, dryRun} = args
  const client = getClient()

  // We obfuscate the base version id so we can use in the changelog document ids
  // Without obfuscating, the document id for the changelog document would include the
  // previous (base) version, which would likely be confusing
  const gitClient = new ConventionalGitClient(MONOREPO_ROOT)

  const commits = getCommits(gitClient, await getSemverTags(gitClient), {
    branch,
    releaseCount: 1,
  })
  const allCommits = await toArray(commits)

  const commitsWithPrs = await fetchCommitPrs(allCommits)

  const {releaseId, changelogDocumentId, apiVersionDocId} = getSanityDocumentIdsForBaseVersion(
    baseVersion,
    source,
  )

  await ensureContentRelease(
    client,
    releaseId,
    `Studio release v${tentativeVersion}`,
    `Content release for the upcoming Studio release (tentatively v${tentativeVersion})`,
  )

  const mutations = [
    // make sure the platform document exists
    // this is idempotent and will only create the document if it doesn't already exist
    createIfNotExists({
      _id: STUDIO_PLATFORM_DOCUMENT_ID,
      _type: 'apiPlatform',
      title: 'Sanity Studio',
      npmName: 'sanity',
    }),
    createIfNotExists({
      _id: changelogDocumentId.version,
      _type: 'apiChange',
    }),
    createIfNotExists({
      _id: apiVersionDocId.version,
      _type: 'apiVersion',
    }),
    patch(apiVersionDocId.version, [
      at(
        'platform',
        set({
          _ref: STUDIO_PLATFORM_DOCUMENT_ID,
          _type: 'reference',
        }),
      ),
      at('semver', set(tentativeVersion)),
    ]),
    patch(apiVersionDocId.version, [at('date', set(format(new Date(), 'yyyy-MM-dd')))]),
    patch(changelogDocumentId.version, [
      at('releaseAutomation', setIfMissing({})),
      at('releaseAutomation.tentativeVersion', set(tentativeVersion)),
      at('releaseAutomation.source', set(source)),
      ...(await mergeChangelogBody(client, changelogDocumentId.version, commitsWithPrs, {dryRun})),
      at('publishedAt', set(new Date())),
      at(
        'version',
        set({
          _type: 'reference',
          _ref: apiVersionDocId.published,
        }),
      ),
    ]),
  ]

  if (dryRun) {
    console.log('[DRY RUN] UPDATE CHANGELOG')
    console.log(JSON.stringify(mutations, null, 0))
  } else {
    await client.transaction(SanityEncoder.encodeAll(mutations)).commit()
  }

  return {success: true, changelogDocumentId, apiVersionDocId, commitsWithPrs, releaseId}
}

async function toArray<T>(it: AsyncIterableIterator<T>): Promise<T[]> {
  const result: T[] = []
  for await (const chunk of it) {
    result.push(chunk)
  }
  return result
}

async function mergeChangelogBody(
  client: SanityClient,
  id: string,
  entries: PullRequestInfo[],
  {dryRun}: {dryRun?: boolean},
) {
  const currentDocument = (await client.getDocument(id)) || {}
  const changelogEntryPatches = await pMap(entries, async (entry) =>
    createEntry(client, entry, {dryRun}),
  )
  const updated = applyPatches(
    [at('changelog', setIfMissing([])), ...changelogEntryPatches.flat()],
    currentDocument,
  )

  return [at('changelog', set(updated.changelog.filter(Boolean)))]
}

function createEntry(client: SanityClient, info: PullRequestInfo, {dryRun}: {dryRun?: boolean}) {
  // Always emit an entry, even when GitHub didn't return a PR association or
  // the PR has no body. This keeps the changelog document consistent with the
  // release-PR description table (both should reflect every commit that shipped).
  return getReleaseNotesMutations(client, info, {dryRun})
}

async function getReleaseNotesMutations(
  client: SanityClient,
  {pr, commitAuthor, conventionalCommit}: PullRequestInfo,
  options: {dryRun?: boolean},
) {
  const cleanSubject = pr
    ? stripPr(conventionalCommit.subject || '', pr.number)
    : conventionalCommit.subject || ''

  // get the link to an entry: ;path=changelog%5B_key%3D%3D%22b470e3b5%22%5D.subject/?perspective=rstudio-1000
  const userType = pr?.user?.type?.toLowerCase()
  const isBot = userType === 'bot'

  const releaseNoteBlocks = flattenCallouts(
    pr?.body
      ? isBot
        ? parseRenovateReleaseNotes(pr.body)
        : await extractReleaseNotesFromPrBody(pr.body)
      : [],
  )

  const breaking = isBreakingChange(conventionalCommit)

  // Breaking changes are never auto-excluded based on commit type/scope
  // (e.g. a `chore!:` commit still needs release notes), but an explicit
  // "no release notes" opt-out in the PR description is still respected.
  const excludeReleaseNotes =
    shouldExcludeReleaseNotes(releaseNoteBlocks) ||
    (isBot && releaseNoteBlocks.length === 0) ||
    (!breaking &&
      (conventionalCommit.type === 'chore' ||
        conventionalCommit.type === 'test' ||
        conventionalCommit.scope === 'dev' ||
        conventionalCommit.scope === 'build' ||
        conventionalCommit.scope === 'test'))

  // Prefer the commit's git author over the PR user — when a commit lands on
  // main through someone else's PR (e.g. a rebase-merged integration branch),
  // the PR user is not the person who wrote the change.
  const author = commitAuthor ?? pr?.user ?? undefined

  const entry: StudioChangelogEntry = {
    _type: 'changelogEntry',
    _key: conventionalCommit.hash!.slice(0, 8),
    pr: pr?.number,
    author: author
      ? {
          username: author.login,
          url: author.html_url,
          imageUrl: author.avatar_url,
          type: author.type?.toLowerCase(),
        }
      : undefined,
    authorAssociation: pr?.author_association.toLowerCase(),
    exclude: excludeReleaseNotes,
    breaking,
    subject: cleanSubject,
    header: conventionalCommit.header || '',
    coAuthors: getCoAuthors(conventionalCommit),
    scope: conventionalCommit.scope || undefined,
    hash: conventionalCommit.hash || undefined,
    type: conventionalCommit.type || undefined,
    contents: excludeReleaseNotes
      ? []
      : ((await uploadImages(client, releaseNoteBlocks, {
          dryRun: options.dryRun,
        })) as NormalizedMarkdownBlock[]),
  }

  return [at('changelog', insertIfMissing(entry, 'before', 0))]
}

async function ensureContentRelease(
  client: SanityClient,
  id: string,
  title: string,
  description: string,
) {
  const created = await client.releases
    .create({
      releaseId: id,
    })
    .then(
      () => true,
      (err: unknown) => {
        if (
          err instanceof ClientError &&
          err.statusCode === 409 &&
          err.response?.body?.error?.type === 'documentAlreadyExistsError'
        ) {
          return false
        }
        throw err
      },
    )

  await client.releases.edit({
    releaseId: id,
    patch: {
      set: {
        'metadata.title': title,
        'metadata.description': description,
      },
    },
  })

  return {created}
}

async function fetchCommitPrs(commits: Commit[]): Promise<PullRequestInfo[]> {
  return pMap(
    commits,
    async (commit) => {
      const [pr, commitAuthor] = await Promise.all([
        getMergedPRForCommit('sanity-io', 'sanity', commit.hash!, commit.header ?? undefined),
        getCommitAuthor('sanity-io', 'sanity', commit.hash!),
      ])
      return {conventionalCommit: commit, pr, commitAuthor}
    },
    {concurrency: 4},
  )
}
