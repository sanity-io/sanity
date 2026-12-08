#!/usr/bin/env -S pnpm tsx
import {object, or} from '@optique/core/constructs'
import {message, type Message} from '@optique/core/message'
import {optional, withDefault} from '@optique/core/modifiers'
import {command, constant, negatableFlag, option} from '@optique/core/primitives'
import {choice, integer, string} from '@optique/core/valueparser'
import {run} from '@optique/run'
import {readEnv} from '@repo/utils'
import {type DraftId, type PublishedId, type VersionId} from '@sanity/id-utils'
import {type Commit, type CommitBase, type CommitMeta} from 'conventional-commits-parser'
import {type pMapSkip} from 'p-map'

import {bump} from '../src/commands/bump'
import {commentPrAfterMerge} from '../src/commands/commentPrAfterMerge'
import {createOrUpdateChangelogDocs} from '../src/commands/createOrUpdateChangelogDocs'
import {draftReleaseNotes} from '../src/commands/draftReleaseNotes'
import {publishReleases} from '../src/commands/publishReleases'
import {writeChangelogFiles} from '../src/commands/writeChangelogFiles'
import {writeCommitCheck} from '../src/commands/writeCommitCheck'
import {writePrChecks} from '../src/commands/writePrChecks'
import {type CommitAuthor, type KnownEnvVar, type PullRequest} from '../src/types'
import {DEFAULT_SOURCE} from '../src/utils/ids'
import {isBreakingChange} from '../src/utils/isBreakingChange'
import {stripPr} from '../src/utils/stripPrNumber'

function getAdminStudioUrl(): string {
  return readEnv<KnownEnvVar>('RELEASE_NOTES_ADMIN_STUDIO_URL')
}

const dryRun = (description: Message) => option('--dry-run', {description})
const currentBaseVersion = option('--base-version', string(), {
  description: message`Current base version. E.g. the current version in package.json`,
})
// A maintenance branch passes its own source (e.g. studio-v6), so its changelog documents and
// content release never collide with those of a release from main
const source = withDefault(
  option('--source', string(), {
    description: message`Release line the changelog documents belong to. Must be the same for every command of one release.`,
  }),
  DEFAULT_SOURCE,
)
const distTag = withDefault(
  option('--dist-tag', string(), {
    description: message`npm dist-tag the release is published under`,
  }),
  'latest',
)

