import {readFileSync} from 'node:fs'
import path from 'node:path'
import {fileURLToPath} from 'node:url'

import {resolveConfig} from 'vite'
import {describe, expect, it} from 'vitest'

// The help page is published from dev/studio-e2e-testing/OLDER_BROWSERS.md, and the e2e studio is
// built with the files it shows, so the e2e runs test exactly what the page tells customers to do
const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..')
const studioDir = 'dev/studio-e2e-testing'

function read(file: string): string {
  return readFileSync(path.join(repoRoot, file), 'utf8')
}

// The formatter pads the table cells
function tableRow(browser: string, version: string): RegExp {
  return new RegExp(`\\|\\s*${browser}\\s*\\|\\s*${version.replace('.', '\\.')}\\s*\\|`)
}

function match(source: string, pattern: RegExp): string {
  const result = source.match(pattern)?.[1]
  if (result === undefined) throw new Error(`No match for ${pattern}`)
  return result
}

const helpPage = read(`${studioDir}/OLDER_BROWSERS.md`)
const target = match(read(`${studioDir}/olderBrowsers.ts`), /target: '([^']+)'/)
const chromeMajor = match(read('.github/workflows/e2e.yml'), /CHROME_120_VERSION: (\d+)\./)
const firefoxMajor = match(
  read('e2e/older-browsers/tests/smoke.spec.ts'),
  /'firefox-\d+': \/\^(\d+)/,
)

/** The versions Vite builds for, by engine, e.g. `{chrome: '111', safari: '16.4'}` */
async function viteTargetVersions(): Promise<Record<string, string>> {
  const config = await resolveConfig({configFile: false, build: {target}}, 'build')
  const resolved = [config.build.target].flat().filter((entry) => typeof entry === 'string')
  return Object.fromEntries(
    resolved.map((entry) => [match(entry, /^([a-z]+)/), match(entry, /^[a-z]+([\d.]+)$/)]),
  )
}

function isAtLeast(version: string, floor: string): boolean {
  const [major, minor = 0] = version.split('.').map(Number)
  const [floorMajor, floorMinor = 0] = floor.split('.').map(Number)
  return major > floorMajor || (major === floorMajor && minor >= floorMinor)
}

describe('the older browsers help page', () => {
  it.each(['polyfills.ts', 'olderBrowsers.ts'])('shows %s as the e2e studio uses it', (file) => {
    const block = new RegExp(
      `\\*\\*${file.replace('.', '\\.')}\\*\\*\\n\\n\`\`\`typescript\\n([^]*?)\`\`\``,
    )
    // Customers don't need the repository's lint suppressions
    const source = read(`${studioDir}/${file}`).replace(
      /^\s*\/\/ oxlint-disable-next-line .*\n/gm,
      '',
    )
    expect(match(helpPage, block)).toBe(source)
  })

  it('is the setup the e2e studio is built with', () => {
    const cliConfig = read(`${studioDir}/sanity.cli.ts`)
    expect(cliConfig).toContain('deployment: {autoUpdates: false}')
    expect(cliConfig).toMatch(/vite: \(config\) =>\s+olderBrowsers\(/)
  })

  it('names the browser versions the e2e runs test', () => {
    expect(helpPage).toMatch(tableRow('Chrome and Edge', chromeMajor))
    expect(helpPage).toMatch(tableRow('Firefox', firefoxMajor))
    expect(read('e2e/older-browsers/playwright.config.ts')).toContain("name: 'webkit-2024-01'")
    expect(helpPage).toMatch(tableRow('Safari \\(macOS and iOS\\)', 'WebKit from January 2024'))
  })

  it('names the versions the build target resolves to, which the tested versions are within', async () => {
    const versions = await viteTargetVersions()
    expect(helpPage).toContain(
      `Vite 8 resolves it to Chrome and Edge ${versions.chrome}, Firefox ${versions.firefox} and Safari ${versions.safari}`,
    )
    expect(isAtLeast(chromeMajor, versions.chrome)).toBe(true)
    expect(isAtLeast(firefoxMajor, versions.firefox)).toBe(true)
  })
})
