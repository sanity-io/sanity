import semver from 'semver'

export interface DistTagRegistry {
  read(name: string): Promise<Record<string, string>>
  add(name: string, version: string, tag: string): Promise<void>
  remove(name: string, tag: string): Promise<void>
}

// The release workflows read this package's tag alone to tell whether a promotion finished
const LAST_PACKAGE = 'sanity'

/**
 * Points `tag` of every package at `version` and drops `holdingTag` from the packages where it
 * still points at `version`. Each package drops the holding tag before its `tag` moves and
 * `sanity` goes last, so `sanity`'s `tag` on `version` means every other write succeeded. Writes
 * stop at the first failure, and a re-run skips what is already done. `dist-tag rm` removes the
 * tag whatever it points at, so the holding tag is read again right before it is removed.
 */
export async function moveDistTags(options: {
  names: string[]
  version: string
  tag: string
  holdingTag: string
  registry: DistTagRegistry
  log?: (message: string) => void
}): Promise<void> {
  const {names, version, tag, holdingTag, registry, log = console.log} = options
  const ordered = [
    ...names.filter((name) => name !== LAST_PACKAGE),
    ...names.filter((name) => name === LAST_PACKAGE),
  ]

  const tagsByName = new Map<string, Record<string, string>>()
  for (const name of ordered) {
    const tags = await registry.read(name)
    const current = tags[tag]
    // A re-run of an older release must not take the tag back from a newer one
    if (current && semver.valid(current) && semver.gt(current, version)) {
      throw new Error(
        `${tag} of ${name} is already on the newer ${current}, so ${version} is not promoted`,
      )
    }
    tagsByName.set(name, tags)
  }

  for (const name of ordered) {
    const tags = tagsByName.get(name) ?? {}
    if (tags[holdingTag] === version && (await registry.read(name))[holdingTag] === version) {
      await registry.remove(name, holdingTag)
    }
    if (tags[tag] === version) {
      log(`${name}@${version} is already on ${tag}`)
      continue
    }
    log(`Moving ${tag} of ${name} from ${tags[tag] ?? 'nothing'} to ${version}`)
    await registry.add(name, version, tag)
  }
}
