# Change Log

All notable changes to this project will be documented in this file.
See [Conventional Commits](https://conventionalcommits.org) for commit guidelines.
## [7.2.0](https://github.com/sanity-io/sanity/compare/v7.1.0...v7.2.0) (2026-12-24)

### Bug Fixes

* **deps:** consolidate open dependency updates ([#17581](https://github.com/sanity-io/sanity/issues/17581)) ([baf9985](https://github.com/sanity-io/sanity/commit/baf99855dc0d078f5bbf1b1dab9d5a73b86abca1))
## [7.0.0](https://github.com/sanity-io/sanity/compare/v6.28.0...v7.0.0) (2026-12-08)

### ⚠ BREAKING CHANGES

* ⁶🤷⁷ ([#16057](https://github.com/sanity-io/sanity/issues/16057))
* **engines:** set node baseline to 22.21 ([#17291](https://github.com/sanity-io/sanity/issues/17291))

### Features

* ⁶🤷⁷ ([#16057](https://github.com/sanity-io/sanity/issues/16057)) ([bd23c88](https://github.com/sanity-io/sanity/commit/bd23c8869687f89fd2b16fe53d600f0f9f713ef7))

### Miscellaneous Chores

* **engines:** set node baseline to 22.21 ([#17291](https://github.com/sanity-io/sanity/issues/17291)) ([ef1e7ae](https://github.com/sanity-io/sanity/commit/ef1e7ae1bae154182b5ff9cf2fec369975dcc07f))
## [6.26.0](https://github.com/sanity-io/sanity/compare/v6.25.0...v6.26.0) (2026-12-01)

### Features

* **validation:** accept locally known reference types ([#16713](https://github.com/sanity-io/sanity/issues/16713)) ([e0974c6](https://github.com/sanity-io/sanity/commit/e0974c6b82eb2318fd895ba71b788c99ba80a241))
## [6.25.0](https://github.com/sanity-io/sanity/compare/v6.24.0...v6.25.0) (2026-11-24)

### Bug Fixes

* **validation:** satisfy oxlint no-unsafe-class-instance-assignment ([#16383](https://github.com/sanity-io/sanity/issues/16383)) ([48ef048](https://github.com/sanity-io/sanity/commit/48ef048560493e3dcd7296378d4f51c9105d6e15))
## [6.24.0](https://github.com/sanity-io/sanity/compare/v6.23.0...v6.24.0) (2026-11-17)

### Bug Fixes

* **validation:** keep rule levels when adding the unknown-fields check ([#15876](https://github.com/sanity-io/sanity/issues/15876)) ([042ba2f](https://github.com/sanity-io/sanity/commit/042ba2fb419673c9025d669b8737830e876e16de))
* **validation:** match stored asset extensions in accept rules ([#15781](https://github.com/sanity-io/sanity/issues/15781)) ([ca01bab](https://github.com/sanity-io/sanity/commit/ca01babd7ea1b91fccfebd6f03ad041a1ebc978a))
* **validation:** reject uri() hosts that percent-decode to forbidden characters ([#15815](https://github.com/sanity-io/sanity/issues/15815)) ([a83d5ba](https://github.com/sanity-io/sanity/commit/a83d5ba7f67ae01665634978085ce6a71b429b6d))
## [6.23.0](https://github.com/sanity-io/sanity/compare/v6.22.0...v6.23.0) (2026-11-10)

### Features

* **validation:** support workspace i18n configs in validation ([#15754](https://github.com/sanity-io/sanity/issues/15754)) ([437c370](https://github.com/sanity-io/sanity/commit/437c370fface201bbbf20ca2763ee5fc3b942f09))

### Bug Fixes

* **validation:** validate reference target types ([#15736](https://github.com/sanity-io/sanity/issues/15736)) ([5b45e57](https://github.com/sanity-io/sanity/commit/5b45e570d8aa1f94d1cac13a8cdbccbcf1a4a005))
## [6.22.0](https://github.com/sanity-io/sanity/compare/v6.21.0...v6.22.0) (2026-11-03)

### Features

* **validation:** warn when an asset does not match its field's accept option ([#15673](https://github.com/sanity-io/sanity/issues/15673)) ([20d67d5](https://github.com/sanity-io/sanity/commit/20d67d5eaae15ee6384984bfbecea5af7bfb5f67))

### Bug Fixes

* **validation:** allow release documents to reference documents in the same release ([#15703](https://github.com/sanity-io/sanity/issues/15703)) ([0e387ce](https://github.com/sanity-io/sanity/commit/0e387ce57b385bed90e14970fe6bb4749597c403))
* **validation:** cancel abandoned reference batches ([#15652](https://github.com/sanity-io/sanity/issues/15652)) ([05ef2d9](https://github.com/sanity-io/sanity/commit/05ef2d9e0a4d2ab9579543afceb071a218c77ea1))
## [6.21.0](https://github.com/sanity-io/sanity/compare/v6.20.0...v6.21.0) (2026-10-28)

### Features

* **validation:** add validateDocuments for batch validation ([#15144](https://github.com/sanity-io/sanity/issues/15144)) ([b54a6d8](https://github.com/sanity-io/sanity/commit/b54a6d87e1fb32df00636c58c8c0cfc88cc01ad2))
* **validation:** expose document validation completeness ([#15495](https://github.com/sanity-io/sanity/issues/15495)) ([1fc5a24](https://github.com/sanity-io/sanity/commit/1fc5a2471e823291dfbb3c56b035ab06654e8f6a))

### Bug Fixes

* **schema:** preserve built-in validators in serialized schemas ([#15492](https://github.com/sanity-io/sanity/issues/15492)) ([7015662](https://github.com/sanity-io/sanity/commit/7015662dfc9b63e64ebd5a60d49311c655b23677))

### Performance Improvements

* **validation:** improve performance of document validation ([#15158](https://github.com/sanity-io/sanity/issues/15158)) ([8f95050](https://github.com/sanity-io/sanity/commit/8f950501ab94c100b34adb2bc3074a7fbeb9f117))
* **validation:** remove RxJS from reference batching ([#15628](https://github.com/sanity-io/sanity/issues/15628)) ([126f2bd](https://github.com/sanity-io/sanity/commit/126f2bd330f84f0e4ee9157c505c37b03bb3fb34))
* **validation:** use promises for validation traversal ([#15629](https://github.com/sanity-io/sanity/issues/15629)) ([82ad285](https://github.com/sanity-io/sanity/commit/82ad285e14a423212662481a4ab0d413062f4dc9))
## [6.20.0](https://github.com/sanity-io/sanity/compare/v6.19.0...v6.20.0) (2026-10-19)

### Features

* **core:** let a validation subscriber switch a document's shared validation to immediate ([#15369](https://github.com/sanity-io/sanity/issues/15369)) ([1af75fd](https://github.com/sanity-io/sanity/commit/1af75fdecfd6c9780992afd9aee941a4457a38c6))
* **validation:** add immediate validation option ([#15317](https://github.com/sanity-io/sanity/issues/15317)) ([36610af](https://github.com/sanity-io/sanity/commit/36610aff267ec65d575ef329eb29771c9d72aef1))
* **validation:** yield to the browser during an immediate validation run ([#15352](https://github.com/sanity-io/sanity/issues/15352)) ([dfb6f4c](https://github.com/sanity-io/sanity/commit/dfb6f4c7247c84fb147b0adc77e295e07626c1ea))

### Bug Fixes

* **types:** add currentUser to ValidationContext ([#14360](https://github.com/sanity-io/sanity/issues/14360)) ([ded58c4](https://github.com/sanity-io/sanity/commit/ded58c4d5e6e0c4e4dbb6b9087127e4d073b4f50))
## [6.15.0](https://github.com/sanity-io/sanity/compare/v6.14.1...v6.15.0) (2026-09-17)

### Bug Fixes

* **validation:** accept allowed object array selections ([#14765](https://github.com/sanity-io/sanity/issues/14765)) ([e570612](https://github.com/sanity-io/sanity/commit/e57061275a63d223fb0c687f08a253afb5b3d276))
## [6.13.2](https://github.com/sanity-io/sanity/compare/v6.13.1...v6.13.2) (2026-09-11)

### Bug Fixes

* **validation:** honor custom slug uniqueness on type aliases ([#14701](https://github.com/sanity-io/sanity/issues/14701)) ([97bae2a](https://github.com/sanity-io/sanity/commit/97bae2ac9754abd8c0a2aa7f1dc93630635949cd))
* **validation:** keep inherited rules and runtime context consistent ([#14703](https://github.com/sanity-io/sanity/issues/14703)) ([2cf1d4e](https://github.com/sanity-io/sanity/commit/2cf1d4ee2167b54095d9e25b690282af81e90cb3))
## [6.13.0](https://github.com/sanity-io/sanity/compare/v6.12.0...v6.13.0) (2026-09-08)

### Features

* **validation:** add cancellation support ([#14307](https://github.com/sanity-io/sanity/issues/14307)) ([b528986](https://github.com/sanity-io/sanity/commit/b528986e6dbf91f8d3edb505428fc284ca3131eb))
* **validation:** add capability-aware results ([#14306](https://github.com/sanity-io/sanity/issues/14306)) ([7de17c2](https://github.com/sanity-io/sanity/commit/7de17c29494b392553cae32fbf3e9fc010883695))

### Performance Improvements

* **core:** consolidate equality checks on dequal/lite and domain comparators ([#14501](https://github.com/sanity-io/sanity/issues/14501)) ([fccc674](https://github.com/sanity-io/sanity/commit/fccc67448c5f5777ecdeb2e7690ca4a8f85ca229))
## [6.12.0](https://github.com/sanity-io/sanity/compare/v6.11.0...v6.12.0) (2026-09-01)

### Features

* **validation:** add headless document validation package ([#14093](https://github.com/sanity-io/sanity/issues/14093)) ([51f4486](https://github.com/sanity-io/sanity/commit/51f448658213df354afb61746b459dc94f7c10b8))
* **validation:** add stable codes to validation markers ([#14137](https://github.com/sanity-io/sanity/issues/14137)) ([e92ea70](https://github.com/sanity-io/sanity/commit/e92ea704d74e5013bfbe091edb85e3298b5330f6))
* **validation:** add workspace compatibility overload ([#14224](https://github.com/sanity-io/sanity/issues/14224)) ([a9a24b9](https://github.com/sanity-io/sanity/commit/a9a24b9e100a21f5e9d73f374bb644f7097f6fe4))
