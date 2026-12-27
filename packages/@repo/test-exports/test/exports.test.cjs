const {execFileSync} = require('node:child_process')
const {posix} = require('node:path')
const {test} = require('node:test')

const getExports = require('./exports.cjs')

const INTERNALS_ENTRY = './_dangerously_use_private_internals_that_do_not_follow_semver'

const workspaces = getExports('require')

for (const [workspace, paths] of Object.entries(workspaces)) {
  void test(workspace, async (t) => {
    if (paths.length === 0) {
      t.todo('No "exports" found in package.json')
      return
    }
    for (const path of paths) {
      // Awaiting during the loop is fine, and intentional here, we want tests to run in serial
      // oxlint-disable-next-line no-await-in-loop
      await t.test(`require('${path}')`, () => {
        require(path)
      })
    }
  })
}

// `sanity` publishes ES modules only, so the loop above, which picks the `require` condition,
// skips it. A CommonJS plugin still loads the internals entry and its subpaths through Node's
// `require()` of ES modules, so check that each of them loads that way. Each check runs in its
// own process: the browser environment load hook this suite starts with breaks that linking.
void test('sanity internals entries load with require()', async (t) => {
  const {exports} = require('sanity/package.json')
  const entries = Object.keys(exports).filter(
    (key) => key === INTERNALS_ENTRY || key.startsWith(`${INTERNALS_ENTRY}/`),
  )
  for (const key of entries) {
    const specifier = posix.join('sanity', key)
    // Awaiting during the loop is fine, and intentional here, we want tests to run in serial
    // oxlint-disable-next-line no-await-in-loop
    await t.test(`require('${specifier}')`, () => {
      execFileSync(process.execPath, ['-e', `require(${JSON.stringify(specifier)})`], {
        cwd: __dirname,
        stdio: 'pipe',
      })
    })
  }
})
