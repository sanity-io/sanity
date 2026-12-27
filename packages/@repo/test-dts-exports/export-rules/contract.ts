/**
 * The internals contract: the names the internals entry and its subpaths export on both majors,
 * frozen at the last v6 release into `internals-contract.json` and committed unchanged on both
 * branches. v6's internals export exactly the contract. v7's export at least the contract, at the
 * same path and with the same kind, so a value is there at runtime. Until the file exists, no rule
 * reads it.
 */
import {isInternalsEntry, type Violation} from './engine'

type ContractKind = 'value' | 'type'

/** By entry, then by name, whether the name is a runtime value or only a type. */
export type InternalsContract = Readonly<Record<string, Readonly<Record<string, ContractKind>>>>

/** What the internals entries of a build export: by entry, then by name, with the kind at runtime. */
export type InternalsSurface = ReadonlyMap<string, ReadonlyMap<string, ContractKind>>

export const CONTRACT_PATH = 'packages/@repo/test-dts-exports/export-rules/internals-contract.json'

const byCodePoint = (a: string, b: string) => (a < b ? -1 : a > b ? 1 : 0)

/** The contract a build's internals entries make, sorted, as `internals-contract.json` holds it. */
export function toContract(internals: InternalsSurface): InternalsContract {
  return Object.fromEntries(
    [...internals.keys()]
      .filter(isInternalsEntry)
      .sort(byCodePoint)
      .map((entry) => {
        const names = internals.get(entry)!
        return [
          entry,
          Object.fromEntries(
            [...names.keys()].sort(byCodePoint).map((name) => [name, names.get(name)!]),
          ),
        ]
      }),
  )
}

/**
 * Where a build's internals entries break the contract: a name missing from its entry, a name of
 * the other kind there, and, when the build has to match it `exactly` (v6), a name the contract
 * does not have.
 */
export function findContractViolations(
  contract: InternalsContract,
  internals: InternalsSurface,
  mode: 'exactly' | 'at-least',
): Violation[] {
  const violations: Violation[] = []
  for (const [entry, names] of Object.entries(contract)) {
    const exported = internals.get(entry)
    for (const [name, kind] of Object.entries(names)) {
      const actual = exported?.get(name)
      if (actual === undefined) {
        violations.push({rule: 'contract-missing', entry, name, tags: []})
      } else if (actual !== kind) {
        violations.push({rule: 'contract-kind', entry, name, tags: [], other: kind})
      }
    }
  }
  if (mode === 'exactly') {
    for (const [entry, names] of internals) {
      if (!isInternalsEntry(entry)) continue
      for (const name of names.keys()) {
        if (contract[entry]?.[name] === undefined) {
          violations.push({rule: 'contract-extra', entry, name, tags: []})
        }
      }
    }
  }
  return violations
}

/**
 * How this branch's copy of the contract compares with the other major's. The two copies are the
 * same file as soon as either branch has one, so a copy on one branch only is a mismatch too.
 */
export type ContractStatus = 'not-frozen' | 'same' | 'missing-here' | 'missing-there' | 'differs'

export function compareContracts(
  here: InternalsContract | null,
  there: InternalsContract | null,
): ContractStatus {
  if (here === null) return there === null ? 'not-frozen' : 'missing-here'
  if (there === null) return 'missing-there'
  const canonical = (contract: InternalsContract) =>
    JSON.stringify(
      toContract(
        new Map(
          Object.entries(contract).map(([entry, names]) => [entry, new Map(Object.entries(names))]),
        ),
      ),
    )
  return canonical(here) === canonical(there) ? 'same' : 'differs'
}

/** What a contract status blocks a release on, or `null` when the two copies agree. */
export function contractProblem(status: ContractStatus, otherRef: string): string | null {
  switch (status) {
    case 'not-frozen':
    case 'same':
      return null
    case 'missing-here':
      return `${otherRef} has ${CONTRACT_PATH} and this branch does not, so this branch's contract rules do not run. Copy the file here unchanged.`
    case 'missing-there':
      return `This branch has ${CONTRACT_PATH} and ${otherRef} does not. Copy the file there unchanged.`
    case 'differs':
      return `${CONTRACT_PATH} differs from ${otherRef}'s copy. The contract is committed unchanged on both branches.`
    default: {
      const unknown: never = status
      throw new Error(`Unknown contract status ${unknown}`)
    }
  }
}

/**
 * Whether a branch's `CONTRACT_FROZEN` flag (in its own `entries.ts`) agrees with whether it has
 * the contract file. The flag turns true in the commit that adds the file, so a pull request that
 * loses the file fails on its own branch, with no need to read the other one.
 */
export function checkContractFrozen(frozen: boolean, contract: InternalsContract | null): string[] {
  if (frozen && contract === null) {
    return [
      `CONTRACT_FROZEN is true in export-rules/entries.ts, and ${CONTRACT_PATH} is missing. The internals contract is frozen: restore the file unchanged.`,
    ]
  }
  if (!frozen && contract !== null) {
    return [
      `${CONTRACT_PATH} exists, and CONTRACT_FROZEN is false in export-rules/entries.ts. Set it to true in the commit that adds the file.`,
    ]
  }
  return []
}