const parser = or(
  command(
    'bump',
    object({
      action: constant('bump'),
      preid: optional(
        option('--preid', string(), {
          description: message`Prerelease identifier (e.g. next, canary, next-major)`,
        }),
      ),
      suffixType: withDefault(
        option('--suffix-type', choice(['timestamp', 'commits-ahead']), {
          description: message`Prerelease suffix strategy`,
        }),
        'timestamp' as const,
      ),
      buildMetadata: withDefault(
        negatableFlag(
          {positive: '--build-metadata', negative: '--no-build-metadata'},
          {description: message`Append +<commitHash> build metadata to the version`},
        ),
        true,
      ),
      dryRun: dryRun(message`Print the new version without writing files`),
    }),
    {description: message`Bump version for all monorepo packages based on conventional commits`},
  ),
  command(
    'write-changelog-files',
    object({
      action: constant('write-changelog-files'),
      version: option('--version', string(), {
        description: message`The version to generate the changelog entry for, e.g. 5.19.0`,
      }),
      dryRun: dryRun(message`Print changelog to stdout without writing files`),
    }),
    {description: message`Write CHANGELOG.md entries to root and all public packages`},
  ),
  command(
    'generate-changelog',
    object({
      action: constant('generate-changelog'),
      outputFormat: optional(
        option('--output-format', choice(['pr-description']), {
          description: message`Output format for changelog generation`,
        }),
      ),
      baseVersion: option('--base-version', string(), {
        description: message`Base version for changelog generation. Should be the previous version.`,
      }),
      tentativeVersion: option('--tentative-version', string(), {
        description: message`Tentative next version`,
      }),
      branch: withDefault(
        option('--branch', string(), {
          description: message`Branch to collect commits from`,
        }),
        'main',
      ),
      source,
      distTag,
      inFlightChecks: withDefault(
        negatableFlag(
          {positive: '--in-flight-checks', negative: '--no-in-flight-checks'},
          {
            description: message`Tell the release PR to block open PRs while the release is in flight. The in-flight release check only tracks the release PR on main.`,
          },
        ),
        true,
      ),
      dryRun: dryRun(message`Run without creating or updating release note documents`),
    }),
    {description: message`Generate release note documents for release PR`},
  ),
  command(
    'publish-releases',
    object({
      action: constant('publish-releases'),
      targetVersion: option('--target-version', string(), {
        description: message`Target version to publish releases for`,
      }),
      source,
      distTag,
      makeLatest: withDefault(
        negatableFlag(
          {positive: '--make-latest', negative: '--no-make-latest'},
          {description: message`Mark the GitHub release as the repo's latest release`},
        ),
        true,
      ),
      dryRun: dryRun(message`Run without publishing the changelog or GitHub release`),
    }),
    {
      description: message`Publish pending sanity.io Changelog & github release from the given target version`,
    },
  ),
  command(
    'comment-pr-after-merge',
    object({
      action: constant('comment-pr-after-merge'),
      commit: option('--commit', string(), {
        description: message`Commit SHA to find the associated PR(s) for`,
      }),
      baseVersion: currentBaseVersion,
      source,
    }),
    {description: message`Create a comment on the PR(s) associated with a commit`},
  ),
  command('status-check-prs', object({action: constant('status-check-prs')}), {
    description: message`Update in-flight release status checks for all open PRs`,
  }),
  command(
    'draft-release-notes',
    object({
      action: constant('draft-release-notes'),
      baseVersion: currentBaseVersion,
      source,
    }),
    {description: message`Draft release notes`},
  ),
  command(
    'status-check-commit',
    object({
      action: constant('status-check-commit'),
      commit: option('--commit', string(), {
        description: message`Head commit to run check on`,
      }),
      pr: option('--pr', integer(), {
        description: message`Current pull request`,
      }),
    }),
    {description: message`Update in-flight release status checks for a single commit`},
  ),
)

const args = run(parser, {
  programName: 'release-notes',
  help: {command: true, option: {names: ['-h', '--help']}},
  aboveError: 'usage',
  showDefault: true,
  showChoices: true,
})

switch (args.action) {
  case 'bump':
    await bump({
      preid: args.preid,
      suffixType: args.suffixType,
      buildMetadata: args.buildMetadata,
      dryRun: args.dryRun,
    })
    break
  case 'write-changelog-files':
    await writeChangelogFiles({
      version: args.version,
      dryRun: args.dryRun,
    })
    break
  case 'generate-changelog': {
    const result = await createOrUpdateChangelogDocs({
      baseVersion: args.baseVersion,
      tentativeVersion: args.tentativeVersion,
      branch: args.branch,
      source: args.source,
      dryRun: args.dryRun,
    })
    if (args.outputFormat === 'pr-description') {
      console.log(
        generateChangeLogSummary(
          {
            tentativeVersion: args.tentativeVersion,
            distTag: args.distTag,
            inFlightChecks: args.inFlightChecks,
          },
          result,
        ),
      )
    } else {
      console.log(result)
    }
    break
  }
  case 'publish-releases':
    await publishReleases({
      targetVersion: args.targetVersion,
      source: args.source,
      distTag: args.distTag,
      makeLatest: args.makeLatest,
      dryRun: args.dryRun,
    })
    if (args.dryRun) {
      console.info('ℹ️ This was a dry run. Nothing has been released.')
    }
    break
  case 'comment-pr-after-merge':
    await commentPrAfterMerge({
      baseVersion: args.baseVersion,
      commit: args.commit,
      source: args.source,
      adminStudioBaseUrl: getAdminStudioUrl(),
    })
    break
  case 'status-check-prs':
    await writePrChecks()
    break
  case 'draft-release-notes':
    await draftReleaseNotes({baseVersion: args.baseVersion, source: args.source})
    break
  case 'status-check-commit':
    await writeCommitCheck({commit: args.commit, currentPrNumber: args.pr})
    break
}

