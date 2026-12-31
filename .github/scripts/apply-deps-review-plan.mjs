import {readFileSync, writeFileSync} from 'node:fs'

const ALLOWLIST_PATH = '.claude/classifiers/dev_tool_bumps_only/allowlist.json'
const GATED_PATH = '.claude/classifiers/routine_deps_only/def.yml'
const GATED_START = '  Gated list.'
const GATED_END = '  A lookalike name'
const PACKAGE_NAME = /^@?[a-z0-9][a-z0-9._-]*(\/[a-z0-9][a-z0-9._-]*)?$/i

const [kind, planPath] = process.argv.slice(2)
if (kind !== 'tighten' && kind !== 'loosen') {
  throw new Error('Usage: apply-deps-review-plan.mjs <tighten|loosen> <plan.json>')
}

const plan = JSON.parse(readFileSync(planPath, 'utf8'))
const toList = (value) => (Array.isArray(value) ? value : [])
const changes = plan[kind] ?? {}

const assertPackageName = (name) => {
  if (typeof name !== 'string' || !PACKAGE_NAME.test(name)) {
    throw new Error(`Not a plain package name: ${JSON.stringify(name)}`)
  }
}

const editAllowlist = (edit) => {
  const data = JSON.parse(readFileSync(ALLOWLIST_PATH, 'utf8'))
  writeFileSync(ALLOWLIST_PATH, `${JSON.stringify(edit(data), null, 2)}\n`)
}

const removeFromAllowlist = (names) =>
  editAllowlist((data) => {
    names.forEach((name) => {
      if (data.packages.every((entry) => entry.name !== name)) {
        throw new Error(`${name} is not on the allowlist`)
      }
    })
    return {...data, packages: data.packages.filter((entry) => !names.includes(entry.name))}
  })

const addToAllowlist = (entries) =>
  editAllowlist((data) => {
    const packages = [...data.packages]
    for (const {name, reason, after} of entries) {
      assertPackageName(name)
      if (typeof reason !== 'string' || reason.trim() === '' || reason.includes('\n')) {
        throw new Error(`${name} needs a one-line reason`)
      }
      if (packages.some((entry) => entry.name === name)) {
        throw new Error(`${name} is already on the allowlist`)
      }
      const afterIndex = packages.findIndex((entry) => entry.name === after)
      const position = afterIndex === -1 ? packages.length : afterIndex + 1
      packages.splice(position, 0, {name, reason})
    }
    return {...data, packages}
  })

const locateGatedSection = () => {
  const lines = readFileSync(GATED_PATH, 'utf8').split('\n')
  const start = lines.findIndex((line) => line.startsWith(GATED_START))
  const end = lines.findIndex((line) => line.startsWith(GATED_END))
  if (start === -1 || end <= start) throw new Error('Gated list section not found')
  return {lines, start, end}
}

const readGatedSection = () => {
  const {lines, start, end} = locateGatedSection()
  return lines.slice(start + 1, end)
}

const editGatedList = (edit) => {
  const {lines, start, end} = locateGatedSection()
  const edited = edit(lines.slice(start + 1, end))
  writeFileSync(
    GATED_PATH,
    [...lines.slice(0, start + 1), ...edited, ...lines.slice(end)].join('\n'),
  )
}

const toGatedLine = (name) => `  - ${name}`

const addToGatedList = (names) =>
  editGatedList((section) => {
    const lines = names.map((name, index) => {
      assertPackageName(name)
      if (section.includes(toGatedLine(name)) || names.slice(0, index).includes(name)) {
        throw new Error(`${name} is already gated`)
      }
      return toGatedLine(name)
    })
    return [...section, ...lines]
  })

const removeFromGatedList = (names) =>
  editGatedList((section) => {
    const lines = names.map((name, index) => {
      assertPackageName(name)
      if (section.includes(toGatedLine(name)) && names.indexOf(name) === index) {
        return toGatedLine(name)
      }
      throw new Error(`${name} is not gated by name`)
    })
    return section.filter((line) => lines.every((removed) => removed !== line))
  })

const readAllowlistNames = () =>
  JSON.parse(readFileSync(ALLOWLIST_PATH, 'utf8')).packages.map((entry) => entry.name)

const gatedScopes = (section) =>
  section.flatMap((line) =>
    [...line.matchAll(/starts with exactly (@[^/\s]+\/)/g)].map(([, scope]) => scope),
  )

const isGated = (name, section) =>
  section.includes(toGatedLine(name)) ||
  gatedScopes(section).some((scope) => name.startsWith(scope))

const assertNoGatedAllowlistEntry = (names) => {
  const section = readGatedSection()
  const overlap = names.filter((name) => isGated(name, section))
  if (overlap.length > 0) {
    throw new Error(`On both lists: ${overlap.join(', ')}`)
  }
}

const assertNoOverlap = () => assertNoGatedAllowlistEntry(readAllowlistNames())

const buildOperations = () => {
  if (kind === 'tighten') {
    const allowlistRemove = toList(changes.allowlistRemove)
    const gatedAdd = toList(changes.gatedAdd)
    const impliedRemove = gatedAdd.filter(
      (name) =>
        readAllowlistNames().includes(name) && allowlistRemove.every((removed) => removed !== name),
    )
    return [
      [allowlistRemove, removeFromAllowlist],
      [impliedRemove, removeFromAllowlist],
      [gatedAdd, addToGatedList],
    ]
  }
  const allowlistAdd = toList(changes.allowlistAdd)
  const gatedRemove = toList(changes.gatedRemove)
  assertNoGatedAllowlistEntry(
    allowlistAdd
      .map((entry) => entry?.name)
      .filter((name) => gatedRemove.every((removed) => removed !== name)),
  )
  return [
    [allowlistAdd, addToAllowlist],
    [gatedRemove, removeFromGatedList],
  ]
}

buildOperations()
  .filter(([items]) => items.length > 0)
  .forEach(([items, apply]) => apply(items))

assertNoOverlap()
