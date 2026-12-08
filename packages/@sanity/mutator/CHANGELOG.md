# Change Log

All notable changes to this project will be documented in this file.
See [Conventional Commits](https://conventionalcommits.org) for commit guidelines.
## [7.0.0](https://github.com/sanity-io/sanity/compare/v6.28.0...v7.0.0) (2026-12-08)

### ⚠ BREAKING CHANGES

* ⁶🤷⁷ ([#16057](https://github.com/sanity-io/sanity/issues/16057))
* **engines:** set node baseline to 22.21 ([#17291](https://github.com/sanity-io/sanity/issues/17291))

### Features

* ⁶🤷⁷ ([#16057](https://github.com/sanity-io/sanity/issues/16057)) ([bd23c88](https://github.com/sanity-io/sanity/commit/bd23c8869687f89fd2b16fe53d600f0f9f713ef7))

### Miscellaneous Chores

* **engines:** set node baseline to 22.21 ([#17291](https://github.com/sanity-io/sanity/issues/17291)) ([ef1e7ae](https://github.com/sanity-io/sanity/commit/ef1e7ae1bae154182b5ff9cf2fec369975dcc07f))
## [6.28.0](https://github.com/sanity-io/sanity/compare/v6.27.0...v6.28.0) (2026-12-08)

### Bug Fixes

* **mutator:** don't share recursive descenders between sibling matchers ([#16068](https://github.com/sanity-io/sanity/issues/16068)) ([7c434d6](https://github.com/sanity-io/sanity/commit/7c434d65c8250a1224c7a76b03baf4ac361476db))
* **mutator:** rebuild the local document when an own edit was stored differently ([#16739](https://github.com/sanity-io/sanity/issues/16739)) ([f50731d](https://github.com/sanity-io/sanity/commit/f50731d2ee0ac97d8aea9ad09933af0bb21b15f0))
## [6.27.0](https://github.com/sanity-io/sanity/compare/v6.26.0...v6.27.0) (2026-12-02)

### Bug Fixes

* **mutator:** build the server copy of a document from listener effects ([#16487](https://github.com/sanity-io/sanity/issues/16487)) ([d24ef33](https://github.com/sanity-io/sanity/commit/d24ef33364dada35448be02ee8b3f32814f3c40e))
## [6.26.0](https://github.com/sanity-io/sanity/compare/v6.25.0...v6.26.0) (2026-12-01)

### Bug Fixes

* **core:** keep a commit's transaction id across retries ([#16250](https://github.com/sanity-io/sanity/issues/16250)) ([1eb6dce](https://github.com/sanity-io/sanity/commit/1eb6dce1bdfe08e43feb446855ff2a2cd143eefd))
## [6.16.0](https://github.com/sanity-io/sanity/compare/v6.15.0...v6.16.0) (2026-09-22)

### Bug Fixes

* **mutator:** drop lodash-es usages ([#14593](https://github.com/sanity-io/sanity/issues/14593)) ([eca963b](https://github.com/sanity-io/sanity/commit/eca963b915e063dee92be7e05d3c3e25db7ea49b))
## [6.13.0](https://github.com/sanity-io/sanity/compare/v6.12.0...v6.13.0) (2026-09-08)

### Bug Fixes

* **deps:** replace `debug` with `obug` ([#14521](https://github.com/sanity-io/sanity/issues/14521)) ([9712c5f](https://github.com/sanity-io/sanity/commit/9712c5f0462b5ec9451886c76fe6000ee3cd136d))

### Performance Improvements

* **core:** consolidate equality checks on dequal/lite and domain comparators ([#14501](https://github.com/sanity-io/sanity/issues/14501)) ([fccc674](https://github.com/sanity-io/sanity/commit/fccc67448c5f5777ecdeb2e7690ca4a8f85ca229))
## [6.12.0](https://github.com/sanity-io/sanity/compare/v6.11.0...v6.12.0) (2026-09-01)

### Bug Fixes

* **mutator:** drop patch paths that cannot apply to the local document ([#14458](https://github.com/sanity-io/sanity/issues/14458)) ([0bc142d](https://github.com/sanity-io/sanity/commit/0bc142d2086dc824bdcab403bf0c88ba58c066a2))
## [6.11.0](https://github.com/sanity-io/sanity/compare/v6.10.1...v6.11.0) (2026-08-25)

### Bug Fixes

* **pkg:** add missing engines.node fields ([#14126](https://github.com/sanity-io/sanity/issues/14126)) ([7009966](https://github.com/sanity-io/sanity/commit/7009966be9aa012efbb1da24926bd4e102f275dc))
## [6.4.0](https://github.com/sanity-io/sanity/compare/v6.3.0...v6.4.0) (2026-07-07)

### Features

* improve request error handling ([#13367](https://github.com/sanity-io/sanity/issues/13367)) ([b2817c1](https://github.com/sanity-io/sanity/commit/b2817c1a49b5dbbfc65510db75f3f21c3b596bff))
## [6.2.0](https://github.com/sanity-io/sanity/compare/v6.1.0...v6.2.0) (2026-06-24)

### Bug Fixes

* **@sanity/mutator:** accept dotted-attribute LHS in filter expressions ([#5313](https://github.com/sanity-io/sanity/issues/5313)) ([#13139](https://github.com/sanity-io/sanity/issues/13139)) ([f08e9c5](https://github.com/sanity-io/sanity/commit/f08e9c54095eecac51012bce9a303159f763e68c))
## [6.0.0](https://github.com/sanity-io/sanity/compare/v5.31.0...v6.0.0) (2026-06-11)

### ⚠ BREAKING CHANGES

* drop support for node 20 (#12859)

### Bug Fixes

* drop support for node 20 ([#12859](https://github.com/sanity-io/sanity/issues/12859)) ([d02289a](https://github.com/sanity-io/sanity/commit/d02289a2ac5aca3de55853812ac6e0b659fa2ef4))
## [5.26.0](https://github.com/sanity-io/sanity/compare/v5.25.1...v5.26.0) (2026-05-19)

### Reverts

* "chore(release): publish v5.26.0" ([#12849](https://github.com/sanity-io/sanity/issues/12849)) ([70545b8](https://github.com/sanity-io/sanity/commit/70545b8d5421f875a171145fe5312742c0c4f959))

## [5.18.0](https://github.com/sanity-io/sanity/compare/v5.17.1...v5.18.0) (2026-03-24)

**Note:** Version bump only for package @sanity/mutator

## [5.17.1](https://github.com/sanity-io/sanity/compare/v5.17.0...v5.17.1) (2026-03-17)

**Note:** Version bump only for package @sanity/mutator

## [5.17.0](https://github.com/sanity-io/sanity/compare/v5.16.0...v5.17.0) (2026-03-17)

**Note:** Version bump only for package @sanity/mutator

## [5.16.0](https://github.com/sanity-io/sanity/compare/v5.15.0...v5.16.0) (2026-03-14)

**Note:** Version bump only for package @sanity/mutator

## [5.15.0](https://github.com/sanity-io/sanity/compare/v5.14.1...v5.15.0) (2026-03-12)

### Features

* upgrade to new `@sanity/cli` ([#12200](https://github.com/sanity-io/sanity/issues/12200)) ([902075d](https://github.com/sanity-io/sanity/commit/902075d3a4567223745988ab706a6009a86419b7)) by Espen Hovlandsdal (espen@hovlandsdal.com)

## [5.14.1](https://github.com/sanity-io/sanity/compare/v5.14.0...v5.14.1) (2026-03-10)

**Note:** Version bump only for package @sanity/mutator

## [5.14.0](https://github.com/sanity-io/sanity/compare/v5.13.0...v5.14.0) (2026-03-10)

**Note:** Version bump only for package @sanity/mutator

## [5.13.0](https://github.com/sanity-io/sanity/compare/v5.12.0...v5.13.0) (2026-03-03)

**Note:** Version bump only for package @sanity/mutator

## [5.12.0](https://github.com/sanity-io/sanity/compare/v5.11.0...v5.12.0) (2026-02-24)

**Note:** Version bump only for package @sanity/mutator

## [5.11.0](https://github.com/sanity-io/sanity/compare/v5.10.0...v5.11.0) (2026-02-19)

**Note:** Version bump only for package @sanity/mutator

## [5.10.0](https://github.com/sanity-io/sanity/compare/v5.9.0...v5.10.0) (2026-02-17)

### Bug Fixes

* **mutator:** include more details with error message ([#12150](https://github.com/sanity-io/sanity/issues/12150)) ([b132a1e](https://github.com/sanity-io/sanity/commit/b132a1e47016d2876dd0d87509b0353f8fb19ea2)) by Bjørge Næss (bjoerge@gmail.com)

## [5.9.0](https://github.com/sanity-io/sanity/compare/v5.8.1...v5.9.0) (2026-02-10)

### Reverts

* rollback v5.9.0 version bump ([#12139](https://github.com/sanity-io/sanity/issues/12139)) ([4195d26](https://github.com/sanity-io/sanity/commit/4195d269f400347fb16765400842f765eb1625ec)) by Bjørge Næss (bjoerge@gmail.com)

## [5.8.1](https://github.com/sanity-io/sanity/compare/v5.8.0...v5.8.1) (2026-02-05)

**Note:** Version bump only for package @sanity/mutator

## [5.8.0](https://github.com/sanity-io/sanity/compare/v5.7.0...v5.8.0) (2026-02-03)

**Note:** Version bump only for package @sanity/mutator

## [5.7.0](https://github.com/sanity-io/sanity/compare/v5.6.0...v5.7.0) (2026-01-27)

**Note:** Version bump only for package @sanity/mutator

## [5.6.0](https://github.com/sanity-io/sanity/compare/v5.5.0...v5.6.0) (2026-01-22)

**Note:** Version bump only for package @sanity/mutator

## [5.5.0](https://github.com/sanity-io/sanity/compare/v5.4.0...v5.5.0) (2026-01-19)

**Note:** Version bump only for package @sanity/mutator

## [5.4.0](https://github.com/sanity-io/sanity/compare/v5.3.1...v5.4.0) (2026-01-15)

**Note:** Version bump only for package @sanity/mutator

## [5.3.1](https://github.com/sanity-io/sanity/compare/v5.3.0...v5.3.1) (2026-01-14)

**Note:** Version bump only for package @sanity/mutator

## [5.3.0](https://github.com/sanity-io/sanity/compare/v5.2.0...v5.3.0) (2026-01-13)

### Bug Fixes

* **vitest:** migrate Date, Worker, and Observer mocking to v4 API ([#11754](https://github.com/sanity-io/sanity/issues/11754)) ([20caed1](https://github.com/sanity-io/sanity/commit/20caed10d7531f82167354623799371e580449be)) by Copilot (198982749+Copilot@users.noreply.github.com)

## [5.2.0](https://github.com/sanity-io/sanity/compare/v5.1.0...v5.2.0) (2026-01-07)

**Note:** Version bump only for package @sanity/mutator

## [5.1.0](https://github.com/sanity-io/sanity/compare/v5.0.1...v5.1.0) (2025-12-22)

**Note:** Version bump only for package @sanity/mutator

## [5.0.1](https://github.com/sanity-io/sanity/compare/v5.0.0...v5.0.1) (2025-12-17)

**Note:** Version bump only for package @sanity/mutator

## [5.0.0](https://github.com/sanity-io/sanity/compare/v4.22.0...v5.0.0) (2025-12-16)

**Note:** Version bump only for package @sanity/mutator

## [4.22.0](https://github.com/sanity-io/sanity/compare/v4.21.1...v4.22.0) (2025-12-16)

**Note:** Version bump only for package @sanity/mutator

## [4.21.1](https://github.com/sanity-io/sanity/compare/v4.21.0...v4.21.1) (2025-12-11)

**Note:** Version bump only for package @sanity/mutator

## [4.21.0](https://github.com/sanity-io/sanity/compare/v4.20.3...v4.21.0) (2025-12-09)

**Note:** Version bump only for package @sanity/mutator

## [4.20.3](https://github.com/sanity-io/sanity/compare/v4.20.2...v4.20.3) (2025-12-04)

**Note:** Version bump only for package @sanity/mutator

## [4.20.2](https://github.com/sanity-io/sanity/compare/v4.20.1...v4.20.2) (2025-12-04)

**Note:** Version bump only for package @sanity/mutator

## [4.20.1](https://github.com/sanity-io/sanity/compare/v4.20.0...v4.20.1) (2025-12-03)

**Note:** Version bump only for package @sanity/mutator

## [4.20.0](https://github.com/sanity-io/sanity/compare/v4.19.0...v4.20.0) (2025-12-02)

**Note:** Version bump only for package @sanity/mutator

## [4.19.0](https://github.com/sanity-io/sanity/compare/v4.18.0...v4.19.0) (2025-11-25)

**Note:** Version bump only for package @sanity/mutator

## [4.18.0](https://github.com/sanity-io/sanity/compare/v4.17.0...v4.18.0) (2025-11-21)

**Note:** Version bump only for package @sanity/mutator

## [4.17.0](https://github.com/sanity-io/sanity/compare/v4.16.0...v4.17.0) (2025-11-20)

**Note:** Version bump only for package @sanity/mutator

## [4.16.0](https://github.com/sanity-io/sanity/compare/v4.15.0...v4.16.0) (2025-11-18)

**Note:** Version bump only for package @sanity/mutator

## [4.15.0](https://github.com/sanity-io/sanity/compare/v4.14.2...v4.15.0) (2025-11-11)

**Note:** Version bump only for package @sanity/mutator

## [4.14.2](https://github.com/sanity-io/sanity/compare/v4.14.1...v4.14.2) (2025-11-07)

**Note:** Version bump only for package @sanity/mutator

## [4.14.1](https://github.com/sanity-io/sanity/compare/v4.14.0...v4.14.1) (2025-11-06)

**Note:** Version bump only for package @sanity/mutator

## [4.14.0](https://github.com/sanity-io/sanity/compare/v4.13.0...v4.14.0) (2025-11-06)

**Note:** Version bump only for package @sanity/mutator

## [4.13.0](https://github.com/sanity-io/sanity/compare/v4.12.0...v4.13.0) (2025-11-03)

### Bug Fixes

* **deps:** catalog vitest, jsdom add overrides ([a54467e](https://github.com/sanity-io/sanity/commit/a54467e2e5a2b6cd0fceb46b37f3143577cb45bc)) by Bjørge Næss (bjoerge@gmail.com)

## [4.12.0](https://github.com/sanity-io/sanity/compare/v4.11.0...v4.12.0) (2025-10-28)

**Note:** Version bump only for package @sanity/mutator

## [4.11.0](https://github.com/sanity-io/sanity/compare/v4.10.3...v4.11.0) (2025-10-21)

**Note:** Version bump only for package @sanity/mutator

## [4.10.3](https://github.com/sanity-io/sanity/compare/v4.10.2...v4.10.3) (2025-10-14)

**Note:** Version bump only for package @sanity/mutator

## [4.10.2](https://github.com/sanity-io/sanity/compare/v4.10.1...v4.10.2) (2025-09-30)

**Note:** Version bump only for package @sanity/mutator

## [4.10.1](https://github.com/sanity-io/sanity/compare/v4.10.0...v4.10.1) (2025-09-25)

**Note:** Version bump only for package @sanity/mutator

## [4.10.0](https://github.com/sanity-io/sanity/compare/v4.9.0...v4.10.0) (2025-09-23)

**Note:** Version bump only for package @sanity/mutator

## [4.9.0](https://github.com/sanity-io/sanity/compare/v4.8.1...v4.9.0) (2025-09-16)

**Note:** Version bump only for package @sanity/mutator

## [4.8.1](https://github.com/sanity-io/sanity/compare/v4.8.0...v4.8.1) (2025-09-10)

**Note:** Version bump only for package @sanity/mutator

## [4.8.0](https://github.com/sanity-io/sanity/compare/v4.7.0...v4.8.0) (2025-09-10)

**Note:** Version bump only for package @sanity/mutator

## [4.7.0](https://github.com/sanity-io/sanity/compare/v4.6.1...v4.7.0) (2025-09-09)

**Note:** Version bump only for package @sanity/mutator

## [4.6.1](https://github.com/sanity-io/sanity/compare/v4.6.0...v4.6.1) (2025-09-02)

**Note:** Version bump only for package @sanity/mutator

## [4.6.0](https://github.com/sanity-io/sanity/compare/v4.5.0...v4.6.0) (2025-08-26)

**Note:** Version bump only for package @sanity/mutator

## [4.5.0](https://github.com/sanity-io/sanity/compare/v4.4.1...v4.5.0) (2025-08-19)

**Note:** Version bump only for package @sanity/mutator

## [4.4.1](https://github.com/sanity-io/sanity/compare/v4.4.0...v4.4.1) (2025-08-14)

**Note:** Version bump only for package @sanity/mutator

## [4.4.0](https://github.com/sanity-io/sanity/compare/v4.3.0...v4.4.0) (2025-08-13)

**Note:** Version bump only for package @sanity/mutator

## [4.3.0](https://github.com/sanity-io/sanity/compare/v4.2.0...v4.3.0) (2025-08-05)

**Note:** Version bump only for package @sanity/mutator

## [4.2.0](https://github.com/sanity-io/sanity/compare/v4.1.1...v4.2.0) (2025-07-29)

**Note:** Version bump only for package @sanity/mutator

## [4.1.1](https://github.com/sanity-io/sanity/compare/v4.1.0...v4.1.1) (2025-07-22)

**Note:** Version bump only for package @sanity/mutator

## [4.1.0](https://github.com/sanity-io/sanity/compare/v4.0.1...v4.1.0) (2025-07-21)

**Note:** Version bump only for package @sanity/mutator

## [4.0.1](https://github.com/sanity-io/sanity/compare/v4.0.0...v4.0.1) (2025-07-16)

**Note:** Version bump only for package @sanity/mutator

## [4.0.0](https://github.com/sanity-io/sanity/compare/v3.99.0...v4.0.0) (2025-07-14)

**Note:** Version bump only for package @sanity/mutator

## [3.99.0](https://github.com/sanity-io/sanity/compare/v3.98.1...v3.99.0) (2025-07-11)

**Note:** Version bump only for package @sanity/mutator

## <small>3.98.1 (2025-07-09)</small>

**Note:** Version bump only for package @sanity/mutator

## [3.98.0](https://github.com/sanity-io/sanity/compare/v3.97.1...v3.98.0) (2025-07-07)

**Note:** Version bump only for package @sanity/mutator

## [3.97.1](https://github.com/sanity-io/sanity/compare/v3.97.0...v3.97.1) (2025-07-04)

**Note:** Version bump only for package @sanity/mutator

## [3.97.0](https://github.com/sanity-io/sanity/compare/v3.96.0...v3.97.0) (2025-07-04)

**Note:** Version bump only for package @sanity/mutator

## [3.96.0](https://github.com/sanity-io/sanity/compare/v3.95.0...v3.96.0) (2025-07-02)

**Note:** Version bump only for package @sanity/mutator

## [3.95.0](https://github.com/sanity-io/sanity/compare/v3.94.2...v3.95.0) (2025-06-25)

**Note:** Version bump only for package @sanity/mutator

## [3.94.2](https://github.com/sanity-io/sanity/compare/v3.94.1...v3.94.2) (2025-06-24)

**Note:** Version bump only for package @sanity/mutator

## [3.94.1](https://github.com/sanity-io/sanity/compare/v3.94.0...v3.94.1) (2025-06-24)

**Note:** Version bump only for package @sanity/mutator

## [3.94.0](https://github.com/sanity-io/sanity/compare/v3.93.0...v3.94.0) (2025-06-24)

### Bug Fixes

* stop publishing src folders to npm ([#9744](https://github.com/sanity-io/sanity/issues/9744)) ([e9296c1](https://github.com/sanity-io/sanity/commit/e9296c12d1c68ea912a309a6bfe6cb752172ba07)) by Cody Olsen (81981+stipsan@users.noreply.github.com)

## [3.93.0](https://github.com/sanity-io/sanity/compare/v3.92.0...v3.93.0) (2025-06-17)

**Note:** Version bump only for package @sanity/mutator

## [3.92.0](https://github.com/sanity-io/sanity/compare/v3.91.0...v3.92.0) (2025-06-10)

**Note:** Version bump only for package @sanity/mutator

## [3.91.0](https://github.com/sanity-io/sanity/compare/v3.90.0...v3.91.0) (2025-06-03)

### Reverts

* publish v3.91.0 ([#9546](https://github.com/sanity-io/sanity/issues/9546)) ([#9550](https://github.com/sanity-io/sanity/issues/9550)) ([d191e4c](https://github.com/sanity-io/sanity/commit/d191e4cdbccc68cda01f864c0290528df91d9571)) by Bjørge Næss (bjoerge@gmail.com)

# Changelog

## [3.86.1](https://github.com/sanity-io/sanity/compare/v3.86.0...v3.86.1) (2025-04-23)

### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @sanity/types bumped to 3.86.1

## [3.86.0](https://github.com/sanity-io/sanity/compare/mutator-v3.85.1...mutator-v3.86.0) (2025-04-22)

### Miscellaneous Chores

* **mutator:** Synchronize studio versions

### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @sanity/types bumped to 3.86.0