type GenerateChangeLogResult = {
  success?: boolean
  changelogDocumentId: {
    published: PublishedId
    version: VersionId
    draft: DraftId
  }
  apiVersionDocId: {
    published: PublishedId
    version: VersionId
    draft: DraftId
  }
  commitsWithPrs: Array<
    Exclude<
      {conventionalCommit: CommitBase & CommitMeta; pr?: any; commitAuthor?: any},
      typeof pMapSkip
    >
  >
  releaseId: string
}

function generateChangeLogSummary(
  {
    tentativeVersion,
    distTag,
    inFlightChecks,
  }: {tentativeVersion: string; distTag: string; inFlightChecks: boolean},
  result: GenerateChangeLogResult,
) {
  const {changelogDocumentId, commitsWithPrs, releaseId} = result

  const commitCount = commitsWithPrs.length

  const entriesSection =
    commitCount === 0
      ? ''
      : commitsWithPrs
          .map((entry) =>
            formatEntry({
              pr: entry.pr,
              commitAuthor: entry.commitAuthor,
              conventionalCommit: entry.conventionalCommit,
              changelogDocumentId,
              releaseId,
            }),
          )
          .join('\n')

  const changelogUrl = `${getAdminStudioUrl()}/intent/edit/id=${changelogDocumentId.published}/?perspective=${releaseId}`
  const contentReleaseUrl = `${getAdminStudioUrl()}/intent/release/id=${releaseId}/?perspective=${releaseId}`

  const releaseSteps = [
    ...(inFlightChecks
      ? [
          'Mark this PR as ready for review to block open PRs from being merged while release is in progress',
        ]
      : []),
    `Ensure the [content release](${contentReleaseUrl}) is ready to go and passes validation`,
    'Merge this PR',
  ]

  return `
🤖 I have created a release \`**squib**\` \`**squob**\`

📜 A [content release](${contentReleaseUrl}) has been created with a [changelog document](${changelogUrl}) that includes release notes from all PRs included in this release.

Note: Entries in the changelog document can be safely edited and will never be overwritten by automation.

### 🚀 Steps to release
${releaseSteps.map((step, index) => `${index + 1}. ${step}`).join('\n')}

Once this PR is merged, automation will take care of the rest by:
- Publishing **\`v${tentativeVersion}\`** of all public packages in this repo to the npm registry and tagging as \`${distTag}\`
- Publishing the [content release](${contentReleaseUrl}) for **\`v${tentativeVersion}\`**
- Tagging, creating, and publishing a GitHub Release for **\`v${tentativeVersion}\`**
- Building and uploading bundles for Auto Updating Studios

### Pending changes
Author | Message | PR | Commit | Note
------------ | ------------- | ------------- | ------------- | -------------
${entriesSection}
`
}

function formatEntry({
  conventionalCommit,
  pr,
  commitAuthor,
  changelogDocumentId,
  releaseId,
}: {
  conventionalCommit: Commit
  pr: PullRequest | undefined
  commitAuthor: CommitAuthor | undefined
  changelogDocumentId: GenerateChangeLogResult['changelogDocumentId']
  releaseId: GenerateChangeLogResult['releaseId']
}) {
  const entryKey = conventionalCommit.hash!.slice(0, 8)
  const breakingMarker = isBreakingChange(conventionalCommit) ? '⚠️ ' : ''
  const originalCommitMessage =
    breakingMarker + stripPr(conventionalCommit.header || '', pr?.number)
  const entryPath = encodeURIComponent(`changelog[_key=="${entryKey}"]`)
  const changelogEntryUrl = `${getAdminStudioUrl()}/intent/edit/id=${changelogDocumentId.published};path=${entryPath}/?perspective=${releaseId}`

  if (!pr) {
    console.warn(
      `⚠️  WARNING: GitHub returned no PR association for commit ${conventionalCommit.hash}. ` +
        `Rendering changelog row without author info.`,
    )
  }

  const author = commitAuthor ?? pr?.user
  const byline = author?.login ? `[${author.login}](${author.html_url})` : '—'
  const prCell = pr ? `[#${pr.number}](${pr.html_url})` : '—'
  const releaseNoteLink = `[:pencil:&nbsp;Edit](${changelogEntryUrl})`
  return `${byline} | ${originalCommitMessage} | ${prCell} | ${conventionalCommit.hash} | ${releaseNoteLink}`
}
