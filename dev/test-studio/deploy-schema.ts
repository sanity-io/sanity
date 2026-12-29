#!/usr/bin/env tsx
/**
 * Deploys the schema of the `default` workspace, as the last step of the test studio build.
 *
 * Two CI environments build this studio, and each holds its own copy of the token:
 * - Vercel, for the test studio deployments
 * - GitHub Actions, where the e2e studio builds it as a dependency (`.github/workflows/e2e.yml`)
 */
import {spawnSync} from 'node:child_process'

const TOKEN_NAME = 'SANITY_TEST_STUDIO_DEPLOY_TOKEN'

// `vercel build` can also run inside GitHub Actions, so check for GitHub Actions first
function getTokenLocation(): string {
  if (process.env.GITHUB_ACTIONS) {
    return `the ${TOKEN_NAME} GitHub Actions secret (Settings > Secrets and variables > Actions)`
  }
  if (process.env.VERCEL) {
    return `the ${TOKEN_NAME} environment variable of this Vercel project (Settings > Environment Variables)`
  }
  return `the ${TOKEN_NAME} environment variable`
}

function deploySchema(): number {
  const token = process.env[TOKEN_NAME]?.trim()

  // Local builds can use the session from `sanity login` instead
  if (!token && process.env.CI) {
    console.error(
      `\nCannot deploy the test studio schema: ${TOKEN_NAME} is missing or empty.\n` +
        `Set ${getTokenLocation()} to a Sanity API token that can deploy schemas to the test studio's project.\n`,
    )
    return 1
  }

  const {status, error} = spawnSync('sanity', ['schema', 'deploy', '--workspace', 'default'], {
    stdio: 'inherit',
    env: token ? {...process.env, SANITY_AUTH_TOKEN: token} : process.env,
  })

  if (error) throw error

  if (status !== 0 && token) {
    console.error(
      `\nThe test studio schema deploy failed, see the error above.\n` +
        `If it says "Unauthorized" or "Session not found", the token has expired or been revoked: ` +
        `create a new one and update ${getTokenLocation()}.\n`,
    )
  }

  return status ?? 1
}

process.exitCode = deploySchema()
