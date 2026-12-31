# Change Log

All notable changes to this project will be documented in this file.
See [Conventional Commits](https://conventionalcommits.org) for commit guidelines.
## [7.2.0](https://github.com/sanity-io/sanity/compare/v7.1.0...v7.2.0) (2026-12-31)

### Features

* **core:** add stable data-sanity-portable-text attributes ([#17507](https://github.com/sanity-io/sanity/issues/17507)) ([e73dccd](https://github.com/sanity-io/sanity/commit/e73dccd82369750ace71daf170432b3587821ada))
* **core:** show which app made an edit in document history and the status bar ([#17617](https://github.com/sanity-io/sanity/issues/17617)) ([da5f8a6](https://github.com/sanity-io/sanity/commit/da5f8a62d985ac68021d98777ece83c7b3484585))
* **radar:** replace total js with loginready and toolready boot js in sqrl ([#17502](https://github.com/sanity-io/sanity/issues/17502)) ([9e9dc16](https://github.com/sanity-io/sanity/commit/9e9dc16df3e575d1f58b5ebda3b7c722ea3aac78))
* **structure:** show document pane borders while there is more to scroll ([#17644](https://github.com/sanity-io/sanity/issues/17644)) ([e11da89](https://github.com/sanity-io/sanity/commit/e11da8957fda68fe394dd48aa2e4055133989f3f))
* **studio:** handle read-only dataset (402) and frozen content (409) write errors ([#17586](https://github.com/sanity-io/sanity/issues/17586)) ([829bc7e](https://github.com/sanity-io/sanity/commit/829bc7ec293dcfa944c7cd3532d7dbe28f1a8f25))

### Bug Fixes

* **approvals:** send dependency bumps that move a package between gated versions to a person ([#17614](https://github.com/sanity-io/sanity/issues/17614)) ([057c9ff](https://github.com/sanity-io/sanity/commit/057c9ffee9335e3a9ca06ec4a636143ff579bb12))
* **core:** correct wrong agent guidance and give skills one home ([#17619](https://github.com/sanity-io/sanity/issues/17619)) ([aeff374](https://github.com/sanity-io/sanity/commit/aeff374988180c60a457faf45086d2f6300e4a14))
* **core:** import traversal helpers from @portabletext/traversal ([5a78299](https://github.com/sanity-io/sanity/commit/5a78299850d2722ecb738585a7dd7733bea93291))
* **core:** keep releases tool open when activity documents query fails ([#17622](https://github.com/sanity-io/sanity/issues/17622)) ([cd7946e](https://github.com/sanity-io/sanity/commit/cd7946ee727b2a450d430895e30abfbc062444e7))
* **core:** only indent nested fields for the gutter when the form has marks to show ([#17641](https://github.com/sanity-io/sanity/issues/17641)) ([72db846](https://github.com/sanity-io/sanity/commit/72db8465377edadeec3b9934d753d8c05685efbd))
* **core:** resolve the variant type of version documents for history events ([#17556](https://github.com/sanity-io/sanity/issues/17556)) ([3993565](https://github.com/sanity-io/sanity/commit/3993565b2e81430332d2cd18a614bdb50cc0755b))
* **core:** show dataset not found screen instead of crashing ([#17582](https://github.com/sanity-io/sanity/issues/17582)) ([edfca8c](https://github.com/sanity-io/sanity/commit/edfca8c4c8a351d688b0824938d6a89c5eebc540))
* **core:** style asset source dialogs when embedded ([#17524](https://github.com/sanity-io/sanity/issues/17524)) ([165bda6](https://github.com/sanity-io/sanity/commit/165bda60454db2e41f39bda6268e4a03057ad14c))
* **core:** style embedded studios like standalone ones ([#17452](https://github.com/sanity-io/sanity/issues/17452)) ([e65a1b9](https://github.com/sanity-io/sanity/commit/e65a1b997d8ca5408ba229b92d0a8ed47a0ea33a))
* **core:** style release document search when embedded ([#17517](https://github.com/sanity-io/sanity/issues/17517)) ([bf5b896](https://github.com/sanity-io/sanity/commit/bf5b896ecb6374b34b69904abe1536a68d66fac7))
* **core:** wrap long urls in field validation tooltip ([#17632](https://github.com/sanity-io/sanity/issues/17632)) ([1760512](https://github.com/sanity-io/sanity/commit/176051215c735ed1e43be29fd94904b09a82bb8e))
* **deps:** consolidate open dependency updates ([#17581](https://github.com/sanity-io/sanity/issues/17581)) ([baf9985](https://github.com/sanity-io/sanity/commit/baf99855dc0d078f5bbf1b1dab9d5a73b86abca1))
* **deps:** update dependency @sanity/cli to ^8.43.1 ([#17603](https://github.com/sanity-io/sanity/issues/17603)) ([ed18c1c](https://github.com/sanity-io/sanity/commit/ed18c1c3c1c18c1558ffcba147373c7defe8fc37))
* **deps:** update dependency @sanity/comlink to ^4.1.2 ([#17565](https://github.com/sanity-io/sanity/issues/17565)) ([a74118e](https://github.com/sanity-io/sanity/commit/a74118ed59ae06f69ece1498f965b3a97d9866c4))
* **deps:** update dependency @sanity/presentation-comlink to ^2.2.6 ([#17564](https://github.com/sanity-io/sanity/issues/17564)) ([9c31ffc](https://github.com/sanity-io/sanity/commit/9c31ffc508b5e106a43550c349d36c9429c7cd13))
* **deps:** update dependency motion to ^15.0.3 ([#17540](https://github.com/sanity-io/sanity/issues/17540)) ([33e3e7f](https://github.com/sanity-io/sanity/commit/33e3e7f7fd77897f6598e856690faae3ca7d4e1d))
* **deps:** update dev-non-major ([#17663](https://github.com/sanity-io/sanity/issues/17663)) ([0ec08d7](https://github.com/sanity-io/sanity/commit/0ec08d71ef2ba546f58cd253c0c388fccb710d65))
* **deps:** update typescript-tooling to ^0.23.11 ([#17573](https://github.com/sanity-io/sanity/issues/17573)) ([3afa6d4](https://github.com/sanity-io/sanity/commit/3afa6d443ea49bf8f11e3b2567999db9ccef6b0b))
* **presentation:** keep the locations banner height while locations resolve ([#17640](https://github.com/sanity-io/sanity/issues/17640)) ([1249ce1](https://github.com/sanity-io/sanity/commit/1249ce1c22c1a8c0744566d7e92f87c2fe1f7a5e))
* **presentation:** resolve union types of items in nested arrays ([#17541](https://github.com/sanity-io/sanity/issues/17541)) ([b6dc70a](https://github.com/sanity-io/sanity/commit/b6dc70a4e6833b5f09ef794eea2dd4bcca74a07c))
* **radar:** filter non-runtime hot-patches and fix sqrl breakdown ([#17490](https://github.com/sanity-io/sanity/issues/17490)) ([eee8dc2](https://github.com/sanity-io/sanity/commit/eee8dc2fc13cdcb4f4431dae7ed895c606a2e34b))
* **releases:** stop the version chip opening an empty menu when releases are off ([#17630](https://github.com/sanity-io/sanity/issues/17630)) ([e529b73](https://github.com/sanity-io/sanity/commit/e529b734b0789c8ebe6f27e66416b7a191b722ba))
* **structure:** await the outcome of document operations in actions and dialogs ([#17608](https://github.com/sanity-io/sanity/issues/17608)) ([98a1a42](https://github.com/sanity-io/sanity/commit/98a1a428c9f0b02430fe517ef23d78b246c1b4ae))
* **structure:** keep inspector menu items aligned with their inspectors ([#17489](https://github.com/sanity-io/sanity/issues/17489)) ([d724ed1](https://github.com/sanity-io/sanity/commit/d724ed1f83ced7d694b598421fb52ab7de1bf103))
* **structure:** open duplicate in drafts perspective when duplicating from published ([#17508](https://github.com/sanity-io/sanity/issues/17508)) ([9307cb1](https://github.com/sanity-io/sanity/commit/9307cb19a37e2282a7f54db1a1eb84503db36e7e))
* **structure:** read the scheduled publish banner naturally for relative dates ([#17629](https://github.com/sanity-io/sanity/issues/17629)) ([77e6596](https://github.com/sanity-io/sanity/commit/77e65961c0307dec8c569d37e0f7b03060c3b3a5))
* **structure:** restore the size of the saving status icon ([#17584](https://github.com/sanity-io/sanity/issues/17584)) ([eed49bd](https://github.com/sanity-io/sanity/commit/eed49bda73851d1d011db11e9d04e6d7504ee1bb))
* **structure:** show the draft after unpublishing in the published perspective ([#17601](https://github.com/sanity-io/sanity/issues/17601)) ([2cf650c](https://github.com/sanity-io/sanity/commit/2cf650c5f3712ea06b69ddd0ead4689415f1cc20))
* **structure:** stop repeating the reason in document action error toasts ([#17638](https://github.com/sanity-io/sanity/issues/17638)) ([e96b5e0](https://github.com/sanity-io/sanity/commit/e96b5e0f183002526a8f4a1a337708fc79439e80))
* **structure:** style footer and timeline popovers when embedded ([#17516](https://github.com/sanity-io/sanity/issues/17516)) ([687e547](https://github.com/sanity-io/sanity/commit/687e547553274229ac8cb6ac3574c6365e3d54b6))
* **structure:** wait for the restore before leaving a deleted document ([#17583](https://github.com/sanity-io/sanity/issues/17583)) ([92dfa8e](https://github.com/sanity-io/sanity/commit/92dfa8ee20789ff51e34de9fecf7cb191490e95a))
* **tasks:** provide comments-v2 context in task views story ([#17531](https://github.com/sanity-io/sanity/issues/17531)) ([f1ee574](https://github.com/sanity-io/sanity/commit/f1ee574335ae735c01cf9e4b6c4933cf472f5492))
* **test-studio:** rename schema deploy token and fail with a clear error if missing ([#17628](https://github.com/sanity-io/sanity/issues/17628)) ([9114c4a](https://github.com/sanity-io/sanity/commit/9114c4a928e423c6ef2a7ff7ea904db95a4e5889))

### Performance Improvements

* **core:** eliminate quadratic work in preview props, batch teardown, and array form state ([#17427](https://github.com/sanity-io/sanity/issues/17427)) ([f28927f](https://github.com/sanity-io/sanity/commit/f28927fbb38d0a22e26191473f9efe3fa3f5c2c7))
## [7.1.0](https://github.com/sanity-io/sanity/compare/v7.0.0...v7.1.0) (2026-12-15)

### Features

* **core:** add a shared inventory model for versions across surfaces ([#15879](https://github.com/sanity-io/sanity/issues/15879)) ([b439b6e](https://github.com/sanity-io/sanity/commit/b439b6e684f22327c31c0c9e9966f809a326734c))
* **core:** create a variant for the open beta ([#15995](https://github.com/sanity-io/sanity/issues/15995)) ([db24c25](https://github.com/sanity-io/sanity/commit/db24c2534bb1a0c37c2a50038c32462d3817d866))
* **core:** group the Create variant picker like the Variants menu and make it read as a select ([#15902](https://github.com/sanity-io/sanity/issues/15902)) ([32e2b82](https://github.com/sanity-io/sanity/commit/32e2b82e5decd3a59860319483d1816882b62eab))
* **core:** read the version inventory from the shared model and add a paged version feed ([#15880](https://github.com/sanity-io/sanity/issues/15880)) ([44a4ffc](https://github.com/sanity-io/sanity/commit/44a4ffc8b92513901a6c4556ea616637524ae866))
* **core:** show the deploy command to register a studio ([#17399](https://github.com/sanity-io/sanity/issues/17399)) ([d698305](https://github.com/sanity-io/sanity/commit/d698305fc2a4de077e094c8addb19989fd01f1df))
* **structure:** add stable data-sanity-document-breadcrumb attribute ([#17423](https://github.com/sanity-io/sanity/issues/17423)) ([3b5a200](https://github.com/sanity-io/sanity/commit/3b5a2000d009f1cf0b893705362d33af656324e9))
* **structure:** copy values from the inspect inspector ([#17357](https://github.com/sanity-io/sanity/issues/17357)) ([4466db1](https://github.com/sanity-io/sanity/commit/4466db152a1d4d521ce9c4a7bfdb17c3ff4a201b))
* **structure:** open fields in the form from the inspect inspector ([#17384](https://github.com/sanity-io/sanity/issues/17384)) ([09bbb43](https://github.com/sanity-io/sanity/commit/09bbb43326615f82018de544850c1734a539143f))
* **structure:** turn the inspect dialog into a document inspector ([#17342](https://github.com/sanity-io/sanity/issues/17342)) ([cd812ed](https://github.com/sanity-io/sanity/commit/cd812edd6869f7396edbddf3b1147995f48c64d9))
* **vision:** show service worker answered queries in the Network tab ([#17393](https://github.com/sanity-io/sanity/issues/17393)) ([1fc0172](https://github.com/sanity-io/sanity/commit/1fc01726b7be7de41f221b132980c739e3167788))

### Bug Fixes

* **core:** focus the navbar menu search on open and keep audience row icons in their own column ([#17361](https://github.com/sanity-io/sanity/issues/17361)) ([a96508b](https://github.com/sanity-io/sanity/commit/a96508bef389c33fe48aa3b688f845020def3acf))
* **core:** match the audience menu spacing to the release menu ([#17353](https://github.com/sanity-io/sanity/issues/17353)) ([40cd526](https://github.com/sanity-io/sanity/commit/40cd52643b66586f867ffb70d84ca1a8232b694f))
* **core:** only read captureOwnerStack in development ([#17380](https://github.com/sanity-io/sanity/issues/17380)) ([019c310](https://github.com/sanity-io/sanity/commit/019c3100de3f7ed8a9597ff130f5ae5629dcbd5c))
* **core:** put releasing background listeners back behind a beta flag ([#17386](https://github.com/sanity-io/sanity/issues/17386)) ([db8644d](https://github.com/sanity-io/sanity/commit/db8644d70b4fc5fec0a827f201e78a05d8da4d6f))
* **core:** remove the overflow handling from the searchable perspective menus ([#17444](https://github.com/sanity-io/sanity/issues/17444)) ([0b9c694](https://github.com/sanity-io/sanity/commit/0b9c6942ce8503401667ee4cae5a27248f4f23c7))
* **core:** rename the ui5 css variables the prefixed tokens bump missed ([#17316](https://github.com/sanity-io/sanity/issues/17316)) ([72cd19d](https://github.com/sanity-io/sanity/commit/72cd19d2a536d74b3fdf1f991047795cde64007d))
* **core:** restore the 4px inset of studio menus ([#17350](https://github.com/sanity-io/sanity/issues/17350)) ([493c3b2](https://github.com/sanity-io/sanity/commit/493c3b2ac8e1e66822aa1467efa6a4a2278f476c))
* **core:** show inline changes in multi-line text fields when read-only ([#16514](https://github.com/sanity-io/sanity/issues/16514)) ([1b39574](https://github.com/sanity-io/sanity/commit/1b39574f3ba5dd627faca4791477e7fee2c8ec13))
* **core:** stop retrying preview fetches on non-transient 4xx errors ([#17438](https://github.com/sanity-io/sanity/issues/17438)) ([010a3df](https://github.com/sanity-io/sanity/commit/010a3dfe558db606ee96d68b86ee9e52b24f0881))
* **core:** the navbar perspective menus for the open beta ([#15831](https://github.com/sanity-io/sanity/issues/15831)) ([8996cd1](https://github.com/sanity-io/sanity/commit/8996cd19ee92ba20328ca187c234105ec85f6bf5))
* **deps:** update dependency @portabletext/plugin-markdown-shortcuts to ^9.0.35 ([#17381](https://github.com/sanity-io/sanity/issues/17381)) ([bdc8485](https://github.com/sanity-io/sanity/commit/bdc8485d113d4a1b4536f9e513be36e3c1ecf49f))
* **deps:** update dependency @portabletext/sanity-bridge to ^5.0.3 ([#17318](https://github.com/sanity-io/sanity/issues/17318)) ([b624b61](https://github.com/sanity-io/sanity/commit/b624b6127a505e4202d0c028be567b4a6c6ec3e5))
* **deps:** update dependency @sanity/cli to ^8.40.0 ([#17314](https://github.com/sanity-io/sanity/issues/17314)) ([ad30bc2](https://github.com/sanity-io/sanity/commit/ad30bc2ef195cd6aaeec0a9b7f52629335a9735d))
* **deps:** update dependency @sanity/cli to ^8.40.1 ([#17328](https://github.com/sanity-io/sanity/issues/17328)) ([db4c595](https://github.com/sanity-io/sanity/commit/db4c5954330ec2ac3b42e1ef5d176885f455269d))
* **deps:** update dependency @sanity/cli to ^8.41.0 ([#17417](https://github.com/sanity-io/sanity/issues/17417)) ([fa1edb9](https://github.com/sanity-io/sanity/commit/fa1edb99d65451c555205de0bfac74ddd518de42))
* **deps:** update dependency @sanity/cli to ^8.42.0 ([#17453](https://github.com/sanity-io/sanity/issues/17453)) ([8740c54](https://github.com/sanity-io/sanity/commit/8740c546bee6f9d6a52cf67a3eb36224598541c9))
* **deps:** update dependency motion to ^15.0.2 ([#17338](https://github.com/sanity-io/sanity/issues/17338)) ([1efd145](https://github.com/sanity-io/sanity/commit/1efd14502f51cfb7585e7e52e832f75ba71c0f5d))
* **deps:** update dependency xstate to ^5.33.5 ([#17339](https://github.com/sanity-io/sanity/issues/17339)) ([25ee7d4](https://github.com/sanity-io/sanity/commit/25ee7d4213798a734e7e2dc9dc6478e2789e9713))
* **deps:** update dev-non-major ([#17298](https://github.com/sanity-io/sanity/issues/17298)) ([bd63f47](https://github.com/sanity-io/sanity/commit/bd63f47d8fd3d639b983d986af8f1edaf62d7a1d))
* **deps:** update dev-non-major ([#17335](https://github.com/sanity-io/sanity/issues/17335)) ([54e42c6](https://github.com/sanity-io/sanity/commit/54e42c6ab90e910df9687e7a5e8bce1e90a66103))
* **deps:** update dev-non-major ([#17382](https://github.com/sanity-io/sanity/issues/17382)) ([7f3e6d4](https://github.com/sanity-io/sanity/commit/7f3e6d4640dd752ba5edda6cd71cf3c1c23f6336))
* **deps:** update panda-css monorepo to ^2.7.0 ([#17419](https://github.com/sanity-io/sanity/issues/17419)) ([ad32a51](https://github.com/sanity-io/sanity/commit/ad32a51168474cb9e4d227b8520f4326763fcd19))
* **deps:** update playwright monorepo to v1.65.2 ([#17326](https://github.com/sanity-io/sanity/issues/17326)) ([61c62a1](https://github.com/sanity-io/sanity/commit/61c62a1f4914fb25a51d9855b35ca3c11eca9696))
* **deps:** update portabletext ([#17347](https://github.com/sanity-io/sanity/issues/17347)) ([12b9ff7](https://github.com/sanity-io/sanity/commit/12b9ff74327ad0344c1f8dbea6f5bc5605c0377d))
* **deps:** update sanity-sdk to ^3.20.0 ([#17383](https://github.com/sanity-io/sanity/issues/17383)) ([7edcf33](https://github.com/sanity-io/sanity/commit/7edcf3368cf0c01660ac642519d7594409cd2c86))
* **deps:** update sanity-sdk to ^3.21.0 ([#17418](https://github.com/sanity-io/sanity/issues/17418)) ([199bc3d](https://github.com/sanity-io/sanity/commit/199bc3dfe29d553ada8617bb387a1f455fd44082))
* **deps:** update storybook monorepo to ^11.0.2 ([#17324](https://github.com/sanity-io/sanity/issues/17324)) ([5f4718d](https://github.com/sanity-io/sanity/commit/5f4718dccbbbceefb4b3924d9bc79fd2a11b521e))
* **deps:** update storybook monorepo to ^11.0.5 ([#17341](https://github.com/sanity-io/sanity/issues/17341)) ([cc44dde](https://github.com/sanity-io/sanity/commit/cc44dde6d76906a9bd592ec49088d591378d0957))
* **deps:** update typescript-tooling ([#17414](https://github.com/sanity-io/sanity/issues/17414)) ([a6a9112](https://github.com/sanity-io/sanity/commit/a6a911225ad4582ac8b3adcaa5fcb9f20f6e404f))
* **deps:** update ui5 to 5.0.0-alpha.33 ([#17431](https://github.com/sanity-io/sanity/issues/17431)) ([b8c9ee9](https://github.com/sanity-io/sanity/commit/b8c9ee995959dacd3a963dc2c5ab9c627bb2ac50))
* **form:** make renderDefault callbacks safe under React Compiler ([#17410](https://github.com/sanity-io/sanity/issues/17410)) ([bb044f4](https://github.com/sanity-io/sanity/commit/bb044f4c35d2c45d28b5220dd633523eaf6f3457))
* **structure:** keep published documents from showing the draft value ([#17343](https://github.com/sanity-io/sanity/issues/17343)) ([8a245ce](https://github.com/sanity-io/sanity/commit/8a245ce80940139b4dcd6102c3734c78723990b5))
* **structure:** let the variant banner hand create variant to the document inventory again ([#17367](https://github.com/sanity-io/sanity/issues/17367)) ([b03d791](https://github.com/sanity-io/sanity/commit/b03d791318749fba9b181e1bd6d68717524fe6cd))
* **structure:** load the history of a live-edit document's leftover draft ([#17356](https://github.com/sanity-io/sanity/issues/17356)) ([1c119fb](https://github.com/sanity-io/sanity/commit/1c119fb533e25efeab522540a629a9213461c0c4))
* **structure:** name variant versions in the delete confirmation ([#17412](https://github.com/sanity-io/sanity/issues/17412)) ([bde8337](https://github.com/sanity-io/sanity/commit/bde8337c6c63c5fa3aa795fef298a6af5d61b96f))
* **structure:** open the history version perspective in DocumentPerspectiveProvider ([#17349](https://github.com/sanity-io/sanity/issues/17349)) ([e08199d](https://github.com/sanity-io/sanity/commit/e08199d56b38f50aec628ba503aefc8d6e6033b4))
* **types:** upgrade @sanity/media-library-types to v2 ([#17315](https://github.com/sanity-io/sanity/issues/17315)) ([bb01161](https://github.com/sanity-io/sanity/commit/bb011613cb29212ec7b555b344be0c568ad28466))
* **vision:** replace @sanity/ui code with lazy-loaded @pierre/highlights ([#17310](https://github.com/sanity-io/sanity/issues/17310)) ([e08c54b](https://github.com/sanity-io/sanity/commit/e08c54b56dee30fe979c8025d5668460ff08cd32))
## [7.0.0](https://github.com/sanity-io/sanity/compare/v6.28.0...v7.0.0) (2026-12-08)

### ⚠ BREAKING CHANGES

* ⁶🤷⁷ ([#16057](https://github.com/sanity-io/sanity/issues/16057))
* **engines:** set node baseline to 22.21 ([#17291](https://github.com/sanity-io/sanity/issues/17291))

### Features

* ⁶🤷⁷ ([#16057](https://github.com/sanity-io/sanity/issues/16057)) ([bd23c88](https://github.com/sanity-io/sanity/commit/bd23c8869687f89fd2b16fe53d600f0f9f713ef7))
* **sanity:** add types, v6 versions and internal exports to export-changes.json ([#17294](https://github.com/sanity-io/sanity/issues/17294)) ([a10c6a9](https://github.com/sanity-io/sanity/commit/a10c6a931c2dffbac8310ae91a712d1c8a27d841))
* **sanity:** publish the exports studio v7 moved or removed as data ([#17223](https://github.com/sanity-io/sanity/issues/17223)) ([0ca2aed](https://github.com/sanity-io/sanity/commit/0ca2aed5eb12f9e71dfcf64f4c87e378354e719a))
* **vision:** give every view-mode menu item an icon and always list documents ([#17296](https://github.com/sanity-io/sanity/issues/17296)) ([69ce514](https://github.com/sanity-io/sanity/commit/69ce514a09fa2fa04ca2e177f1dffceed18e1d88))
* **vision:** put the view-mode switcher first in its toolbar row ([#17297](https://github.com/sanity-io/sanity/issues/17297)) ([da9c5cb](https://github.com/sanity-io/sanity/commit/da9c5cb1882f104972899262fa29f600e2697ca5))

### Bug Fixes

* **deps:** keep [@sanity](https://github.com/sanity) packages linked to the workspace across major bumps ([#17285](https://github.com/sanity-io/sanity/issues/17285)) ([4968bf4](https://github.com/sanity-io/sanity/commit/4968bf4004280bd90701ec14b43273f43465598c))
* show error details in a dialog with a copy button ([#17272](https://github.com/sanity-io/sanity/issues/17272)) ([bcc7bf3](https://github.com/sanity-io/sanity/commit/bcc7bf353c200a6ba22bc475d2acd8835144bfe8))
* **vision:** restore tab order and let the view menu size to its label ([#17295](https://github.com/sanity-io/sanity/issues/17295)) ([2e5df8e](https://github.com/sanity-io/sanity/commit/2e5df8eba859ab6eddaf1b365d3f8ef8722a6a82))

### Miscellaneous Chores

* **engines:** set node baseline to 22.21 ([#17291](https://github.com/sanity-io/sanity/issues/17291)) ([ef1e7ae](https://github.com/sanity-io/sanity/commit/ef1e7ae1bae154182b5ff9cf2fec369975dcc07f))
## [6.28.0](https://github.com/sanity-io/sanity/compare/v6.27.0...v6.28.0) (2026-12-08)

### Features

* **bench:** add vision tool fetch query scenario ([#17000](https://github.com/sanity-io/sanity/issues/17000)) ([5e3e8fd](https://github.com/sanity-io/sanity/commit/5e3e8fdfb1c5e624e699e34dcb98aa3ab65a6b1a))
* **bench:** add visionTool scenario for the style migration census ([#16983](https://github.com/sanity-io/sanity/issues/16983)) ([3a97944](https://github.com/sanity-io/sanity/commit/3a97944d6690299f28497eee68550f2ba06be372))
* **core:** add the config context helpers by their workspace names and name the replacement in the v7 Source notices ([#17161](https://github.com/sanity-io/sanity/issues/17161)) ([ac41214](https://github.com/sanity-io/sanity/commit/ac41214c29e799b0a9da8dc2884b3d210065f096))
* **core:** export the names v7 moves to the internals entries from the same paths ([#17100](https://github.com/sanity-io/sanity/issues/17100)) ([8ce3e84](https://github.com/sanity-io/sanity/commit/8ce3e846e829cc4e93ddb202dad99daaafb906ed))
* **core:** find the canvas app id from the applications api ([#17236](https://github.com/sanity-io/sanity/issues/17236)) ([ef983bb](https://github.com/sanity-io/sanity/commit/ef983bb34c30ae37ed31cd4d5eab08fc16e98c7a))
* **core:** find the deployed studio from the applications api ([#17209](https://github.com/sanity-io/sanity/issues/17209)) ([b2d3b2c](https://github.com/sanity-io/sanity/commit/b2d3b2c49a90366a012d8e19f31bbf2bc5427f2a))
* **dashboard:** expose dashboard config helper ([#17022](https://github.com/sanity-io/sanity/issues/17022)) ([198b9e9](https://github.com/sanity-io/sanity/commit/198b9e93293908698740eb618725feac164890b0))
* **scheduled-publishing:** add usage telemetry to legacy scheduled publishing ([#17131](https://github.com/sanity-io/sanity/issues/17131)) ([6d69a75](https://github.com/sanity-io/sanity/commit/6d69a7519b302b43b9fb0e30522dfa7c1f2979dd))
* **schema:** export validationFromManifest from _internal ([#16838](https://github.com/sanity-io/sanity/issues/16838)) ([5bce5b9](https://github.com/sanity-io/sanity/commit/5bce5b98d1908c57bf2031735a4dac045faaa807))
* **structure:** the comparison view for the open beta ([#16178](https://github.com/sanity-io/sanity/issues/16178)) ([1ec5dba](https://github.com/sanity-io/sanity/commit/1ec5dbaee992ea84e41bc554ebebc0709f28bec9))

### Bug Fixes

* **bench:** tag next-major backfills under their series branch ([#16997](https://github.com/sanity-io/sanity/issues/16997)) ([1dc4767](https://github.com/sanity-io/sanity/commit/1dc4767ee24018b21407a3a698513c4cc075aa7f))
* **bench:** unblock historical harness install under pnpm 12.23 ([#17001](https://github.com/sanity-io/sanity/issues/17001)) ([941f762](https://github.com/sanity-io/sanity/commit/941f762f5db6db5c6ba3c8becd11bc313d69a5a2))
* **ci:** tag release bundles with the version the manifest stores ([#17242](https://github.com/sanity-io/sanity/issues/17242)) ([9dff63e](https://github.com/sanity-io/sanity/commit/9dff63e4ec62cb9577bed2377fd59c006e928045))
* **comments:** handle comments without an author ([#17036](https://github.com/sanity-io/sanity/issues/17036)) ([10d823b](https://github.com/sanity-io/sanity/commit/10d823bd42dcbb59c574cd634013a3d4eea35912))
* **comments:** show an empty state when an organization has no comments store ([#17106](https://github.com/sanity-io/sanity/issues/17106)) ([e29b7e9](https://github.com/sanity-io/sanity/commit/e29b7e9ac0f5dc15231b1b795538a010fb5b963e))
* **comments:** show the comments error state when the listener fails ([#17132](https://github.com/sanity-io/sanity/issues/17132)) ([1bbce3a](https://github.com/sanity-io/sanity/commit/1bbce3a5c6c7d422b7ce713ca0ba10470a90642d))
* **core:** deprecate the unstable_sources workspace option that v7 removes ([#17053](https://github.com/sanity-io/sanity/issues/17053)) ([be18fff](https://github.com/sanity-io/sanity/commit/be18fff26bd1dab038765c05c80eab608a61a565))
* **core:** detect unclaimed projects via robot role ([#16982](https://github.com/sanity-io/sanity/issues/16982)) ([2ccfd49](https://github.com/sanity-io/sanity/commit/2ccfd499198c71c262d6fa46efea7dd95a18ec1b))
* **core:** export ConfigResolutionError as a value in the built typings again ([#17138](https://github.com/sanity-io/sanity/issues/17138)) ([c77c83e](https://github.com/sanity-io/sanity/commit/c77c83ef482c142f591723362ccad54b12011fc7))
* **core:** keep federated asset source module ids correct on sanity sdk 3.19 ([#17086](https://github.com/sanity-io/sanity/issues/17086)) ([43a8f08](https://github.com/sanity-io/sanity/commit/43a8f08523bbfe437c8accd3254f6702b7401c62))
* **core:** keep the debug params hashchange listener for the life of the page ([#17249](https://github.com/sanity-io/sanity/issues/17249)) ([6288de1](https://github.com/sanity-io/sanity/commit/6288de1ea4a467812807394c8c30b8286ecadfed))
* **core:** keep the navbar height when variants are enabled ([#17116](https://github.com/sanity-io/sanity/issues/17116)) ([f2985d9](https://github.com/sanity-io/sanity/commit/f2985d94f0581de898c2beec48fca501318fb61b))
* **core:** preserve rendering context across iframe reloads ([#17111](https://github.com/sanity-io/sanity/issues/17111)) ([c4619a5](https://github.com/sanity-io/sanity/commit/c4619a57cb098a06f68465a9ff0a13cfea059fbf))
* **core:** stop deprecating the locale definition API on the sanity root ([#17024](https://github.com/sanity-io/sanity/issues/17024)) ([1bef62e](https://github.com/sanity-io/sanity/commit/1bef62e54ba3cb0ed6776f655e3340bfb3713541))
* **deps:** update @sanity/cli to ^8.38.0 and sanity-sdk to ^3.18.0 ([#17030](https://github.com/sanity-io/sanity/issues/17030)) ([674090f](https://github.com/sanity-io/sanity/commit/674090fdc36f89ff8393e6579b774569c6d1a709))
* **deps:** update dependency @sanity/cli to ^8.37.1 (main) ([#16977](https://github.com/sanity-io/sanity/issues/16977)) ([4455b6e](https://github.com/sanity-io/sanity/commit/4455b6e5a9f43cf656f192ca12d13819d942e7b6))
* **deps:** update dependency @sanity/cli to ^8.38.1 (main) ([#17026](https://github.com/sanity-io/sanity/issues/17026)) ([9cf8e9b](https://github.com/sanity-io/sanity/commit/9cf8e9b63285a9013dd9e8a3beae43e62c6c5827))
* **deps:** update dependency @sanity/cli to ^8.38.2 ([#17124](https://github.com/sanity-io/sanity/issues/17124)) ([05b65d5](https://github.com/sanity-io/sanity/commit/05b65d5a05b3dc7661d0a98f28fbb62c4cf6949a))
* **deps:** update dependency @sanity/cli to ^8.39.0 ([#17156](https://github.com/sanity-io/sanity/issues/17156)) ([a142637](https://github.com/sanity-io/sanity/commit/a142637d4626eab9c3752e7769230eecf6e8d033))
* **deps:** update dependency @sanity/cli to ^8.39.1 ([#17169](https://github.com/sanity-io/sanity/issues/17169)) ([305e704](https://github.com/sanity-io/sanity/commit/305e704232b43b3c74e731e93951bbc1792a397c))
* **deps:** update dependency @sanity/icons to ^5.4.1 ([#17244](https://github.com/sanity-io/sanity/issues/17244)) ([d3be447](https://github.com/sanity-io/sanity/commit/d3be4477815078947e80bd9e7d3173a7b2d794af))
* **deps:** update dependency get-it to ^9.8.0 ([#17247](https://github.com/sanity-io/sanity/issues/17247)) ([be706ba](https://github.com/sanity-io/sanity/commit/be706ba95cc9f0c4b31453485a1a04723eccaebe))
* **deps:** update dependency motion to v15 (main) ([#17255](https://github.com/sanity-io/sanity/issues/17255)) ([3aab9d3](https://github.com/sanity-io/sanity/commit/3aab9d31451821f716a83f2f3fcebe0c31edc396))
* **deps:** update dev-non-major ([#16978](https://github.com/sanity-io/sanity/issues/16978)) ([9355122](https://github.com/sanity-io/sanity/commit/9355122b3b8a33cfbc3954d4cc2c6e01810bdd57))
* **deps:** update dev-non-major ([#17063](https://github.com/sanity-io/sanity/issues/17063)) ([9b32916](https://github.com/sanity-io/sanity/commit/9b32916fb02076debcaa697082534a480db814a7))
* **deps:** update dev-non-major ([#17246](https://github.com/sanity-io/sanity/issues/17246)) ([e92d330](https://github.com/sanity-io/sanity/commit/e92d33092b50859f1684c2d6b625689c1fd7c83d))
* **deps:** update portabletext ([#17205](https://github.com/sanity-io/sanity/issues/17205)) ([efb49d5](https://github.com/sanity-io/sanity/commit/efb49d5da7970871c08ca712fd31938f7cfaf052))
* **deps:** update sanity-sdk to ^3.19.0 ([#17133](https://github.com/sanity-io/sanity/issues/17133)) ([085fee2](https://github.com/sanity-io/sanity/commit/085fee281de9ec4607d5843066716fa6479f00da))
* **deps:** update storybook monorepo to ^10.6.10 ([#17143](https://github.com/sanity-io/sanity/issues/17143)) ([5a9adba](https://github.com/sanity-io/sanity/commit/5a9adbad396ad5ee39461ef18c30c4ac558e547c))
* **deps:** update storybook monorepo to v11 (main) ([#17157](https://github.com/sanity-io/sanity/issues/17157)) ([c14045b](https://github.com/sanity-io/sanity/commit/c14045bb87176a7ff6fe568873df667a74fe5da9))
* **deps:** update typescript-tooling ([#17193](https://github.com/sanity-io/sanity/issues/17193)) ([353efc0](https://github.com/sanity-io/sanity/commit/353efc0b6d768549cc4d5db04295097e4f0090ed))
* **engine-confidence:** remove stale exclusions and keep scoring when the register drifts ([#17217](https://github.com/sanity-io/sanity/issues/17217)) ([ae4ce77](https://github.com/sanity-io/sanity/commit/ae4ce7730df5e6b31a67d14c383d24e86decb009))
* **form:** load private hotspot images with a signed request ([#17033](https://github.com/sanity-io/sanity/issues/17033)) ([75a333d](https://github.com/sanity-io/sanity/commit/75a333d4f425c2469e06c1e8f70e9e3462258ee6))
* **form:** render collapsible chevrons at readable size ([#17264](https://github.com/sanity-io/sanity/issues/17264)) ([117813f](https://github.com/sanity-io/sanity/commit/117813f1789be6c2a7bcb4677999c7988c2f5c53))
* **form:** step back one dialog when the header close button is clicked ([#17168](https://github.com/sanity-io/sanity/issues/17168)) ([27e2453](https://github.com/sanity-io/sanity/commit/27e245380199aed026252299842f579dd0b4776b))
* **image-input:** prevent loading overlay from getting stuck on cached images ([#17190](https://github.com/sanity-io/sanity/issues/17190)) ([2c59c19](https://github.com/sanity-io/sanity/commit/2c59c199d1d9d02c670806560b0e849ca9feb2ed))
* **mutator:** don't share recursive descenders between sibling matchers ([#16068](https://github.com/sanity-io/sanity/issues/16068)) ([7c434d6](https://github.com/sanity-io/sanity/commit/7c434d65c8250a1224c7a76b03baf4ac361476db))
* **mutator:** rebuild the local document when an own edit was stored differently ([#16739](https://github.com/sanity-io/sanity/issues/16739)) ([f50731d](https://github.com/sanity-io/sanity/commit/f50731d2ee0ac97d8aea9ad09933af0bb21b15f0))
* **releases:** show publish as the primary action for undecided releases ([#17016](https://github.com/sanity-io/sanity/issues/17016)) ([047ba68](https://github.com/sanity-io/sanity/commit/047ba68949e121dd36a5001071969cd04d7478e8))
## [6.27.0](https://github.com/sanity-io/sanity/compare/v6.26.0...v6.27.0) (2026-12-02)

### Features

* **cli:** expose dashboard definition helper ([#16896](https://github.com/sanity-io/sanity/issues/16896)) ([6c0b99a](https://github.com/sanity-io/sanity/commit/6c0b99a6c3c2a0e814aa5f1f3fe669849d18c277))
* **core:** deprecate the public exports that Studio v7 removes or moves ([#16879](https://github.com/sanity-io/sanity/issues/16879)) ([f4f0513](https://github.com/sanity-io/sanity/commit/f4f0513af82c0e89dfeacd097b745f8cb30d1f21))
* **structure:** export DocumentPaneNode from the internals structure entry ([#16876](https://github.com/sanity-io/sanity/issues/16876)) ([8a9af58](https://github.com/sanity-io/sanity/commit/8a9af583237bc57f083bade03f1891c8030a9d57))

### Bug Fixes

* **core:** deprecate the @sanity/types values that v7 stops re-exporting from sanity ([#16967](https://github.com/sanity-io/sanity/issues/16967)) ([9ebb887](https://github.com/sanity-io/sanity/commit/9ebb8876032b0cdfb16e6ad5955d9beff478aac4))
* **core:** deprecate the re-exports from other packages that v7 moves or removes ([#16938](https://github.com/sanity-io/sanity/issues/16938)) ([9e84daa](https://github.com/sanity-io/sanity/commit/9e84daa370768f86c47e686cab1afcf82ad5d431))
* **core:** drop isDev from the v6 internals entry ([#16901](https://github.com/sanity-io/sanity/issues/16901)) ([8b5cd8d](https://github.com/sanity-io/sanity/commit/8b5cd8d86162c912490ee83b0b389d7b83fcba74))
* **core:** drop the v7 deprecations of the exports v7 keeps on sanity and sanity/presentation ([#16949](https://github.com/sanity-io/sanity/issues/16949)) ([5e37055](https://github.com/sanity-io/sanity/commit/5e370552d89a3eced5504455e47239aa07457420))
* **core:** handle rejections of commits cancelled by a terminal error ([#16522](https://github.com/sanity-io/sanity/issues/16522)) ([65a432d](https://github.com/sanity-io/sanity/commit/65a432d3c34190c0bf25b80550c0d02d05e081e5))
* **core:** keep published variants read-only in the compare versions view ([#16672](https://github.com/sanity-io/sanity/issues/16672)) ([fa4e5b5](https://github.com/sanity-io/sanity/commit/fa4e5b55cd689724bfc8a5e862950a047ef83ff1))
* **core:** keep v6 from saying v7 removes the type-only exports v7 has to keep ([#16958](https://github.com/sanity-io/sanity/issues/16958)) ([f98ea24](https://github.com/sanity-io/sanity/commit/f98ea24fa867e8a84e627e0ceb9dc8f8e99e3c0e))
* **core:** let variant condition menus extend past the create variant dialog ([#16836](https://github.com/sanity-io/sanity/issues/16836)) ([4300c66](https://github.com/sanity-io/sanity/commit/4300c66876670146487990e1bc28d43fcc8874e7))
* **core:** look the v6 declaration of a type-only export up the same way in both rule callers ([#16963](https://github.com/sanity-io/sanity/issues/16963)) ([9510e09](https://github.com/sanity-io/sanity/commit/9510e09cef8cc0c7609a0c69bf49f26d57bbf518))
* **core:** restore NO_UPSELL_DATA so the internals entry builds ([#16859](https://github.com/sanity-io/sanity/issues/16859)) ([9acc6f6](https://github.com/sanity-io/sanity/commit/9acc6f661e99a72355171942d9627962c97af73f))
* **core:** retry commits that fail with a transaction conflict ([#16523](https://github.com/sanity-io/sanity/issues/16523)) ([1ce3421](https://github.com/sanity-io/sanity/commit/1ce3421753dcd22404d215b1d66b20521f66ed3b))
* **core:** say v7 removes the exports it keeps only on internal entries and scheduled publishing ([#16934](https://github.com/sanity-io/sanity/issues/16934)) ([23fca2b](https://github.com/sanity-io/sanity/commit/23fca2b0b4c1c4a055a49bb5a8deb1d8b9cfeff9))
* **core:** tag every v6 declaration with exactly one release tag ([#16862](https://github.com/sanity-io/sanity/issues/16862)) ([aa582dc](https://github.com/sanity-io/sanity/commit/aa582dc569a9922272b839b82e4ff1abfdb1545e))
* **core:** treat published variants with a null bundle id as published ([#16932](https://github.com/sanity-io/sanity/issues/16932)) ([1f7cb8e](https://github.com/sanity-io/sanity/commit/1f7cb8e29680d0d68d1c0db6a450c982ce996d22))
* **core:** wait for the grants on a new addon dataset before the first task is created ([#16965](https://github.com/sanity-io/sanity/issues/16965)) ([f11e9ee](https://github.com/sanity-io/sanity/commit/f11e9eedff5389fd54dbdf8de08088e5c1ab9afe))
* **form:** keep slug generate button height stable when generation fails ([#16473](https://github.com/sanity-io/sanity/issues/16473)) ([cace72f](https://github.com/sanity-io/sanity/commit/cace72f4c1ee28cb4f0ec72159534588a33a6924))
* **form:** scroll options list of primitives into view when focused ([#16895](https://github.com/sanity-io/sanity/issues/16895)) ([762e45b](https://github.com/sanity-io/sanity/commit/762e45be760a32fec3811d6ac189ffff686ff35a))
* **image:** reset crop and hotspot when browsing an image for a named image type ([#16423](https://github.com/sanity-io/sanity/issues/16423)) ([995ffd4](https://github.com/sanity-io/sanity/commit/995ffd4bf4922017c534244af1e4f52c8c810a6f))
* **mutator:** build the server copy of a document from listener effects ([#16487](https://github.com/sanity-io/sanity/issues/16487)) ([d24ef33](https://github.com/sanity-io/sanity/commit/d24ef33364dada35448be02ee8b3f32814f3c40e))
* **presentation:** send refresh for edits to variant documents ([#16259](https://github.com/sanity-io/sanity/issues/16259)) ([56e1df9](https://github.com/sanity-io/sanity/commit/56e1df92bf5f2f676384d04501171de45e1c0f16))
* **structure:** clear the scheduled draft perspective when switching variant in the document pane ([#15894](https://github.com/sanity-io/sanity/issues/15894)) ([2386cd2](https://github.com/sanity-io/sanity/commit/2386cd231d1555c58938f1f24fe393c79b3adbb4))
* **structure:** correct the v7 deprecation texts of sanity/desk ([#16931](https://github.com/sanity-io/sanity/issues/16931)) ([e6b64d7](https://github.com/sanity-io/sanity/commit/e6b64d7a2bae0f6bd1c341d7e949342a37e3d11d))
* **structure:** keep the hovered versions flyout open while the arrow keys move the document list ([#16946](https://github.com/sanity-io/sanity/issues/16946)) ([3fbfa8e](https://github.com/sanity-io/sanity/commit/3fbfa8e9980911e8fd21250cf093b7c74123dc07))
## [6.26.0](https://github.com/sanity-io/sanity/compare/v6.25.0...v6.26.0) (2026-12-01)

### Features

* **core:** add cli internals entry ([#16766](https://github.com/sanity-io/sanity/issues/16766)) ([3ea2e49](https://github.com/sanity-io/sanity/commit/3ea2e496712071b7d203c17e566ff4aca9f082b2))
* **core:** add content variants telemetry events ([#16526](https://github.com/sanity-io/sanity/issues/16526)) ([4464c6e](https://github.com/sanity-io/sanity/commit/4464c6e81a59fb45aeaa52b0aff8afdd8e4929f7))
* **core:** add v7 subpath exports to v6 for plugin forward compatibility ([#16086](https://github.com/sanity-io/sanity/issues/16086)) ([a8c8e1e](https://github.com/sanity-io/sanity/commit/a8c8e1eb5aab393418837241963c124df3277173))
* **core:** always release listeners in background tabs ([705e57f](https://github.com/sanity-io/sanity/commit/705e57f577b8cc368d16068bce55b5fe6646de5e))
* **core:** detect and log Studio listener stalls behind the connection limit ([#16171](https://github.com/sanity-io/sanity/issues/16171)) ([0ade578](https://github.com/sanity-io/sanity/commit/0ade57820a26fcac3abaa33e2bb624444383d149))
* **core:** draw the variant mark from sanity icons ([#16802](https://github.com/sanity-io/sanity/issues/16802)) ([6be4b08](https://github.com/sanity-io/sanity/commit/6be4b0863f1263035c87e812840df0ecb837bdc7))
* **core:** one menu system for studio menus ([#16110](https://github.com/sanity-io/sanity/issues/16110)) ([078a93a](https://github.com/sanity-io/sanity/commit/078a93a0c2654c7f11477af4b821bba127f56523))
* **core:** set requestTagPrefix for embedded studio sdk instance ([#16727](https://github.com/sanity-io/sanity/issues/16727)) ([ea6fdb9](https://github.com/sanity-io/sanity/commit/ea6fdb9f4a03a0e95b7a738e445d1385120d7ef6))
* **presentation:** toggle for the document panel ([#16559](https://github.com/sanity-io/sanity/issues/16559)) ([ec47c83](https://github.com/sanity-io/sanity/commit/ec47c83e2cd3b65996268783ae46ea77d23f3639))
* **structure:** open beta document banners and variant banners ([#16715](https://github.com/sanity-io/sanity/issues/16715)) ([a7cac5f](https://github.com/sanity-io/sanity/commit/a7cac5fcef4c5af5e1912bf08da5b7de0dfb6876))
* **telemetry:** add shard context to listener events and fix zero-mutation resume reporting ([#16484](https://github.com/sanity-io/sanity/issues/16484)) ([7143794](https://github.com/sanity-io/sanity/commit/71437946d9156c31969007935965a2dcea212b41))
* **validation:** accept locally known reference types ([#16713](https://github.com/sanity-io/sanity/issues/16713)) ([e0974c6](https://github.com/sanity-io/sanity/commit/e0974c6b82eb2318fd895ba71b788c99ba80a241))
* **vision:** drop the beta.redesign warning and make the option a type error ([#16568](https://github.com/sanity-io/sanity/issues/16568)) ([7c3761b](https://github.com/sanity-io/sanity/commit/7c3761b9dd420dd32f178acc531196ac0fe1625d))
* **vision:** record usage of every classic vision action ([#16555](https://github.com/sanity-io/sanity/issues/16555)) ([5e2baa9](https://github.com/sanity-io/sanity/commit/5e2baa93b3fb98b1d55a530be7d56f450c2f1deb))
* **vision:** remove the redesigned vision beta ([#16560](https://github.com/sanity-io/sanity/issues/16560)) ([997f2aa](https://github.com/sanity-io/sanity/commit/997f2aa135cf87e9d781dcfc40c81b834dad4bcc))
* **vision:** stamp telemetry events with the package version ([#16586](https://github.com/sanity-io/sanity/issues/16586)) ([5c22983](https://github.com/sanity-io/sanity/commit/5c22983c5609af552af81b05b613f376a7d181b0))

### Bug Fixes

* **ci:** fail and retry the e2e preview deploy when vercel deploy fails ([#16710](https://github.com/sanity-io/sanity/issues/16710)) ([11c56e1](https://github.com/sanity-io/sanity/commit/11c56e17ac12732849035460ea3920fe850f132f))
* **comments:** restore compact origin badge height ([#16507](https://github.com/sanity-io/sanity/issues/16507)) ([59f832e](https://github.com/sanity-io/sanity/commit/59f832ea9ee1c3a0f9ecef8db0377b28584ba0e0))
* **core:** check releases.enabled for release links and release detail ([#16670](https://github.com/sanity-io/sanity/issues/16670)) ([d691904](https://github.com/sanity-io/sanity/commit/d691904bd481aa0573fb20f49a06c4d6d8aedd41))
* **core:** check whether releases are on, and fall back from a link perspective the studio has no use for ([#16289](https://github.com/sanity-io/sanity/issues/16289)) ([c05550b](https://github.com/sanity-io/sanity/commit/c05550bfa2702bdffcdaa0e2ac7f4ed9222e6ea5))
* **core:** defer to the @sanity/scheduled-publishing plugin when it is installed ([#16704](https://github.com/sanity-io/sanity/issues/16704)) ([f00ca2b](https://github.com/sanity-io/sanity/commit/f00ca2b641d451a1ad5212317ae289496e3e026d))
* **core:** disable polling for seen announcements preference ([#16510](https://github.com/sanity-io/sanity/issues/16510)) ([5ab34b2](https://github.com/sanity-io/sanity/commit/5ab34b2988bccfa23a021b6ec57a86d9daa99e0a))
* **core:** fall back for unknown route and stored values used as lookup keys ([#16273](https://github.com/sanity-io/sanity/issues/16273)) ([ed1b6b2](https://github.com/sanity-io/sanity/commit/ed1b6b2ea2526102132d4638c4fc5af60b266260))
* **core:** keep a commit's transaction id across retries ([#16250](https://github.com/sanity-io/sanity/issues/16250)) ([1eb6dce](https://github.com/sanity-io/sanity/commit/1eb6dce1bdfe08e43feb446855ff2a2cd143eefd))
* **core:** match proposed changes row highlight to release rows ([#16504](https://github.com/sanity-io/sanity/issues/16504)) ([c838662](https://github.com/sanity-io/sanity/commit/c838662fcb93eff05b69a41f87a90dcafba78c68))
* **core:** read preferences the instance cannot store as unset instead of throwing ([#16703](https://github.com/sanity-io/sanity/issues/16703)) ([56dd103](https://github.com/sanity-io/sanity/commit/56dd10353cf3807179e6ca23ba4b5855fbac476a))
* **core:** stop exporting ReleaseDetailLinkClicked from any sanity entry ([#16796](https://github.com/sanity-io/sanity/issues/16796)) ([accd62b](https://github.com/sanity-io/sanity/commit/accd62bbdb1cb933144709b0c6077ae967f96175))
* **core:** use the slash form for the private internals subpath exports (SAPP-5071) ([#16721](https://github.com/sanity-io/sanity/issues/16721)) ([e9a560b](https://github.com/sanity-io/sanity/commit/e9a560ba505c4343436a328bbc3fc2fa923fa133))
* **deps:** downgrade react-i18next to v17 on main ([#16750](https://github.com/sanity-io/sanity/issues/16750)) ([04eadbb](https://github.com/sanity-io/sanity/commit/04eadbb67cced1eeb2c09c19dffb57e71e28f782))
* **deps:** update codemirror ([#16692](https://github.com/sanity-io/sanity/issues/16692)) ([d5933c8](https://github.com/sanity-io/sanity/commit/d5933c832bc76b896f04da9e43e413688ea1b46c))
* **deps:** update dependency @portabletext/toolkit to ^6.1.0 ([#16530](https://github.com/sanity-io/sanity/issues/16530)) ([c04492d](https://github.com/sanity-io/sanity/commit/c04492dedab1e896e7dd0fb2cadb3337b9a166c9))
* **deps:** update dependency @sanity/cli to ^8.35.0 ([#16531](https://github.com/sanity-io/sanity/issues/16531)) ([96cedec](https://github.com/sanity-io/sanity/commit/96cedec33da6db15c67f06e6e05c72ddae585d97))
* **deps:** update dependency @sanity/cli to ^8.36.0 ([#16681](https://github.com/sanity-io/sanity/issues/16681)) ([fab6938](https://github.com/sanity-io/sanity/commit/fab6938eb439f17f059818f2d55d738427a7385b))
* **deps:** update dependency @sanity/cli to ^8.37.0 (main) ([#16743](https://github.com/sanity-io/sanity/issues/16743)) ([37fc423](https://github.com/sanity-io/sanity/commit/37fc4231fe9bc9607b6dd994f781d8f38aa416de))
* **deps:** update dependency groq-js to ^2.0.4 (main) ([#16699](https://github.com/sanity-io/sanity/issues/16699)) ([ee67c4b](https://github.com/sanity-io/sanity/commit/ee67c4b6534aaeddf8f30ab2d977911b64ccb87c))
* **deps:** update dev-non-major ([#16536](https://github.com/sanity-io/sanity/issues/16536)) ([6c852ac](https://github.com/sanity-io/sanity/commit/6c852acf6ad0bf47d0a60b08e71d90271b132261))
* **deps:** update dev-non-major ([#16664](https://github.com/sanity-io/sanity/issues/16664)) ([5578bbd](https://github.com/sanity-io/sanity/commit/5578bbdb002568ce9573a24797bc326b168638ac))
* **deps:** update dev-non-major (main) ([#16723](https://github.com/sanity-io/sanity/issues/16723)) ([9c91e63](https://github.com/sanity-io/sanity/commit/9c91e638d0b4316d7eb74c54151c2415d6cc982f))
* **deps:** update portabletext (main) ([#16552](https://github.com/sanity-io/sanity/issues/16552)) ([46c7af6](https://github.com/sanity-io/sanity/commit/46c7af62bad5aec0b6c728f6214b8b918824da8d))
* **deps:** update sanity-sdk to ^3.17.0 ([#16565](https://github.com/sanity-io/sanity/issues/16565)) ([bef3fcf](https://github.com/sanity-io/sanity/commit/bef3fcf93fccf8ea3338a63c72f01bfd2e169274))
* **deps:** update storybook monorepo to ^10.6.9 ([#16711](https://github.com/sanity-io/sanity/issues/16711)) ([98cdec0](https://github.com/sanity-io/sanity/commit/98cdec01163964fb794cd14cfe49dd9fae361150))
* **deps:** update vitest monorepo to ^5.1.2 ([#16690](https://github.com/sanity-io/sanity/issues/16690)) ([87b3f19](https://github.com/sanity-io/sanity/commit/87b3f190c8f897bf2af59329888e79f1a3a1f38a))
* **form:** classify undefined array item keys as missing ([#15126](https://github.com/sanity-io/sanity/issues/15126)) ([1d13f16](https://github.com/sanity-io/sanity/commit/1d13f16e3f1dc8d90d60badc473cf5f39926d2e2))
* **form:** keep empty array items when a read-only form closes them ([#16537](https://github.com/sanity-io/sanity/issues/16537)) ([2c5e1a4](https://github.com/sanity-io/sanity/commit/2c5e1a40ff422fa5d213d32b8761378cf2a4ac90))
* **presentation:** handle a missing main document without crashing ([#16799](https://github.com/sanity-io/sanity/issues/16799)) ([967f8bf](https://github.com/sanity-io/sanity/commit/967f8bf0e6b65139f806365501b2590d28d79e70))
* **releases:** batch history reads of archived releases and preview expired documents ([#16474](https://github.com/sanity-io/sanity/issues/16474)) ([c6cfce1](https://github.com/sanity-io/sanity/commit/c6cfce16f823ca8a95549b248c5433a701051b53))
* **releases:** cap the archived release cache and fit the retention tooltip ([#16624](https://github.com/sanity-io/sanity/issues/16624)) ([fbfee4f](https://github.com/sanity-io/sanity/commit/fbfee4f9f1ef1accb16c388c6a191ddf6cd4947c))
* **releases:** remove error dot from classic perspective nav ([#16677](https://github.com/sanity-io/sanity/issues/16677)) ([2c45e64](https://github.com/sanity-io/sanity/commit/2c45e64668802420eb05defac4a0ad763fcb9ab6))
* **structure:** recover the structure tool from pane resolution errors on navigation ([#16175](https://github.com/sanity-io/sanity/issues/16175)) ([b6eb31b](https://github.com/sanity-io/sanity/commit/b6eb31b0478261ab1c93b936c044998241ac71a7))
* **structure:** restore long arrays and menus on narrow screens ([#16696](https://github.com/sanity-io/sanity/issues/16696)) ([97af56b](https://github.com/sanity-io/sanity/commit/97af56bb5911631a92bd8829a65feeb81cb9cfb5))
* **structure:** show only the people on the open version in the document header ([#16534](https://github.com/sanity-io/sanity/issues/16534)) ([419463c](https://github.com/sanity-io/sanity/commit/419463c711185ff1fc06b8066af061980981664a))
* **structure:** the document header for the open beta ([#15833](https://github.com/sanity-io/sanity/issues/15833)) ([d1a81b3](https://github.com/sanity-io/sanity/commit/d1a81b377179006162b8f24fb14d79d24dbe1ec3))
* **test-studio:** only list releases in structure when releases are enabled ([#16669](https://github.com/sanity-io/sanity/issues/16669)) ([bbf3e33](https://github.com/sanity-io/sanity/commit/bbf3e33fe184edcbf514c4e76681c58f8145134a))

### Performance Improvements

* **bench:** add a listener stall bench ([#16173](https://github.com/sanity-io/sanity/issues/16173)) ([3549ce7](https://github.com/sanity-io/sanity/commit/3549ce7488544caf04472f29ae638d68fe239e8e))
* **bench:** measure the js each step of a first studio visit loads ([#16490](https://github.com/sanity-io/sanity/issues/16490)) ([97c5f0e](https://github.com/sanity-io/sanity/commit/97c5f0e8e664858e712b765636bbd56e49c9c242))
## [6.25.0](https://github.com/sanity-io/sanity/compare/v6.24.0...v6.25.0) (2026-11-24)

### Features

* add experimental support for OAuth auth store ([#15799](https://github.com/sanity-io/sanity/issues/15799)) ([1131780](https://github.com/sanity-io/sanity/commit/1131780fd9260f07f06e113f84b2ea28addc0e3f))
* ask for the login form on the first oauth sign-in after sign-out ([#16168](https://github.com/sanity-io/sanity/issues/16168)) ([09e2051](https://github.com/sanity-io/sanity/commit/09e2051a24df5b951f929ca5296a3e3076eaa673))
* **core:** add sanity/i18n entry point ([#16161](https://github.com/sanity-io/sanity/issues/16161)) ([b88ee73](https://github.com/sanity-io/sanity/commit/b88ee73425c124a352c6f5b60f7a848d4545ef29))
* **core:** fall back to fetch on data store listener failures ([#15988](https://github.com/sanity-io/sanity/issues/15988)) ([004cfe6](https://github.com/sanity-io/sanity/commit/004cfe68b4bbb804d292b599842affa9713743b7))
* **core:** report how the media library asset source resolves to telemetry ([#16213](https://github.com/sanity-io/sanity/issues/16213)) ([d461512](https://github.com/sanity-io/sanity/commit/d4615126fdac5003ee66cc58b193f3b016cab82e))
* **core:** show listener counts in studio diagnostics ([#16231](https://github.com/sanity-io/sanity/issues/16231)) ([84f82b3](https://github.com/sanity-io/sanity/commit/84f82b3f6043208f16c7d1ede5ce0e3cd5e2ab62))
* **core:** show the connection error dialog for non-transient listener failures ([#16055](https://github.com/sanity-io/sanity/issues/16055)) ([fe5804b](https://github.com/sanity-io/sanity/commit/fe5804b94a8acf389472b46436491a2e7fa532a0))
* **core:** warn in dev when a tab holds too many open listeners ([#16172](https://github.com/sanity-io/sanity/issues/16172)) ([7f8eaaa](https://github.com/sanity-io/sanity/commit/7f8eaaa68254caf794401b45584882e16da2c665))
* **releases:** add release schema types from the releases plugin ([#16196](https://github.com/sanity-io/sanity/issues/16196)) ([4d61795](https://github.com/sanity-io/sanity/commit/4d617957a1d58a6d58d6f279ae5547762b4fd989))
* **release:** suggest which version to promote to stable after each release ([#16234](https://github.com/sanity-io/sanity/issues/16234)) ([2419e6c](https://github.com/sanity-io/sanity/commit/2419e6cdab736b7c75755a5f682cd7fda30a408f))
* **sanity:** fall back to fetch on document id set listener failures ([#15878](https://github.com/sanity-io/sanity/issues/15878)) ([f1c5699](https://github.com/sanity-io/sanity/commit/f1c5699760dfa50d72ea7f9dcb453b3702546edd))
* **sanity:** relinquish listeners when app backgrounded ([#16159](https://github.com/sanity-io/sanity/issues/16159)) ([b89800e](https://github.com/sanity-io/sanity/commit/b89800e8a27ebfee5bd80716a301f97915fb7b11))
* **structure:** add a stable attribute for hiding the document footer ([#16254](https://github.com/sanity-io/sanity/issues/16254)) ([5b37ce8](https://github.com/sanity-io/sanity/commit/5b37ce853e4e96ebd13539e9c0676e5086014431))
* **structure:** add telemetry for the history and review changes pane ([#13875](https://github.com/sanity-io/sanity/issues/13875)) ([16948db](https://github.com/sanity-io/sanity/commit/16948db923a50e6a99e5e5fd297840209788124b))
* **structure:** send the open document's type to the Dashboard ([#16219](https://github.com/sanity-io/sanity/issues/16219)) ([9f914e4](https://github.com/sanity-io/sanity/commit/9f914e4978535263299fe038e386d135df2269b7))

### Bug Fixes

* ask for login form after authorization server refuses account ([#16197](https://github.com/sanity-io/sanity/issues/16197)) ([11148d0](https://github.com/sanity-io/sanity/commit/11148d0bddf0b8fed329c9ba7a92e97d3f29ad72))
* **core:** allow clipboard writes in the media library iframe ([#16380](https://github.com/sanity-io/sanity/issues/16380)) ([ab13abc](https://github.com/sanity-io/sanity/commit/ab13abc5ebd4fb8bace9827db2070279f450b45c))
* **core:** clear addon dataset fetch errors after a later load ([#16065](https://github.com/sanity-io/sanity/issues/16065)) ([a8748e9](https://github.com/sanity-io/sanity/commit/a8748e9a56a3e494c6a4aa7e4c3c09fc15f7d78b))
* **core:** keep the navbar 49px tall so its bottom shadow shows above every pane ([#16316](https://github.com/sanity-io/sanity/issues/16316)) ([5b485bc](https://github.com/sanity-io/sanity/commit/5b485bccff7b38d859d1a6c56814c31a7ee0a82e))
* **core:** leave Escape to federated asset source views ([#16202](https://github.com/sanity-io/sanity/issues/16202)) ([7b45cf2](https://github.com/sanity-io/sanity/commit/7b45cf20c9c88f1a0c9b939b61f41ccd51a18d8f))
* **core:** migrate to mendoza v6 incremental entry ([#16384](https://github.com/sanity-io/sanity/issues/16384)) ([b248f40](https://github.com/sanity-io/sanity/commit/b248f40121debfa1a7104d525571f5d392786087))
* **core:** prefer local dev servers over deployed apps for federated asset sources ([#16118](https://github.com/sanity-io/sanity/issues/16118)) ([1ac408e](https://github.com/sanity-io/sanity/commit/1ac408e254eafb9198502f7121c79afecf5dadfb))
* **core:** round the module version-check timestamp to 60 seconds ([#15795](https://github.com/sanity-io/sanity/issues/15795)) ([0b4c6f1](https://github.com/sanity-io/sanity/commit/0b4c6f1245f344950c3496cef5fe5029bb8381b3))
* **core:** send the project resource indicator on oauth sign-in ([#16164](https://github.com/sanity-io/sanity/issues/16164)) ([1e94679](https://github.com/sanity-io/sanity/commit/1e946799dd3cd6f690bd0e5729fcbc76bf6463d8))
* **core:** show logged out when translog requests fails ([#15619](https://github.com/sanity-io/sanity/issues/15619)) ([adf2697](https://github.com/sanity-io/sanity/commit/adf269799b45252892595d48c43ac031d9ca3175))
* **core:** show the document versions status from before variants when variants are off ([#16270](https://github.com/sanity-io/sanity/issues/16270)) ([d605325](https://github.com/sanity-io/sanity/commit/d605325cd9cab33d8ea83d3d312b9efda87be628))
* **deps:** update @sanity/cli to ^8.33.0 ([#16240](https://github.com/sanity-io/sanity/issues/16240)) ([65b934f](https://github.com/sanity-io/sanity/commit/65b934f2532ad96a489f61a7459452b699da4e1a))
* **deps:** update @sanity/cli to ^8.34.0 ([#16370](https://github.com/sanity-io/sanity/issues/16370)) ([38822db](https://github.com/sanity-io/sanity/commit/38822dbf42fcc0c6662bf548e6e758903f1c7bed))
* **deps:** update dependency @sanity/cli to ^8.31.0 ([#16129](https://github.com/sanity-io/sanity/issues/16129)) ([4cf053f](https://github.com/sanity-io/sanity/commit/4cf053f6b5ab6060f46304d52b2b04dc7c7c813d))
* **deps:** update dependency @sanity/cli to ^8.32.0 ([#16201](https://github.com/sanity-io/sanity/issues/16201)) ([95c9c5f](https://github.com/sanity-io/sanity/commit/95c9c5fccc7241b7a7c0b196bde9d11264775673))
* **deps:** update dependency @sanity/cli to ^8.32.1 ([#16218](https://github.com/sanity-io/sanity/issues/16218)) ([1465ddc](https://github.com/sanity-io/sanity/commit/1465ddc6b2780277630eec4bb01bc092f1c12520))
* **deps:** update dependency @sanity/cli to ^8.33.0 ([#16242](https://github.com/sanity-io/sanity/issues/16242)) ([837ef1c](https://github.com/sanity-io/sanity/commit/837ef1cd9ca98644ce646bcff2936f979d303bc8))
* **deps:** update dependency @sanity/cli to ^8.34.0 ([#16372](https://github.com/sanity-io/sanity/issues/16372)) ([6773d86](https://github.com/sanity-io/sanity/commit/6773d86ab43562d5b88af9e2c8cfb9c677d6f94a))
* **deps:** update dependency @sanity/mutate to ^0.18.4 ([#16312](https://github.com/sanity-io/sanity/issues/16312)) ([7ba1a37](https://github.com/sanity-io/sanity/commit/7ba1a3771a1ae0a01ae148a8163ff859211e904b))
* **deps:** update dependency groq-js to ^2.0.2 ([#16207](https://github.com/sanity-io/sanity/issues/16207)) ([cc5e59c](https://github.com/sanity-io/sanity/commit/cc5e59c3399f13eddc8a87d1c29fce8337c67994))
* **deps:** update dependency groq-js to ^2.0.3 ([#16210](https://github.com/sanity-io/sanity/issues/16210)) ([21574f9](https://github.com/sanity-io/sanity/commit/21574f955cd0b8166d738adba47acebcae9bae77))
* **deps:** update dev-non-major ([#16283](https://github.com/sanity-io/sanity/issues/16283)) ([2f5be44](https://github.com/sanity-io/sanity/commit/2f5be44f6a645589963b9bbfe098a9aeb974aa58))
* **deps:** update panda-css monorepo to ^2.6.0 ([#16243](https://github.com/sanity-io/sanity/issues/16243)) ([9804b9e](https://github.com/sanity-io/sanity/commit/9804b9ecfb5158b57ac8748b6dc7cb5499601bf9))
* **deps:** update playwright monorepo to v1.65.1 ([#16139](https://github.com/sanity-io/sanity/issues/16139)) ([6357d9e](https://github.com/sanity-io/sanity/commit/6357d9e115948a7cab198b2ac4973c4642c79625))
* **deps:** update storybook monorepo to ^10.6.8 ([#16275](https://github.com/sanity-io/sanity/issues/16275)) ([c544497](https://github.com/sanity-io/sanity/commit/c5444977f3615fd7d1715b8c0f236942fc75f619))
* **deps:** update vitest monorepo to ^5.1.1 ([#16208](https://github.com/sanity-io/sanity/issues/16208)) ([52be281](https://github.com/sanity-io/sanity/commit/52be28199920fa38d99cac6a62beccb5e5d68b51))
* drop an oauth pair whose refresh token has expired ([#16163](https://github.com/sanity-io/sanity/issues/16163)) ([f60d778](https://github.com/sanity-io/sanity/commit/f60d778e54b9e7cec914bf9518c66a9fc00e0dea))
* **form:** keep long file names inside the file input ([#16376](https://github.com/sanity-io/sanity/issues/16376)) ([c294319](https://github.com/sanity-io/sanity/commit/c2943190840772b7501830bf34cf1aa791bc176f))
* **form:** show dialog breadcrumb overflow menu ([dae4f68](https://github.com/sanity-io/sanity/commit/dae4f68aa7636786bff59ca9bcb24dc4b7a9f5c2)), closes [#16215](https://github.com/sanity-io/sanity/issues/16215)
* keep waiting for the listener when it reconnects before welcome ([#16119](https://github.com/sanity-io/sanity/issues/16119)) ([be4f5d9](https://github.com/sanity-io/sanity/commit/be4f5d9c5559a2d40cef01c59debb787edf91874))
* **releases:** check release permissions per release ([#16260](https://github.com/sanity-io/sanity/issues/16260)) ([d5b0a87](https://github.com/sanity-io/sanity/commit/d5b0a87764772eb2d305009f2658968737ed7db3))
* **releases:** stop version chip scroll from scrolling parent frames ([#16249](https://github.com/sanity-io/sanity/issues/16249)) ([f275238](https://github.com/sanity-io/sanity/commit/f275238fb0067cde74454eb69d6cfed32d3eddd4))
* sign out of every workspace from the user menu ([#16052](https://github.com/sanity-io/sanity/issues/16052)) ([995f16c](https://github.com/sanity-io/sanity/commit/995f16cf128e2c3edd7f88c9c49640cc22e945f2))
* **skills:** match subpath imports in migration progress script ([7ace450](https://github.com/sanity-io/sanity/commit/7ace4506849191f7355a827962533e20cbd3b2bf))
* **storybook:** mount the app sdk resource provider in the test wrapper ([#16278](https://github.com/sanity-io/sanity/issues/16278)) ([d53e8ac](https://github.com/sanity-io/sanity/commit/d53e8acdcc3413434dceceec15ba02ec2ac0d15b))
* **structure:** enable compare versions when the document group has other versions ([#16397](https://github.com/sanity-io/sanity/issues/16397)) ([76bd139](https://github.com/sanity-io/sanity/commit/76bd1398eedd10c53cd87645069bd8e115f372b5))
* **structure:** show status on singleton list items ([#16132](https://github.com/sanity-io/sanity/issues/16132)) ([3b26428](https://github.com/sanity-io/sanity/commit/3b2642879a106bea199eb73633a9b48b2b9bb82b))
* **validation:** satisfy oxlint no-unsafe-class-instance-assignment ([#16383](https://github.com/sanity-io/sanity/issues/16383)) ([48ef048](https://github.com/sanity-io/sanity/commit/48ef048560493e3dcd7296378d4f51c9105d6e15))
## [6.24.0](https://github.com/sanity-io/sanity/compare/v6.23.0...v6.24.0) (2026-11-17)

### Features

* **core:** add allowNonSingletonDocuments option to singleton definitions ([848422a](https://github.com/sanity-io/sanity/commit/848422ae4a643e9751c3d6b6c4ea6a8f4fa824da))
* **core:** check document pair permissions through the global listener ([#16076](https://github.com/sanity-io/sanity/issues/16076)) ([735f29d](https://github.com/sanity-io/sanity/commit/735f29d719ee18b1e5122bb6c7ecc5d6825d6c43))
* **core:** load v2 federated asset sources ([#16096](https://github.com/sanity-io/sanity/issues/16096)) ([c606876](https://github.com/sanity-io/sanity/commit/c606876ce06a6d13c46158dfd5c248589c590a5a))
* **core:** read and write Studio preferences through the App SDK ([#16061](https://github.com/sanity-io/sanity/issues/16061)) ([d50d964](https://github.com/sanity-io/sanity/commit/d50d96424b3978196c75d0a291d9725ec85fa67f))
* **core:** support scheduling publish for draft variants ([#15889](https://github.com/sanity-io/sanity/issues/15889)) ([4dab3a6](https://github.com/sanity-io/sanity/commit/4dab3a6e0663793a9b49ae6fd117e32ee8e24c74))
* **core:** validate documents through the global listener in useValidationStatus ([#15759](https://github.com/sanity-io/sanity/issues/15759)) ([44866f5](https://github.com/sanity-io/sanity/commit/44866f5cd5bc033d3c31e999d2138cf1e3b5a692))
* **schema:** serialize preview.select of user types into the schema manifest ([#16015](https://github.com/sanity-io/sanity/issues/16015)) ([d28b4ce](https://github.com/sanity-io/sanity/commit/d28b4ce28224bfe069dd34af8ff9a112433cfb06))
* **telemetry:** add deprecated config usage tracking before v7 removal ([#15786](https://github.com/sanity-io/sanity/issues/15786)) ([13ebe9f](https://github.com/sanity-io/sanity/commit/13ebe9f25792af8bfb9db054979f5be4debfe23c))
* **variants:** load the content variants upsell from the journey endpoint ([#15839](https://github.com/sanity-io/sanity/issues/15839)) ([c06cb5f](https://github.com/sanity-io/sanity/commit/c06cb5f26ddb130f41aa801968a49879fedb09c2))
* **vision:** record adoption of classic query operations ([#16074](https://github.com/sanity-io/sanity/issues/16074)) ([8dd2263](https://github.com/sanity-io/sanity/commit/8dd226352f995c5ddc1e23e8817eea8e15c7df72))

### Bug Fixes

* **canvas:** look up a document's versions on the global listener ([#15990](https://github.com/sanity-io/sanity/issues/15990)) ([32c1e52](https://github.com/sanity-io/sanity/commit/32c1e5239ce3c3f5ca49e80546f406537d0428a9))
* **core:** export the document pair listener type ([#16067](https://github.com/sanity-io/sanity/issues/16067)) ([d489aa8](https://github.com/sanity-io/sanity/commit/d489aa8bae548192e6c5d2e9cc21b74854c24d67))
* **core:** give the navbar perspective menus the page as their boundary ([#15893](https://github.com/sanity-io/sanity/issues/15893)) ([bbda8a1](https://github.com/sanity-io/sanity/commit/bbda8a1d6d9f14c72d5f36b062c46d1ef47dbd87))
* **core:** group fetched and live edits into the same history events (SAPP-4861) ([#15790](https://github.com/sanity-io/sanity/issues/15790)) ([044265e](https://github.com/sanity-io/sanity/commit/044265eb1c019b7db244c7a1214bc59973a263d9))
* **core:** keep navbar at 50px height ([cbe3e5a](https://github.com/sanity-io/sanity/commit/cbe3e5a3e314b84d3e95b50e47b4faeb24ce734a))
* **core:** keep releases nav from growing the navbar ([8e02aa1](https://github.com/sanity-io/sanity/commit/8e02aa172512e3f7ae466cb0b76cdc2144710d53))
* **core:** keep selectable menu item text on the selected tone ([#15869](https://github.com/sanity-io/sanity/issues/15869)) ([56f09b0](https://github.com/sanity-io/sanity/commit/56f09b0b4edb08a5e3ec3f5d47cb6a5c8d8ade50))
* **core:** keep sentry client options assignable to browserclient ([#15994](https://github.com/sanity-io/sanity/issues/15994)) ([9fd0793](https://github.com/sanity-io/sanity/commit/9fd0793afc05a229ea0c169315076a4eb24e4e1e))
* **core:** lazily create presence session id ([#15867](https://github.com/sanity-io/sanity/issues/15867)) ([a435d78](https://github.com/sanity-io/sanity/commit/a435d78c32dbe5daa3ce5cee860fcc24f3de258a))
* **core:** release previous workspace listeners after an in-place switch ([#15349](https://github.com/sanity-io/sanity/issues/15349)) ([4ad356d](https://github.com/sanity-io/sanity/commit/4ad356d9198a539738e7a1cb1bce04d3a90fa782))
* **core:** replace navbar bottom borders with shadows ([5cdaf9c](https://github.com/sanity-io/sanity/commit/5cdaf9ca96ad42401e1cfa56a4b44bb7ddabce99))
* **core:** restore the legacy key-value store and deprecate its exports ([#16108](https://github.com/sanity-io/sanity/issues/16108)) ([f7a5d51](https://github.com/sanity-io/sanity/commit/f7a5d518afed4b7c64c92bc71fbc0bf3c0b10118))
* **core:** resync observeDocument when it falls out of sync with the listener ([#15760](https://github.com/sanity-io/sanity/issues/15760)) ([ec36c2d](https://github.com/sanity-io/sanity/commit/ec36c2db0b459e6a706de21e4de7b75a195c24d4))
* **core:** reuse the global preview listener for releases and variants ([#15758](https://github.com/sanity-io/sanity/issues/15758)) ([8e152c3](https://github.com/sanity-io/sanity/commit/8e152c329066dcec4df17666bc4da5e689ee8557))
* **core:** share one addon dataset listener between comments and tasks ([#15991](https://github.com/sanity-io/sanity/issues/15991)) ([5e2353d](https://github.com/sanity-io/sanity/commit/5e2353df2b0118d5a1fcae81c39a5751960b56b0))
* **core:** share one comments api listener per resource in comments v2 ([#15992](https://github.com/sanity-io/sanity/issues/15992)) ([3bc6700](https://github.com/sanity-io/sanity/commit/3bc6700b49ec367411215930bea2dc8683774598))
* **core:** share one listener per resource across global document reference previews ([#15843](https://github.com/sanity-io/sanity/issues/15843)) ([c571164](https://github.com/sanity-io/sanity/commit/c57116466920c6f034aaae93a18b3f99e85e99a7))
* **core:** skip invite grants via useObservable disabled option ([#14246](https://github.com/sanity-io/sanity/issues/14246)) ([30c365b](https://github.com/sanity-io/sanity/commit/30c365baf938688b9f36a579dad29298e285c8bb))
* **core:** stop update loop when a lazy schema type icon suspends in portable text ([#16092](https://github.com/sanity-io/sanity/issues/16092)) ([9c034e3](https://github.com/sanity-io/sanity/commit/9c034e3e4d058be7dafd1ab63804ec8641d516fc))
* **core:** wait for the SDK's preference list refetch instead of starting another ([#16103](https://github.com/sanity-io/sanity/issues/16103)) ([f980574](https://github.com/sanity-io/sanity/commit/f98057436db496af789ef83c139cede5cd45d6dd))
* **deps:** update @sanity/cli to ^8.30.0 ([#16134](https://github.com/sanity-io/sanity/issues/16134)) ([44a9d8c](https://github.com/sanity-io/sanity/commit/44a9d8cc1af23d8168fea67329794770975d71da))
* **deps:** update @sanity/sdk to ^3.14.0 ([#16113](https://github.com/sanity-io/sanity/issues/16113)) ([26b7b9c](https://github.com/sanity-io/sanity/commit/26b7b9c1d66d76a780b4e1a91799e2b521de6786))
* **deps:** update babel parser to 7.29.14 to fix the storybook build ([#15985](https://github.com/sanity-io/sanity/issues/15985)) ([cfb2270](https://github.com/sanity-io/sanity/commit/cfb2270dce3aa760af610844d8bd7a212eef4dbb))
* **deps:** update dependency @sanity/bifur-client to ^3.0.1 ([#15877](https://github.com/sanity-io/sanity/issues/15877)) ([60ee897](https://github.com/sanity-io/sanity/commit/60ee897f6b66dce960eeb2974d973c6d6115ba08))
* **deps:** update dependency @sanity/cli to ^8.28.2 ([#15937](https://github.com/sanity-io/sanity/issues/15937)) ([c975235](https://github.com/sanity-io/sanity/commit/c9752353fd8c9d706dd81014ce1f21a285252443))
* **deps:** update dependency @sanity/icons to ^5.3.0 ([#16010](https://github.com/sanity-io/sanity/issues/16010)) ([d55268c](https://github.com/sanity-io/sanity/commit/d55268cfd8cf0a76d1fada5daae1df00e2c674ee))
* **deps:** update dependency @sanity/icons to ^5.4.0 ([#16130](https://github.com/sanity-io/sanity/issues/16130)) ([7c3b7e7](https://github.com/sanity-io/sanity/commit/7c3b7e75df4c7c5304e0c626020995563afdf96c))
* **deps:** update dependency get-it to ^9.7.0 ([#15864](https://github.com/sanity-io/sanity/issues/15864)) ([2232df5](https://github.com/sanity-io/sanity/commit/2232df5a00979355d68c91fb1759ba98ff8340b1))
* **deps:** update dependency motion to ^14.12.0 ([#15961](https://github.com/sanity-io/sanity/issues/15961)) ([b06551e](https://github.com/sanity-io/sanity/commit/b06551ee1a48c310e9c213f75f511dd4b1f55f39))
* **deps:** update dependency motion to ^14.13.0 ([#16053](https://github.com/sanity-io/sanity/issues/16053)) ([8e7133b](https://github.com/sanity-io/sanity/commit/8e7133b55f3523109db94cc1ac70270bca85805c))
* **deps:** update dependency motion to ^14.13.0 ([#16054](https://github.com/sanity-io/sanity/issues/16054)) ([dd1106a](https://github.com/sanity-io/sanity/commit/dd1106af21de8d21661ed9e6016a21eb81350280))
* **deps:** update dependency motion to ^14.14.0 ([#16125](https://github.com/sanity-io/sanity/issues/16125)) ([76ac983](https://github.com/sanity-io/sanity/commit/76ac983a24bc7fb1c46e81f7ed500e3b69219e6d))
* **deps:** update dependency xstate to ^5.33.4 ([#15938](https://github.com/sanity-io/sanity/issues/15938)) ([91510b1](https://github.com/sanity-io/sanity/commit/91510b17258eec4a18e8ba2d1baf8c34b004ca69))
* **deps:** update dev-non-major ([#15939](https://github.com/sanity-io/sanity/issues/15939)) ([43baee0](https://github.com/sanity-io/sanity/commit/43baee05df57e91f9238e13dd2061475ec88da71))
* **deps:** update dev-non-major ([#16131](https://github.com/sanity-io/sanity/issues/16131)) ([ef730d9](https://github.com/sanity-io/sanity/commit/ef730d91af5720ca4c5b8287d7b891b4a1336d18))
* **deps:** update panda-css monorepo to ^2.5.0 ([#15962](https://github.com/sanity-io/sanity/issues/15962)) ([cb0323a](https://github.com/sanity-io/sanity/commit/cb0323a949d305d95a94249cb72fc78fe93dcc3f))
* **deps:** update playwright monorepo to v1.65.0 ([#15963](https://github.com/sanity-io/sanity/issues/15963)) ([a2bfeea](https://github.com/sanity-io/sanity/commit/a2bfeeaf3c3962f9b3f9408a368e88f70c2cea25))
* **deps:** update portabletext ([#16037](https://github.com/sanity-io/sanity/issues/16037)) ([3ebeea5](https://github.com/sanity-io/sanity/commit/3ebeea563974dfeee5f34d690fefaab38e533d6a))
* **deps:** update portabletext ([#16038](https://github.com/sanity-io/sanity/issues/16038)) ([32d56eb](https://github.com/sanity-io/sanity/commit/32d56eb7a62a4edff09bae57311a851dba72b746))
* **deps:** update storybook monorepo to ^10.6.7 ([#15940](https://github.com/sanity-io/sanity/issues/15940)) ([164f567](https://github.com/sanity-io/sanity/commit/164f56780047f010a5ce038ce676f008c8e2b1d9))
* **deps:** update typescript-tooling to ^0.23.7 ([#15941](https://github.com/sanity-io/sanity/issues/15941)) ([b092ed0](https://github.com/sanity-io/sanity/commit/b092ed0aac522514c229d2278f2d9bc378295864))
* **deps:** update vitest monorepo to ^5.1.0 ([#15965](https://github.com/sanity-io/sanity/issues/15965)) ([b02f52e](https://github.com/sanity-io/sanity/commit/b02f52edcb0c1508069769a4bb41a7c3db4a1faa))
* **form:** keep array items droppable when their drag handle mounts late ([#15999](https://github.com/sanity-io/sanity/issues/15999)) ([7129ea1](https://github.com/sanity-io/sanity/commit/7129ea16c03e0377fe306e4e13bfe63e865d1290))
* **form:** make portable text strong text visibly bold ([#15865](https://github.com/sanity-io/sanity/issues/15865)) ([1b9d7b1](https://github.com/sanity-io/sanity/commit/1b9d7b13ec6e06268aea22c3c1db1f70690c48c6))
* **form:** render nothing for hidden fields holding invalid values ([#16121](https://github.com/sanity-io/sanity/issues/16121)) ([eda4574](https://github.com/sanity-io/sanity/commit/eda4574a565f13fe3a32e5978b28c674882b36ad))
* **form:** stop the collapse chevron covering the fieldset label ([#15873](https://github.com/sanity-io/sanity/issues/15873)) ([2a38d1e](https://github.com/sanity-io/sanity/commit/2a38d1ed5fcd5494fc1257b83e1cc005fe22b1ad))
* **form:** stop the field action render loop that crashes the presentation document pane ([#15830](https://github.com/sanity-io/sanity/issues/15830)) ([75c3999](https://github.com/sanity-io/sanity/commit/75c3999dde53d5a837ad09dd1b54f3b1aef4f811))
* **lint:** resolve oxlint 1.93 and zizmor 1.32 errors on main ([#15982](https://github.com/sanity-io/sanity/issues/15982)) ([877c07c](https://github.com/sanity-io/sanity/commit/877c07c37c48c22779a827165f4c6be8e67709d0))
* **presentation:** explain missing preview secret access instead of failing to connect ([#15797](https://github.com/sanity-io/sanity/issues/15797)) ([19bce33](https://github.com/sanity-io/sanity/commit/19bce33de8458b95aa7d1d3ea1967cb01cae4c53))
* **presentation:** link back to the main document when another document is open ([#15841](https://github.com/sanity-io/sanity/issues/15841)) ([8bed8bf](https://github.com/sanity-io/sanity/commit/8bed8bfe214d7656ff3de3d2d9fbdf56cf54801c))
* **releases:** keep release metadata in sync with document changes ([#15993](https://github.com/sanity-io/sanity/issues/15993)) ([81fc53c](https://github.com/sanity-io/sanity/commit/81fc53c413c16e1f554537a0e7b5c2c4a28019e9))
* **releases:** make the release title a real link ([#16011](https://github.com/sanity-io/sanity/issues/16011)) ([33b4d39](https://github.com/sanity-io/sanity/commit/33b4d397fdd136e8d80ef5845168a89639c81941))
* **structure:** hide the document header chip scrollbar in firefox ([#16016](https://github.com/sanity-io/sanity/issues/16016)) ([7768285](https://github.com/sanity-io/sanity/commit/7768285f9946be38f6ee4f4935edabb77ba55845))
* **studio:** keep the help menu version subtitle readable when selected ([#15866](https://github.com/sanity-io/sanity/issues/15866)) ([23c508a](https://github.com/sanity-io/sanity/commit/23c508a72735c82986dc384271d68d8366937ace))
* **tasks:** scroll the collapsed structure layout when tasks are disabled ([#15812](https://github.com/sanity-io/sanity/issues/15812)) ([a6f64f5](https://github.com/sanity-io/sanity/commit/a6f64f5f8827d9f725f5deb29acfc4851b553a80))
* **validation:** keep rule levels when adding the unknown-fields check ([#15876](https://github.com/sanity-io/sanity/issues/15876)) ([042ba2f](https://github.com/sanity-io/sanity/commit/042ba2fb419673c9025d669b8737830e876e16de))
* **validation:** match stored asset extensions in accept rules ([#15781](https://github.com/sanity-io/sanity/issues/15781)) ([ca01bab](https://github.com/sanity-io/sanity/commit/ca01babd7ea1b91fccfebd6f03ad041a1ebc978a))
* **validation:** reject uri() hosts that percent-decode to forbidden characters ([#15815](https://github.com/sanity-io/sanity/issues/15815)) ([a83d5ba](https://github.com/sanity-io/sanity/commit/a83d5ba7f67ae01665634978085ce6a71b429b6d))
* **variants:** expose dialog field names, help text and errors to assistive technology ([#15966](https://github.com/sanity-io/sanity/issues/15966)) ([4888d0b](https://github.com/sanity-io/sanity/commit/4888d0be8c4f4a9406d641c4088c8b26ce9e56ee))
* **variants:** expose the current choice and filter label of variant pickers ([#15967](https://github.com/sanity-io/sanity/issues/15967)) ([e53da52](https://github.com/sanity-io/sanity/commit/e53da52d78922713fa0ab37a4c149d72f494fa16))
* **variants:** make the overview filter popover and empty state accessible ([#15968](https://github.com/sanity-io/sanity/issues/15968)) ([5291d57](https://github.com/sanity-io/sanity/commit/5291d57abb6cccbc8934544203fa8c7ed6daacdd))
* **vision:** match gutter background to editor and only highlight active line number ([#15577](https://github.com/sanity-io/sanity/issues/15577)) ([ca01867](https://github.com/sanity-io/sanity/commit/ca01867f20199060315a2a77405ab92c7877c383))
## [6.23.0](https://github.com/sanity-io/sanity/compare/v6.22.0...v6.23.0) (2026-11-10)

### Features

* **access-ui:** render advisory access-request states in shared card ([#15611](https://github.com/sanity-io/sanity/issues/15611)) ([90fa7fd](https://github.com/sanity-io/sanity/commit/90fa7fd2823867516d08311e6ca17132dfdfc680))
* **core:** add telemetry for cancelled and retried commits ([8e213a0](https://github.com/sanity-io/sanity/commit/8e213a06227d65917a57294ff2c4cd52414ef3db))
* **core:** show a compact versions popover on document list rows ([#15749](https://github.com/sanity-io/sanity/issues/15749)) ([057171e](https://github.com/sanity-io/sanity/commit/057171ee7ed7bd7afd0636122d1c1a6e22e3aa04))
* **form:** expose changed state to PTE previews and annotations ([#12988](https://github.com/sanity-io/sanity/issues/12988)) ([6e7e3a1](https://github.com/sanity-io/sanity/commit/6e7e3a1fe137f2bb357b20b57d8d81bad0a8b99d))
* **media-library:** show video thumbnails in previews ([#12268](https://github.com/sanity-io/sanity/issues/12268)) ([fd49806](https://github.com/sanity-io/sanity/commit/fd498068c73089caa676ad75cccac1cf243d298f))
* **sanity:** add served version status to document group inventory ([fc8ccc2](https://github.com/sanity-io/sanity/commit/fc8ccc2ec7ebc82340c2b0a8c35b6853128f23d4))
* **sanity:** allow base version to be specified when creating version from document group inventory ([c29319c](https://github.com/sanity-io/sanity/commit/c29319c79ff64ea20343c7f58bdcd50b13c16c5e))
* **sanity:** expand id matching to segments in path-like query strings ([918328d](https://github.com/sanity-io/sanity/commit/918328d5c1e10c86b94576eec3b010545df1fbf6))
* **sanity:** unify document group inventory version creation steps ([5b3e9bc](https://github.com/sanity-io/sanity/commit/5b3e9bc5ad0a602d0ef1005775fe1df2bb385253))
* **validation:** support workspace i18n configs in validation ([#15754](https://github.com/sanity-io/sanity/issues/15754)) ([437c370](https://github.com/sanity-io/sanity/commit/437c370fface201bbbf20ca2763ee5fc3b942f09))
* **variants:** gate variant creation on the content variants feature ([#15709](https://github.com/sanity-io/sanity/issues/15709)) ([4c1b4f1](https://github.com/sanity-io/sanity/commit/4c1b4f1621d33ca49ee9d88e423b3c94d6405414))
* **vision:** send oversized queries as a post body, load pasted curl commands, and drop the vista codename ([#15499](https://github.com/sanity-io/sanity/issues/15499)) ([ac255a8](https://github.com/sanity-io/sanity/commit/ac255a8d93a8f8b8b5a3e4c57d4c0a2aa652be0e))

### Bug Fixes

* **core:** share the shard ping across document checkouts ([#15774](https://github.com/sanity-io/sanity/issues/15774)) ([003a7a2](https://github.com/sanity-io/sanity/commit/003a7a288529221b9eef4e4fda260169970ae23b))
* **deps:** update dependency @sanity/cli to ^8.28.0 ([#15794](https://github.com/sanity-io/sanity/issues/15794)) ([b783ddf](https://github.com/sanity-io/sanity/commit/b783ddf8877566b6fa703097ef3311c2717c9ea5))
* **deps:** update portabletext ([44bc779](https://github.com/sanity-io/sanity/commit/44bc77950547c55edad9c869e87843dfa1c2fd8f))
* **deps:** update portabletext ([#15757](https://github.com/sanity-io/sanity/issues/15757)) ([0110e57](https://github.com/sanity-io/sanity/commit/0110e5782db35e656a38b8a384ab03b479474370))
* **e2e:** archive the loaded studio in the navbar chromatic snapshot ([#14882](https://github.com/sanity-io/sanity/issues/14882)) ([d96e804](https://github.com/sanity-io/sanity/commit/d96e8045ee4d436e9bdc8404480c35fe7b83e949))
* **form:** quote unsupported string patch type once ([#14933](https://github.com/sanity-io/sanity/issues/14933)) ([bedfaaf](https://github.com/sanity-io/sanity/commit/bedfaaf2a9b09a337b2d88af91b332f7ce5a2c5a))
* log out the auth store whose session was rejected ([#15788](https://github.com/sanity-io/sanity/issues/15788)) ([fccea09](https://github.com/sanity-io/sanity/commit/fccea092a0366bee8369acb371e6c81c79d04716))
* **presentation:** stop the document pane re-render loop ([#15825](https://github.com/sanity-io/sanity/issues/15825)) ([a10ddd4](https://github.com/sanity-io/sanity/commit/a10ddd4d12fc1b746f2633017349214c38098628))
* **releases:** render portable text descriptions with toPlainText instead of blanking ([#15787](https://github.com/sanity-io/sanity/issues/15787)) ([c8a890e](https://github.com/sanity-io/sanity/commit/c8a890eb857617d5d475463afd59bdebf2175ac1))
* **releases:** render releases whose description is not a string ([#15725](https://github.com/sanity-io/sanity/issues/15725)) ([e2ef7b4](https://github.com/sanity-io/sanity/commit/e2ef7b4be7af0c794708c2ee957ccfd47fccc0f3))
* repair broken lockfile ([#15840](https://github.com/sanity-io/sanity/issues/15840)) ([d02d5fc](https://github.com/sanity-io/sanity/commit/d02d5fcc7a04e971faf2ea30e0d95b6609ba1592))
* **schema:** stop listing date as a future reserved type ([#15134](https://github.com/sanity-io/sanity/issues/15134)) ([b426283](https://github.com/sanity-io/sanity/commit/b42628370802ba920cca1a258aa87327f781e47c))
* **studio:** keep the navbar color the same in every perspective ([#15657](https://github.com/sanity-io/sanity/issues/15657)) ([642b41b](https://github.com/sanity-io/sanity/commit/642b41b391147658c71db3aa5d410b511a2cc878))
* **validation:** validate reference target types ([#15736](https://github.com/sanity-io/sanity/issues/15736)) ([5b45e57](https://github.com/sanity-io/sanity/commit/5b45e570d8aa1f94d1cac13a8cdbccbcf1a4a005))
* **vision:** restore the redesign without groq-wasm top-level await ([#15803](https://github.com/sanity-io/sanity/issues/15803)) ([f625557](https://github.com/sanity-io/sanity/commit/f625557de3f875b97dcd0a4d4a56f66834677a43))
## [6.22.0](https://github.com/sanity-io/sanity/compare/v6.21.0...v6.22.0) (2026-11-03)

### Features

* **bench:** add per-navigation soft-navigation stats and report rows ([#15538](https://github.com/sanity-io/sanity/issues/15538)) ([f2e1886](https://github.com/sanity-io/sanity/commit/f2e18860baa4d865d5dd6195658f360958f62cbd))
* **bench:** add soft-navigation mode and scenario ([#15537](https://github.com/sanity-io/sanity/issues/15537)) ([d08ae23](https://github.com/sanity-io/sanity/commit/d08ae2367ef3dca716a3b87e9b82e5e8fd863785))
* **core:** add soft-navigation change classifier ([#15536](https://github.com/sanity-io/sanity/issues/15536)) ([d4b8f0e](https://github.com/sanity-io/sanity/commit/d4b8f0ef6b9cb9f5253cd2ce1ffd3861d0eeb4e7))
* **core:** name the studio as the parent of federated asset sources ([#15722](https://github.com/sanity-io/sanity/issues/15722)) ([9ab54e2](https://github.com/sanity-io/sanity/commit/9ab54e2080e627ccb9d183334b7bc9c927ca02f9))
* **core:** report soft-navigation web vitals from studio ([#15534](https://github.com/sanity-io/sanity/issues/15534)) ([245a0c0](https://github.com/sanity-io/sanity/commit/245a0c0783a5a5c1d49ded626fa937250926e33b))
* **core:** support auto-updating studios in workbench ([#15553](https://github.com/sanity-io/sanity/issues/15553)) ([6fe51da](https://github.com/sanity-io/sanity/commit/6fe51da95c8c73d6c631403bbdd70f9ab079ce85))
* **radar:** render soft-navigation web vitals in a navigation tab ([#15535](https://github.com/sanity-io/sanity/issues/15535)) ([34f50e7](https://github.com/sanity-io/sanity/commit/34f50e75411dd43ac3acae4780681f5f9a545af9))
* **radar:** store and show a core studio engine score beside the total ([#15531](https://github.com/sanity-io/sanity/issues/15531)) ([88e9dc8](https://github.com/sanity-io/sanity/commit/88e9dc8358c80a989afaca8f49e34a24cfda21c7))
* **sanity:** add soft-navigation route descriptor util ([#15532](https://github.com/sanity-io/sanity/issues/15532)) ([8c4cd64](https://github.com/sanity-io/sanity/commit/8c4cd643a25ce2fe2adaa49a9e8ce454bdd6f306))
* **sanity:** refine document group inventory ([#15713](https://github.com/sanity-io/sanity/issues/15713)) ([945d0bd](https://github.com/sanity-io/sanity/commit/945d0bd4d2342a839dce58549db6e0c573d833d1))
* **schema:** upload encoded schema descriptors ([#15681](https://github.com/sanity-io/sanity/issues/15681)) ([a43dc62](https://github.com/sanity-io/sanity/commit/a43dc627a93476a926946c57721d1b310609e856))
* **structure:** add document panel navigation with a variants menu ([#15706](https://github.com/sanity-io/sanity/issues/15706)) ([5975502](https://github.com/sanity-io/sanity/commit/59755025d52fb01bdba311d9749046ae4f042c5a))
* **structure:** open the document right away while intent links resolve ([#15683](https://github.com/sanity-io/sanity/issues/15683)) ([890ddaf](https://github.com/sanity-io/sanity/commit/890ddaf88843e9481bc26d805f47388682ebd70f))
* **validation:** warn when an asset does not match its field's accept option ([#15673](https://github.com/sanity-io/sanity/issues/15673)) ([20d67d5](https://github.com/sanity-io/sanity/commit/20d67d5eaae15ee6384984bfbecea5af7bfb5f67))

### Bug Fixes

* **core:** keep auth secrets out of the url when the studio fails to boot ([#15337](https://github.com/sanity-io/sanity/issues/15337)) ([c77bdc3](https://github.com/sanity-io/sanity/commit/c77bdc3f23a4a171b610358e9add8b60d9695ec7))
* **core:** move perspective pickers into the nav drawer on mobile ([#15659](https://github.com/sanity-io/sanity/issues/15659)) ([5162998](https://github.com/sanity-io/sanity/commit/5162998566c33794d4a5150dd53a8e717dfec086))
* **core:** restore the releases classic navbar pill when variants are off ([#15745](https://github.com/sanity-io/sanity/issues/15745)) ([b42942c](https://github.com/sanity-io/sanity/commit/b42942c8a30835118926166f74293bdc6e77f487))
* **core:** stop studio reloads from reloading workbench ([#15443](https://github.com/sanity-io/sanity/issues/15443)) ([a2b8c4c](https://github.com/sanity-io/sanity/commit/a2b8c4cec09c16b854f4e868bd815b622d012fdb))
* **deps:** update dependency @sanity/cli to ^8.25.0 ([#15648](https://github.com/sanity-io/sanity/issues/15648)) ([eab12de](https://github.com/sanity-io/sanity/commit/eab12debc16c782f904cc9c154ad7806e7b7e474))
* **deps:** update dependency @sanity/client to ^8.13.0 ([#15649](https://github.com/sanity-io/sanity/issues/15649)) ([45e94d2](https://github.com/sanity-io/sanity/commit/45e94d28b732a1f72ccfcce5e54def94b3c40c90))
* **deps:** update dependency groq-js to ^2.0.1 ([#15645](https://github.com/sanity-io/sanity/issues/15645)) ([19a70eb](https://github.com/sanity-io/sanity/commit/19a70eb429008f872ee2f47ddc69bd52e37d1c61))
* **deps:** update dependency xstate to ^5.33.3 ([#15591](https://github.com/sanity-io/sanity/issues/15591)) ([2990658](https://github.com/sanity-io/sanity/commit/2990658c3552a564387a5d75b678eae4d1b596b2))
* **deps:** update dev-non-major ([#15592](https://github.com/sanity-io/sanity/issues/15592)) ([cf8e208](https://github.com/sanity-io/sanity/commit/cf8e2088bfa265df97d1a603577298dff9d862e1))
* **deps:** update portabletext ([#15646](https://github.com/sanity-io/sanity/issues/15646)) ([c0a0e7f](https://github.com/sanity-io/sanity/commit/c0a0e7f31cd9a0c762172875beb5523f2e0cae2e))
* **deps:** update portabletext ([#15719](https://github.com/sanity-io/sanity/issues/15719)) ([fce4307](https://github.com/sanity-io/sanity/commit/fce43078ac7f37799c5065babc68499172451190))
* **deps:** update sanity-sdk to ^3.10.0 ([#15647](https://github.com/sanity-io/sanity/issues/15647)) ([9f0a730](https://github.com/sanity-io/sanity/commit/9f0a7307dae1181923bf29862f6fd409f2acd71d))
* **deps:** update sanity-sdk to ^3.12.0 ([#15726](https://github.com/sanity-io/sanity/issues/15726)) ([dab80c8](https://github.com/sanity-io/sanity/commit/dab80c8e9d9a12cfd771b1bdbad55ba884305c98))
* **deps:** upgrade `@sanity/bifur-client` to v3 ([#15734](https://github.com/sanity-io/sanity/issues/15734)) ([f89e9bc](https://github.com/sanity-io/sanity/commit/f89e9bce299cc6cb204f5b95a95031965804f06a))
* **form:** render relative-only url fields as text inputs ([#15692](https://github.com/sanity-io/sanity/issues/15692)) ([c47a3e5](https://github.com/sanity-io/sanity/commit/c47a3e58cc79aca6f52bcb282d5e0d75049bcfee))
* **presence:** stop reconnecting after authorization rejection ([#15702](https://github.com/sanity-io/sanity/issues/15702)) ([80fc682](https://github.com/sanity-io/sanity/commit/80fc682956d39501d218c353b1606b8f8c4e2ef3))
* **releases:** apply the workspace release limit wherever a release can be created ([#15603](https://github.com/sanity-io/sanity/issues/15603)) ([e23edf1](https://github.com/sanity-io/sanity/commit/e23edf1a2d0e6bfb5abfae17bb476e4095a33894))
* **releases:** hold the workspace release limit while releases load and on dialog submit ([#15687](https://github.com/sanity-io/sanity/issues/15687)) ([f26142a](https://github.com/sanity-io/sanity/commit/f26142a124dc4ccf49b0eaa0dde7bc98ec15dc1a))
* **releases:** report release permissions correctly from the dry run ([#15606](https://github.com/sanity-io/sanity/issues/15606)) ([4dffc69](https://github.com/sanity-io/sanity/commit/4dffc69acdca01ce5e41eda670e970efae49fb0f))
* remove trim from nested text ([#15701](https://github.com/sanity-io/sanity/issues/15701)) ([9fd9464](https://github.com/sanity-io/sanity/commit/9fd9464a8a4c2b39b66778552abe2ec13ed267ce))
* **router:** accept intent links without params ([#15639](https://github.com/sanity-io/sanity/issues/15639)) ([4e7479b](https://github.com/sanity-io/sanity/commit/4e7479bf1b0f8ae23c0921b3324784b5994cb77c))
* **sanity:** document inventory group overflow with scrolling ancestor ([1e0c803](https://github.com/sanity-io/sanity/commit/1e0c803deed119eb153b381c5209c4a024d27a06))
* **structure:** promote custom first action as primary for live-edit documents ([#15686](https://github.com/sanity-io/sanity/issues/15686)) ([1124da6](https://github.com/sanity-io/sanity/commit/1124da6dfbb1eaa4b0174b350bde344c4c30be5d))
* **test:** collect chromium garbage after every browser test file ([#15730](https://github.com/sanity-io/sanity/issues/15730)) ([2d3f570](https://github.com/sanity-io/sanity/commit/2d3f570d3dea52c2174730d23629ddd163b69151))
* **validation:** allow release documents to reference documents in the same release ([#15703](https://github.com/sanity-io/sanity/issues/15703)) ([0e387ce](https://github.com/sanity-io/sanity/commit/0e387ce57b385bed90e14970fe6bb4749597c403))
* **validation:** cancel abandoned reference batches ([#15652](https://github.com/sanity-io/sanity/issues/15652)) ([05ef2d9](https://github.com/sanity-io/sanity/commit/05ef2d9e0a4d2ab9579543afceb071a218c77ea1))
* **variants:** use dated api version instead of vX ([#15568](https://github.com/sanity-io/sanity/issues/15568)) ([1ada254](https://github.com/sanity-io/sanity/commit/1ada2542e6260e6df781c7054b198f6dac0ca469))
* **vision:** temporarily remove Vista imports ([128cce1](https://github.com/sanity-io/sanity/commit/128cce1e6878ff69602dcc7d60fcf942446a5afe))

### Performance Improvements

* **structure:** open intent links without resolving the whole structure ([#15661](https://github.com/sanity-io/sanity/issues/15661)) ([f3659de](https://github.com/sanity-io/sanity/commit/f3659dea975d294f3454a3c450bb63e63927c276))
* **structure:** preload the document so it is ready when its pane opens ([#15675](https://github.com/sanity-io/sanity/issues/15675)) ([9964a63](https://github.com/sanity-io/sanity/commit/9964a6383b575bc2d7b2208668f1c99a94f8b702))
* **structure:** search the structure without waiting for the document type ([#15674](https://github.com/sanity-io/sanity/issues/15674)) ([6730c94](https://github.com/sanity-io/sanity/commit/6730c94871820b4fe5ef4ebb5f3f35d779bb4c83))
## [6.21.0](https://github.com/sanity-io/sanity/compare/v6.20.0...v6.21.0) (2026-10-28)

### Features

* **bench:** add a long-session soak on the article document ([#15426](https://github.com/sanity-io/sanity/issues/15426)) ([0a29ddd](https://github.com/sanity-io/sanity/commit/0a29dddcc0898221dd3a8003276d1fdaa6643a08))
* **bench:** observe soft navigations and add a navigate step ([#15533](https://github.com/sanity-io/sanity/issues/15533)) ([1c6e955](https://github.com/sanity-io/sanity/commit/1c6e955dc505033150036060a30535c46548f53e))
* **comments-v2:** send `anchor` instead of `range` for inline comments ([#15088](https://github.com/sanity-io/sanity/issues/15088)) ([0a8e2f2](https://github.com/sanity-io/sanity/commit/0a8e2f217172fd685dc18b5c904e3eca91a4e2f8))
* **core:** download the schema from the diagnostics dialog ([#15430](https://github.com/sanity-io/sanity/issues/15430)) ([3583116](https://github.com/sanity-io/sanity/commit/358311642c06053a4aeae5944152b28147afd0e6))
* **form:** use the federated Media Library asset source view by default ([#15624](https://github.com/sanity-io/sanity/issues/15624)) ([fb31eee](https://github.com/sanity-io/sanity/commit/fb31eee39ab6dea9547e9488de56f88c3ac0914a))
* **radar:** add the sqrl studio quality score and trends banner ([#15427](https://github.com/sanity-io/sanity/issues/15427)) ([d39cfac](https://github.com/sanity-io/sanity/commit/d39cfacc7fca916218146c3adb6c6ddde4ce36df))
* **radar:** record a weekly engine confidence score ([#15445](https://github.com/sanity-io/sanity/issues/15445)) ([0e7eb57](https://github.com/sanity-io/sanity/commit/0e7eb57fdcfd51e8e74bdb500981dcb775e1d469))
* **releases:** add configurable metadata fields to release forms ([#15424](https://github.com/sanity-io/sanity/issues/15424)) ([ffc1e56](https://github.com/sanity-io/sanity/commit/ffc1e56b68e56e4c9d035c8e36ee3bc3f41874fc))
* **sanity:** add document group inventory inspector ([69b0020](https://github.com/sanity-io/sanity/commit/69b00204bb73ae1df2c32ad3ea4590ac0e30d309))
* **sanity:** add imperative API for `DocumentGroupInventory` ([09a4ac4](https://github.com/sanity-io/sanity/commit/09a4ac42b17518b2f2538c13c26ac53e9f0207dc))
* **sanity:** add version management action to document panel header ([27f505c](https://github.com/sanity-io/sanity/commit/27f505c37ab6ee3baf4225fa81117f116efbd252))
* **sanity:** expose resolved beta config to document inspector resolvers ([b7bd517](https://github.com/sanity-io/sanity/commit/b7bd5172b3eca4dc963305250cd102205afbf48b))
* **sanity:** move feedback action to document inspector header ([523b162](https://github.com/sanity-io/sanity/commit/523b162f432dea0d02609b2fbe426a788c110b2e))
* **sanity:** refine document group inventory layout for document inspector ([28d85f2](https://github.com/sanity-io/sanity/commit/28d85f26055259b84f4d1875b9bc3182a19cab2e))
* **structure:** focus the title field from the document title ([#15454](https://github.com/sanity-io/sanity/issues/15454)) ([72c9187](https://github.com/sanity-io/sanity/commit/72c91872d324bbaa452749e3b165f29f6567aa76))
* **validation:** add validateDocuments for batch validation ([#15144](https://github.com/sanity-io/sanity/issues/15144)) ([b54a6d8](https://github.com/sanity-io/sanity/commit/b54a6d87e1fb32df00636c58c8c0cfc88cc01ad2))
* **validation:** expose document validation completeness ([#15495](https://github.com/sanity-io/sanity/issues/15495)) ([1fc5a24](https://github.com/sanity-io/sanity/commit/1fc5a2471e823291dfbb3c56b035ab06654e8f6a))
* **vision:** prefill query params from the referenced $names in the JSON editor ([#15578](https://github.com/sanity-io/sanity/issues/15578)) ([60f7c5b](https://github.com/sanity-io/sanity/commit/60f7c5ba65eea71b3fdd3948a68b8aec2fe5612f))

### Bug Fixes

* **core:** drop --made-with-panda marker from shipped css ([#15576](https://github.com/sanity-io/sanity/issues/15576)) ([2e0ded7](https://github.com/sanity-io/sanity/commit/2e0ded7f4bb7cdd21b9f628593a819374b01e0c8))
* **core:** limit /check/cors probes to one per 10 seconds ([#15638](https://github.com/sanity-io/sanity/issues/15638)) ([23b9a5e](https://github.com/sanity-io/sanity/commit/23b9a5e6d0214231f74b88e1e98eac3566527c97))
* **core:** make dialog breadcrumbs focus fields and scroll dialogs to top ([#15481](https://github.com/sanity-io/sanity/issues/15481)) ([271ebf1](https://github.com/sanity-io/sanity/commit/271ebf1e5ecb0f3fe30fad5560ffd97588e46243))
* **core:** prevent cors failure for agent proposed changes ([#15498](https://github.com/sanity-io/sanity/issues/15498)) ([3d46a10](https://github.com/sanity-io/sanity/commit/3d46a10efc21a595960c996c29e45200fb6ee963))
* **core:** respect partial index excluded fields in studio search ([#15502](https://github.com/sanity-io/sanity/issues/15502)) ([7166aac](https://github.com/sanity-io/sanity/commit/7166aac96aea90cdafa4ed18befb65740090f3ee))
* **core:** restore favoriting in workbench ([#15494](https://github.com/sanity-io/sanity/issues/15494)) ([1cc28af](https://github.com/sanity-io/sanity/commit/1cc28afdcb19d4b5d522d87bdbb17d17d03e13c8))
* **deps:** update @tanstack/react-virtual to ^3.14.21 ([#15559](https://github.com/sanity-io/sanity/issues/15559)) ([4538849](https://github.com/sanity-io/sanity/commit/45388499b1f633c56559de1ddf36603c431b16e2))
* **deps:** update codemirror ([#15590](https://github.com/sanity-io/sanity/issues/15590)) ([69f0921](https://github.com/sanity-io/sanity/commit/69f09215f665f3f54e326246bc70f81726c0efcb))
* **deps:** update dependency @sanity/cli to ^8.22.0 ([#15515](https://github.com/sanity-io/sanity/issues/15515)) ([f54afd0](https://github.com/sanity-io/sanity/commit/f54afd087d0d696c90b72690f910c0e6ccc925cc))
* **deps:** update dependency @sanity/cli to ^8.22.1 ([#15569](https://github.com/sanity-io/sanity/issues/15569)) ([3ddb17b](https://github.com/sanity-io/sanity/commit/3ddb17bb81fe16394bba20e3c362e2e404e10d5c))
* **deps:** update dependency @sanity/client to ^8.10.1 ([#15516](https://github.com/sanity-io/sanity/issues/15516)) ([0d23353](https://github.com/sanity-io/sanity/commit/0d23353968f041110b8a2c2ff6b749aeab6958c9))
* **deps:** update dependency @sanity/client to ^8.11.0 ([#15584](https://github.com/sanity-io/sanity/issues/15584)) ([49f70f2](https://github.com/sanity-io/sanity/commit/49f70f222a87a253800a5acb684ce1596c798611))
* **deps:** update dependency get-it to ^9.6.2 ([#15507](https://github.com/sanity-io/sanity/issues/15507)) ([272da18](https://github.com/sanity-io/sanity/commit/272da186ea3abadb4bd35f87e24cd4e2faff7992))
* **deps:** update dependency motion to ^14.3.0 ([#15440](https://github.com/sanity-io/sanity/issues/15440)) ([e5066fc](https://github.com/sanity-io/sanity/commit/e5066fc7b5ea675fa53dfd871069e69456f46200))
* **deps:** update dependency motion to ^14.6.0 ([#15595](https://github.com/sanity-io/sanity/issues/15595)) ([3d2966f](https://github.com/sanity-io/sanity/commit/3d2966f4e22d5dd2b6157e2e5768f34f588896d4))
* **deps:** update dev-non-major ([#15517](https://github.com/sanity-io/sanity/issues/15517)) ([7e7a1b3](https://github.com/sanity-io/sanity/commit/7e7a1b3168f256e6b2ca78ed278c067d350bc293))
* **deps:** update panda-css monorepo to ^2.4.0 ([#15597](https://github.com/sanity-io/sanity/issues/15597)) ([37c8422](https://github.com/sanity-io/sanity/commit/37c8422fb802917b91e2968e4574f59da6522855))
* **deps:** update portabletext ([#15508](https://github.com/sanity-io/sanity/issues/15508)) ([e6e7336](https://github.com/sanity-io/sanity/commit/e6e73367339f436929190d4e5f13c9874a08c693))
* **deps:** update typescript-tooling to ^0.23.2 ([#15593](https://github.com/sanity-io/sanity/issues/15593)) ([2ec60a4](https://github.com/sanity-io/sanity/commit/2ec60a49f16360d96ad150a8399f9a7c31b2f533))
* **form:** give every field and array item a suspense boundary and warn when a form component suspends ([#15474](https://github.com/sanity-io/sanity/issues/15474)) ([dac77d0](https://github.com/sanity-io/sanity/commit/dac77d066f80883c1b737e712a555673a607a2e4))
* **form:** make the whole header row toggle collapsible fieldsets and object fields ([#15556](https://github.com/sanity-io/sanity/issues/15556)) ([a92664c](https://github.com/sanity-io/sanity/commit/a92664c79cd1617b0b2a2fec66050f13c23c0f8e))
* **form:** show the correct day for date fields in review changes ([#15462](https://github.com/sanity-io/sanity/issues/15462)) ([aabb8b4](https://github.com/sanity-io/sanity/commit/aabb8b4ff420612cee7f92853840cdc4c948bd41))
* **form:** stop grid arrays leaking grid item renderer into nested arrays ([#15490](https://github.com/sanity-io/sanity/issues/15490)) ([e40bd97](https://github.com/sanity-io/sanity/commit/e40bd97d4b3b8832dd5b255bdcedb5da7e4ea2bb))
* **lint:** keep empty export in css typing stubs from being autofixed away ([#15601](https://github.com/sanity-io/sanity/issues/15601)) ([829ca0a](https://github.com/sanity-io/sanity/commit/829ca0a1a9207d1b7bb10ccb1392bcc48305e354))
* **releases:** align release detail row menu gating with the document footer ([#14354](https://github.com/sanity-io/sanity/issues/14354)) ([7044eb4](https://github.com/sanity-io/sanity/commit/7044eb4520d6e1551af859bf9a5f60e84318e55e))
* **sanity:** tag cors probe requests ([#15637](https://github.com/sanity-io/sanity/issues/15637)) ([8736bf8](https://github.com/sanity-io/sanity/commit/8736bf86920c585c735c4434547a4580befbe0ef))
* **schema:** preserve built-in validators in serialized schemas ([#15492](https://github.com/sanity-io/sanity/issues/15492)) ([7015662](https://github.com/sanity-io/sanity/commit/7015662dfc9b63e64ebd5a60d49311c655b23677))
* **search:** exclude content agent versions from raw perspective search ([#14250](https://github.com/sanity-io/sanity/issues/14250)) ([81d3d9c](https://github.com/sanity-io/sanity/commit/81d3d9c84a9951253a7b882290feac1ef95370bf))
* **structure:** allow publishing leftover drafts of live-edit document types ([#15634](https://github.com/sanity-io/sanity/issues/15634)) ([aec6c26](https://github.com/sanity-io/sanity/commit/aec6c26b6f59b56248eb8b5394d42ce5d00f045d))
* **structure:** clear review changes after discarding a draft ([#14128](https://github.com/sanity-io/sanity/issues/14128)) ([3a7b188](https://github.com/sanity-io/sanity/commit/3a7b18889a0da18b6fc6533b2af1fc9506eda9a6))
* **structure:** migrate document group css modules to panda css ([#15570](https://github.com/sanity-io/sanity/issues/15570)) ([209fafb](https://github.com/sanity-io/sanity/commit/209fafb0fb37d95c605f3b7452faac03eddf79dd))
* **structure:** reload only the structure tool on errors ([#15431](https://github.com/sanity-io/sanity/issues/15431)) ([9144735](https://github.com/sanity-io/sanity/commit/9144735f6761e45ddc7e00922adb152ae8ad34ee))
* **test-studio:** disable css code splitting with sanity cli-build 7.0.1 ([#15572](https://github.com/sanity-io/sanity/issues/15572)) ([a19012b](https://github.com/sanity-io/sanity/commit/a19012b7e77ee33888c3b5072e8486dc5997f367))
* **util:** keep keyed paths with periods or brackets from crashing the structure tool ([#15463](https://github.com/sanity-io/sanity/issues/15463)) ([9b447f8](https://github.com/sanity-io/sanity/commit/9b447f8f14abd1260d50e0f631cd6e4c3ceb260b))
* **vision:** hide the variant option where the workspace has variants switched off ([#15459](https://github.com/sanity-io/sanity/issues/15459)) ([3b3cd7b](https://github.com/sanity-io/sanity/commit/3b3cd7b2354a09d11a0dfeeb0f857f90c86c2a9e))
* **vision:** run pasted and linked query URLs right away and show AI credits in the redesign ([#15446](https://github.com/sanity-io/sanity/issues/15446)) ([b647163](https://github.com/sanity-io/sanity/commit/b6471631aa85acba59192cae8004c372b77caeaf))

### Performance Improvements

* **schema:** allow skipping manifest validation and cloning ([#15625](https://github.com/sanity-io/sanity/issues/15625)) ([64ad107](https://github.com/sanity-io/sanity/commit/64ad10708f57f6efa15b7352e1424051e3ad2993))
* **schema:** use structuredClone for manifests ([#15627](https://github.com/sanity-io/sanity/issues/15627)) ([89696ee](https://github.com/sanity-io/sanity/commit/89696eed9c846886da6b20024a9d2496b54962f0))
* **validation:** improve performance of document validation ([#15158](https://github.com/sanity-io/sanity/issues/15158)) ([8f95050](https://github.com/sanity-io/sanity/commit/8f950501ab94c100b34adb2bc3074a7fbeb9f117))
* **validation:** remove RxJS from reference batching ([#15628](https://github.com/sanity-io/sanity/issues/15628)) ([126f2bd](https://github.com/sanity-io/sanity/commit/126f2bd330f84f0e4ee9157c505c37b03bb3fb34))
* **validation:** use promises for validation traversal ([#15629](https://github.com/sanity-io/sanity/issues/15629)) ([82ad285](https://github.com/sanity-io/sanity/commit/82ad285e14a423212662481a4ab0d413062f4dc9))
## [6.20.0](https://github.com/sanity-io/sanity/compare/v6.19.0...v6.20.0) (2026-10-19)

### Features

* **core:** hide studio feedback in workbench ([#15112](https://github.com/sanity-io/sanity/issues/15112)) ([81dd251](https://github.com/sanity-io/sanity/commit/81dd2516d97f58621052a648962801383c2ecd54))
* **core:** let a validation subscriber switch a document's shared validation to immediate ([#15369](https://github.com/sanity-io/sanity/issues/15369)) ([1af75fd](https://github.com/sanity-io/sanity/commit/1af75fdecfd6c9780992afd9aee941a4457a38c6))
* **core:** prompt for project access in dashboard hosts ([#15096](https://github.com/sanity-io/sanity/issues/15096)) ([c7a9fb6](https://github.com/sanity-io/sanity/commit/c7a9fb6174dffc7acade3e15a3fab70f2851efcc))
* **core:** switch workspaces without reloading the page ([#15403](https://github.com/sanity-io/sanity/issues/15403)) ([3187d07](https://github.com/sanity-io/sanity/commit/3187d07b08a7deabe1f6ff8906c97f8fee85affb))
* **dashboard:** export ServiceBus from sanity/dashboard ([#15365](https://github.com/sanity-io/sanity/issues/15365)) ([f7ef13c](https://github.com/sanity-io/sanity/commit/f7ef13cb1d4536c904081de46ec135a80be31b41))
* **form:** federated Media Library asset source from workbench-brokered views ([#15097](https://github.com/sanity-io/sanity/issues/15097)) ([d5e8af8](https://github.com/sanity-io/sanity/commit/d5e8af87c357e38462cd66b461ae94756bbf435a))
* **media-library:** ship the island-mount runtime for config app custom inputs ([#15377](https://github.com/sanity-io/sanity/issues/15377)) ([4ecc9aa](https://github.com/sanity-io/sanity/commit/4ecc9aafb388b5f9eb698681558833999388d25d))
* **structure:** add view draft banner for published documents ([#14455](https://github.com/sanity-io/sanity/issues/14455)) ([e37fd90](https://github.com/sanity-io/sanity/commit/e37fd90250e87cfb3904315031c3aafb9658980a))
* **test-studio:** add a close button to the style migrations panel ([#15455](https://github.com/sanity-io/sanity/issues/15455)) ([d6cc5a1](https://github.com/sanity-io/sanity/commit/d6cc5a1e0bc055ea8db1a3cf7a899b2c42abbf07))
* **validation:** add immediate validation option ([#15317](https://github.com/sanity-io/sanity/issues/15317)) ([36610af](https://github.com/sanity-io/sanity/commit/36610aff267ec65d575ef329eb29771c9d72aef1))
* **validation:** yield to the browser during an immediate validation run ([#15352](https://github.com/sanity-io/sanity/issues/15352)) ([dfb6f4c](https://github.com/sanity-io/sanity/commit/dfb6f4c7247c84fb147b0adc77e295e07626c1ea))
* **vision:** add an opt-in redesigned vision experience behind beta.redesign ([#14894](https://github.com/sanity-io/sanity/issues/14894)) ([3b90dc9](https://github.com/sanity-io/sanity/commit/3b90dc9414ff02cdeb12119931204a036f558104))

### Bug Fixes

* **access-ui:** clarify the SSO-required card for SAML sessions (ID-1156) ([#15429](https://github.com/sanity-io/sanity/issues/15429)) ([71d8f39](https://github.com/sanity-io/sanity/commit/71d8f39f3212e5fd7e5984b7444edd2d2b4388b4))
* **access-ui:** tell SSO-required users to sign out and back in (ID-1156) ([#15449](https://github.com/sanity-io/sanity/issues/15449)) ([3313340](https://github.com/sanity-io/sanity/commit/3313340220551bd0898bdc58a3dd4720645a59af))
* **core:** keep plugin locale namespaces out of shared studio code ([#15419](https://github.com/sanity-io/sanity/issues/15419)) ([ebe67ac](https://github.com/sanity-io/sanity/commit/ebe67ac539cb3e305cb5348be04b882351f7bd34))
* **core:** stop IntentButton forwarding intent props to the DOM while disabled ([#15038](https://github.com/sanity-io/sanity/issues/15038)) ([04e7a5c](https://github.com/sanity-io/sanity/commit/04e7a5c5b455d4488d84736217185268272b86ee))
* **core:** stop non-DOM props leaking to DOM elements and guard against regressions ([#15109](https://github.com/sanity-io/sanity/issues/15109)) ([5b64bab](https://github.com/sanity-io/sanity/commit/5b64bab347d6474e4f0fb537435b4f818c60cc38))
* **core:** sync workspace switches with the dashboard ([#15409](https://github.com/sanity-io/sanity/issues/15409)) ([e914c9b](https://github.com/sanity-io/sanity/commit/e914c9b567192973d37cf165572cac8c1f0deef7))
* **core:** when clicking publish, validate immediately ([#15372](https://github.com/sanity-io/sanity/issues/15372)) ([75614aa](https://github.com/sanity-io/sanity/commit/75614aace55709801de949f81b5f02f7a5d68c08))
* **css:** salt published vanilla-extract class names with the package version ([#15353](https://github.com/sanity-io/sanity/issues/15353)) ([bea9faa](https://github.com/sanity-io/sanity/commit/bea9faa386b4b93e4c377ecde54898903dd1db4a))
* **deps:** update dependency @sanity/cli to ^8.17.0 ([#15398](https://github.com/sanity-io/sanity/issues/15398)) ([88e3701](https://github.com/sanity-io/sanity/commit/88e3701376036b5558ee38be2f0f49ad0ac92b40))
* **deps:** update dependency @sanity/cli to ^8.17.1 ([#15408](https://github.com/sanity-io/sanity/issues/15408)) ([c96e4b0](https://github.com/sanity-io/sanity/commit/c96e4b0276ad518fa30b3b9926f2162357ffb66d))
* **deps:** update dependency motion to ^14.2.0 ([#15347](https://github.com/sanity-io/sanity/issues/15347)) ([eff7b53](https://github.com/sanity-io/sanity/commit/eff7b53fca0e496f91edd4c71b657cad7650ed89))
* **deps:** update dev-non-major ([#15389](https://github.com/sanity-io/sanity/issues/15389)) ([c5d49bb](https://github.com/sanity-io/sanity/commit/c5d49bb1943b1a363303b376c4dfcba341f9ea07))
* **deps:** update dev-non-major ([#15444](https://github.com/sanity-io/sanity/issues/15444)) ([8159e2f](https://github.com/sanity-io/sanity/commit/8159e2f73578a070c5485cbb23f196c7d0db54ed))
* **deps:** update react monorepo to ^19.3.1 ([#15381](https://github.com/sanity-io/sanity/issues/15381)) ([bff3837](https://github.com/sanity-io/sanity/commit/bff3837b1456307397960bbee5bc8fca83903e4e))
* **deps:** update sanity-sdk to ^3.9.1 ([#15350](https://github.com/sanity-io/sanity/issues/15350)) ([13e87a9](https://github.com/sanity-io/sanity/commit/13e87a97e7693e193ee9d58990599445c6d5be80))
* **deps:** update storybook monorepo to ^10.6.2 ([#15390](https://github.com/sanity-io/sanity/issues/15390)) ([145778c](https://github.com/sanity-io/sanity/commit/145778c90f2cc56773a726de8a332a4bc9931454))
* **deps:** update vitest monorepo to ^5.0.4 ([#15358](https://github.com/sanity-io/sanity/issues/15358)) ([90162a2](https://github.com/sanity-io/sanity/commit/90162a2b84083621568f1f7d6ef37dc7b017f690))
* **form:** keep virtualized array list stable under browser scroll anchoring ([#15452](https://github.com/sanity-io/sanity/issues/15452)) ([962a520](https://github.com/sanity-io/sanity/commit/962a520777ca01dc94b37e4d8999fdc846a9d55e))
* **form:** portal the table chrome into the editor's stacking context ([655a93a](https://github.com/sanity-io/sanity/commit/655a93a426d2ed159c0ecec561dd5d7376679eb3))
* **i18n:** add strings that rendered as raw translation keys ([#15422](https://github.com/sanity-io/sanity/issues/15422)) ([a729d45](https://github.com/sanity-io/sanity/commit/a729d45d5b2aa5495a0f99f604881f73a217ffee))
* move stragglers off removed sanity/_createContext ([#15375](https://github.com/sanity-io/sanity/issues/15375)) ([2031d5a](https://github.com/sanity-io/sanity/commit/2031d5ab2619e432738a03769b11241735692f5b))
* prevent autocommit from cancelling a pending publish ([#15451](https://github.com/sanity-io/sanity/issues/15451)) ([f762a37](https://github.com/sanity-io/sanity/commit/f762a3773d3b78a646c5653e622ed990794102e8))
* **reference:** preserve weak refs in releases ([#15382](https://github.com/sanity-io/sanity/issues/15382)) ([7caacbd](https://github.com/sanity-io/sanity/commit/7caacbd7e2c7190825b0f7e0a32959c3ff7337c7))
* **release-notes:** hoist inline images out of text blocks ([#15367](https://github.com/sanity-io/sanity/issues/15367)) ([ecb54df](https://github.com/sanity-io/sanity/commit/ecb54df548d0c2ff0d87ebf97a489a580cc2aab1))
* **schema:** reduce usages of lodash ([#14903](https://github.com/sanity-io/sanity/issues/14903)) ([3e58b07](https://github.com/sanity-io/sanity/commit/3e58b07d7caa1cecf7d8fcf2619b4aac86ba087b))
* **store:** emit initial value updates when document existence changes ([#15149](https://github.com/sanity-io/sanity/issues/15149)) ([4af482a](https://github.com/sanity-io/sanity/commit/4af482af1fec62034ff3abd90a2439f10adfe44f))
* **structure:** add user name tooltip to document status avatar ([#15399](https://github.com/sanity-io/sanity/issues/15399)) ([b8592b0](https://github.com/sanity-io/sanity/commit/b8592b0d6ab00d86e022aecd4c0954474b5c8c66))
* **structure:** use published sibling in events inspector ([#14423](https://github.com/sanity-io/sanity/issues/14423)) ([a31c19c](https://github.com/sanity-io/sanity/commit/a31c19ce06ae54fb6afa840a62202a5058b3e002))
* **types:** add currentUser to ValidationContext ([#14360](https://github.com/sanity-io/sanity/issues/14360)) ([ded58c4](https://github.com/sanity-io/sanity/commit/ded58c4d5e6e0c4e4dbb6b9087127e4d073b4f50))
* **variants:** copy published variant when creating from manage versions ([#15031](https://github.com/sanity-io/sanity/issues/15031)) ([068c537](https://github.com/sanity-io/sanity/commit/068c537afaa95a149b4b4cae3f7cd36748ea5862))
## [6.19.0](https://github.com/sanity-io/sanity/compare/v6.18.0...v6.19.0) (2026-10-13)

### Features

* **core:** add studio.components.provider and preload lazy default plugin components ([#15205](https://github.com/sanity-io/sanity/issues/15205)) ([86f8d18](https://github.com/sanity-io/sanity/commit/86f8d18a5f7e228f9e45cb6636c1e04c091e8212))
* **schema:** make manifest validation aware of built-in parent types during compilation ([#15133](https://github.com/sanity-io/sanity/issues/15133)) ([e3e0fc2](https://github.com/sanity-io/sanity/commit/e3e0fc2f1300a32ffd0a1c6cc0af650a3aeccc76))

### Bug Fixes

* **access-ui:** fetch access requests once when mounted behind Suspense ([#15216](https://github.com/sanity-io/sanity/issues/15216)) ([aebd2bf](https://github.com/sanity-io/sanity/commit/aebd2bf2c181143b025f0331369794ee672b8154))
* **core:** keep presence avatars in stable positions ([#15238](https://github.com/sanity-io/sanity/issues/15238)) ([4038f96](https://github.com/sanity-io/sanity/commit/4038f969a40cf8d37fdf18843b3e7b7af3fd94ee))
* **core:** log out when an invalid session arrives before workspaces resolve ([#15187](https://github.com/sanity-io/sanity/issues/15187)) ([e29b442](https://github.com/sanity-io/sanity/commit/e29b442fcf2477c9fe9a37270017cde7de97715c))
* **core:** remove initial navbar flicker on load ([#15242](https://github.com/sanity-io/sanity/issues/15242)) ([be5248d](https://github.com/sanity-io/sanity/commit/be5248d05d5e396f659e0416bda03a0f8a509bab))
* **core:** stop remounting the studio layout when feature checks settle ([#15111](https://github.com/sanity-io/sanity/issues/15111)) ([14f139f](https://github.com/sanity-io/sanity/commit/14f139fe2adfddf4d0acf1b8285a8c8be660a375))
* **core:** stop remounting the studio layout when scheduled publishing checks settle ([#15241](https://github.com/sanity-io/sanity/issues/15241)) ([95813c7](https://github.com/sanity-io/sanity/commit/95813c7a42ea73ae523497ef230da2908738ed21))
* **deps:** update codemirror ([#15229](https://github.com/sanity-io/sanity/issues/15229)) ([ccdaec4](https://github.com/sanity-io/sanity/commit/ccdaec4b6a6a9fa31b3cdc80a5fdd3cea2db1db6))
* **deps:** update dependency @sanity/cli to ^8.16.0 ([#15245](https://github.com/sanity-io/sanity/issues/15245)) ([73980e6](https://github.com/sanity-io/sanity/commit/73980e64ac34a0da69e5e88ab5f6c7909155b39e))
* **deps:** update dependency motion to ^14.1.0 ([#15276](https://github.com/sanity-io/sanity/issues/15276)) ([50ecbf0](https://github.com/sanity-io/sanity/commit/50ecbf01a8db3a0400cdb159cbca38aa008f9703))
* **deps:** update dependency motion to ^14.1.0 ([#15281](https://github.com/sanity-io/sanity/issues/15281)) ([7b97148](https://github.com/sanity-io/sanity/commit/7b9714850b1faae78583592dfc2d28c0614a045e))
* **deps:** update dependency motion to ^14.1.1 ([#15328](https://github.com/sanity-io/sanity/issues/15328)) ([86f89c4](https://github.com/sanity-io/sanity/commit/86f89c4666bbaae60dbf8fb3b37c88acc5ecea42))
* **deps:** update dev-non-major ([#15244](https://github.com/sanity-io/sanity/issues/15244)) ([8ed96f5](https://github.com/sanity-io/sanity/commit/8ed96f5d449638e6bfa398c88258d96d95381273))
* **deps:** update dev-non-major ([#15247](https://github.com/sanity-io/sanity/issues/15247)) ([466dde4](https://github.com/sanity-io/sanity/commit/466dde4df7d66fbc70a07565029d09280920818a))
* **deps:** update dev-non-major ([#15256](https://github.com/sanity-io/sanity/issues/15256)) ([efa15fb](https://github.com/sanity-io/sanity/commit/efa15fb8a47b190732582ece532b2d64d0b050cc))
* **deps:** update dev-non-major ([#15320](https://github.com/sanity-io/sanity/issues/15320)) ([9eb9ed4](https://github.com/sanity-io/sanity/commit/9eb9ed46c97475cafc1197cded4605a83e62d145))
* **deps:** update playwright monorepo to v1.64.0 ([#15230](https://github.com/sanity-io/sanity/issues/15230)) ([285b064](https://github.com/sanity-io/sanity/commit/285b064ed0f199e1e9328558788e86519b1c7e62))
* **deps:** update portabletext ([#15251](https://github.com/sanity-io/sanity/issues/15251)) ([13bece8](https://github.com/sanity-io/sanity/commit/13bece8956123d378b6eba761ae5c2f7c4ac0c77))
* **deps:** update typescript-tooling ([#15260](https://github.com/sanity-io/sanity/issues/15260)) ([00c8963](https://github.com/sanity-io/sanity/commit/00c89636c48d4f8b9f03781fee1e0a8f0e1a943e))
* **form:** clear stuck file drop overlay on escape ([#14156](https://github.com/sanity-io/sanity/issues/14156)) ([982525c](https://github.com/sanity-io/sanity/commit/982525c032947a6977af79f341ffe4e8177370d2))
* **form:** derive upload target card tone from the current read-only state ([#15305](https://github.com/sanity-io/sanity/issues/15305)) ([c8b8ad0](https://github.com/sanity-io/sanity/commit/c8b8ad0a1ba32727b3f811dc26f8937258d26892))
* **presentation:** keep location links targeting presentation after open in structure ([#15214](https://github.com/sanity-io/sanity/issues/15214)) ([53a4678](https://github.com/sanity-io/sanity/commit/53a4678aae086bc0012c14a034bdfd0d42f40f5d))
* **sanity:** export the VideoDefinition that defineVideoField accepts ([#15279](https://github.com/sanity-io/sanity/issues/15279)) ([3651057](https://github.com/sanity-io/sanity/commit/3651057909a7302bdb056cb985efecad60b09baa))
* **sanity:** remove the global context registry so two versions of sanity can render on one page ([#15327](https://github.com/sanity-io/sanity/issues/15327)) ([b8f1bd5](https://github.com/sanity-io/sanity/commit/b8f1bd57587de867bfe5f2135f72c92e432c7437))
* **structure:** align list pane items whether or not the list scrolls ([#15250](https://github.com/sanity-io/sanity/issues/15250)) ([f939bc7](https://github.com/sanity-io/sanity/commit/f939bc72d0cee5c0027e3ebd0271aca15d7ed791))
* **vision:** align sanity peer dependency with workspace version ([#15108](https://github.com/sanity-io/sanity/issues/15108)) ([338f3b1](https://github.com/sanity-io/sanity/commit/338f3b1faf08b9418959b02225a31ecc445cc193))
## [6.18.0](https://github.com/sanity-io/sanity/compare/v6.17.0...v6.18.0) (2026-10-06)

### Features

* **core:** follow the workbench color scheme ([#15063](https://github.com/sanity-io/sanity/issues/15063)) ([25aa731](https://github.com/sanity-io/sanity/commit/25aa7313039fc709da1d9c4a9ae506b97f2ef599))
* **core:** open canvas inside workbench ([#15060](https://github.com/sanity-io/sanity/issues/15060)) ([17eec24](https://github.com/sanity-io/sanity/commit/17eec241c969b0a3db9ccff029e9ad1222535ff5))
* **core:** record document history through the sdk ([#14963](https://github.com/sanity-io/sanity/issues/14963)) ([f62caf3](https://github.com/sanity-io/sanity/commit/f62caf3c6d59bc031dfd3d9c1e070938f29d25b3))
* **core:** skip page performance metrics in workbench ([#15064](https://github.com/sanity-io/sanity/issues/15064)) ([7c63e1e](https://github.com/sanity-io/sanity/commit/7c63e1e7b7608e4a9452485da3a372aac3cb8174))
* **core:** sync studio navigation with workbench ([#15092](https://github.com/sanity-io/sanity/issues/15092)) ([0005bd9](https://github.com/sanity-io/sanity/commit/0005bd9e2eafa9e1f8fc860f258cec04bb9b4e22))
* **core:** tell dashboard and workbench hosts apart ([#15014](https://github.com/sanity-io/sanity/issues/15014)) ([1a06b63](https://github.com/sanity-io/sanity/commit/1a06b6374368b0c694aaf58c9f1be1413a1ebfe5))
* **structure:** add a stable attribute for hiding the document toolbar ([#15139](https://github.com/sanity-io/sanity/issues/15139)) ([60fdf3d](https://github.com/sanity-io/sanity/commit/60fdf3d1177f735455bd8b3413b0e1378050878a))
* **structure:** report the open document to workbench ([#14969](https://github.com/sanity-io/sanity/issues/14969)) ([9b9f9ff](https://github.com/sanity-io/sanity/commit/9b9f9ff5bff17e84a1dbf7e4bad17590d3d80f4b))
* **structure:** support document favorites in workbench ([#15019](https://github.com/sanity-io/sanity/issues/15019)) ([8dae879](https://github.com/sanity-io/sanity/commit/8dae8795de4c9739f4438427c6ba0f944b53c043))
* **studio:** add workspace and source context to schema error messages ([#12108](https://github.com/sanity-io/sanity/issues/12108)) ([8b12e33](https://github.com/sanity-io/sanity/commit/8b12e33ee31541b807534fbc75e16300a3e2d8e7))

### Bug Fixes

* **core:** let workbench own sign-in ([#15080](https://github.com/sanity-io/sanity/issues/15080)) ([20d3e1f](https://github.com/sanity-io/sanity/commit/20d3e1f4fe9cdcd084d431d0a34ef33cab5b27ee))
* **deps:** update dependency @sanity/cli to ^8.13.1 ([#15171](https://github.com/sanity-io/sanity/issues/15171)) ([5621df3](https://github.com/sanity-io/sanity/commit/5621df3e17e4ea6f37be345ae12ecd9afd3841b5))
* **deps:** update dependency @sanity/client to ^8.8.0 ([#15079](https://github.com/sanity-io/sanity/issues/15079)) ([7962239](https://github.com/sanity-io/sanity/commit/7962239731de0446d7b0934fbce37682367a5c11))
* **deps:** update dependency @sanity/icons to ^5.2.3 ([#15086](https://github.com/sanity-io/sanity/issues/15086)) ([5ecaf30](https://github.com/sanity-io/sanity/commit/5ecaf300efa8821379892e4eb12c9accd7d15f55))
* **deps:** update dependency get-it to ^9.6.1 ([#15115](https://github.com/sanity-io/sanity/issues/15115)) ([c6bc655](https://github.com/sanity-io/sanity/commit/c6bc655a707477959167c6e7d8e71795c4bae2ff))
* **deps:** update dependency motion to ^13.4.6 ([#15125](https://github.com/sanity-io/sanity/issues/15125)) ([388698d](https://github.com/sanity-io/sanity/commit/388698df2cea26585c809635feb6e512af654fcf))
* **deps:** update dependency motion to ^13.5.1 ([#15179](https://github.com/sanity-io/sanity/issues/15179)) ([0c1fa74](https://github.com/sanity-io/sanity/commit/0c1fa741fa3a122c879101df5a9e27015867bc51))
* **deps:** update dependency motion to v14 ([#15181](https://github.com/sanity-io/sanity/issues/15181)) ([c7b0c03](https://github.com/sanity-io/sanity/commit/c7b0c0364b3de8d3a48e11feb24ed316a6fc6610))
* **deps:** update dev-non-major ([#15118](https://github.com/sanity-io/sanity/issues/15118)) ([45dc011](https://github.com/sanity-io/sanity/commit/45dc011721ba7e026df4a6c041a345a59a4f1525))
* **deps:** update dev-non-major ([#15180](https://github.com/sanity-io/sanity/issues/15180)) ([34a1125](https://github.com/sanity-io/sanity/commit/34a112537e19a7f26dd8b03c1c7ff74c3a2dd79c))
* **deps:** update portabletext ([#15116](https://github.com/sanity-io/sanity/issues/15116)) ([7242868](https://github.com/sanity-io/sanity/commit/7242868df13805bf76ee89108e9b62c18d843f54))
* **deps:** update sanity-sdk to ^3.7.0 ([#15119](https://github.com/sanity-io/sanity/issues/15119)) ([821dfa5](https://github.com/sanity-io/sanity/commit/821dfa577df6f5e3291cc606cf89c158ce57b7e3))
* **deps:** update sanity-sdk to ^3.8.0 ([#15184](https://github.com/sanity-io/sanity/issues/15184)) ([ab6f9c5](https://github.com/sanity-io/sanity/commit/ab6f9c5f7e3e73307d1cf5571f85d873bacb8498))
* **deps:** update storybook monorepo to ^10.6.1 ([#15172](https://github.com/sanity-io/sanity/issues/15172)) ([2e8c27c](https://github.com/sanity-io/sanity/commit/2e8c27cb0b292442e56aeecd01f5c72b07a47e65))
* **deps:** update vitest monorepo to ^5.0.3 ([#15046](https://github.com/sanity-io/sanity/issues/15046)) ([51a16e7](https://github.com/sanity-io/sanity/commit/51a16e74c98865b1f3b0e9ad40bb623cc472de7c))
* **releases:** restore release avatar icon alignment inside v4 button and text hosts ([#15148](https://github.com/sanity-io/sanity/issues/15148)) ([0362e48](https://github.com/sanity-io/sanity/commit/0362e48ea1a05c026cd79ccfcab625dc51d18b34))
## [6.17.0](https://github.com/sanity-io/sanity/compare/v6.16.0...v6.17.0) (2026-09-29)

### Features

* **core:** add beta.reactActivityMode to keep recent tools mounted ([#14901](https://github.com/sanity-io/sanity/issues/14901)) ([f5821c3](https://github.com/sanity-io/sanity/commit/f5821c33bf77f836610b8b636f4f388630b54dd2))
* **core:** add sanity/_dangerously_use_private_internals_that_do_not_follow_semver entry (additive) ([#14837](https://github.com/sanity-io/sanity/issues/14837)) ([d0e8253](https://github.com/sanity-io/sanity/commit/d0e825323c09bfe2904fc97ed42f9c803c93fd7f))
* **core:** configure variant conditions under types ([#14883](https://github.com/sanity-io/sanity/issues/14883)) ([b3e7efd](https://github.com/sanity-io/sanity/commit/b3e7efd092b81840ed4c53208c0a01264c2237f2))
* **core:** read every selected variant from perspective ([#14918](https://github.com/sanity-io/sanity/issues/14918)) ([b15b556](https://github.com/sanity-io/sanity/commit/b15b556a3eff6fabd2414c1a71147ba70fd84335))
* **core:** render one variant menu per type and update variant creation form ([#14884](https://github.com/sanity-io/sanity/issues/14884)) ([45e733c](https://github.com/sanity-io/sanity/commit/45e733cb606ff597f54c1ac9aa1ebbfe2a287824))
* **form:** collapse long arrays behind a show all items toggle ([#13870](https://github.com/sanity-io/sanity/issues/13870)) ([83a9f83](https://github.com/sanity-io/sanity/commit/83a9f8389271ede7e4930afb6e94123a7e0749e6))
* **sanity:** first-class singletons API ([#12810](https://github.com/sanity-io/sanity/issues/12810)) ([02890f3](https://github.com/sanity-io/sanity/commit/02890f3986de11ad98ba5648271655ed3b4e0bc3))
* **sanity:** singleton document badge ([#14443](https://github.com/sanity-io/sanity/issues/14443)) ([c21d524](https://github.com/sanity-io/sanity/commit/c21d524db4ced03909203f5b6e3c4eb34b1a3827))
* **structure:** add opt-in live document count badges to document type list items ([#14163](https://github.com/sanity-io/sanity/issues/14163)) ([23ee1df](https://github.com/sanity-io/sanity/commit/23ee1df9079384b4f4cafff57fff59caa8430d6a))
* **structure:** support list pane widths ([#14967](https://github.com/sanity-io/sanity/issues/14967)) ([b12fb38](https://github.com/sanity-io/sanity/commit/b12fb38ad8d726df56995a7498d914e5fe408040))
* **telemetry:** report portable text editor and app sdk versions ([#14922](https://github.com/sanity-io/sanity/issues/14922)) ([b699078](https://github.com/sanity-io/sanity/commit/b69907858b7f19de10865aea8f58a95703eff7df))
* **test-studio:** throw the style migrations widget between viewport corners ([#14945](https://github.com/sanity-io/sanity/issues/14945)) ([9702372](https://github.com/sanity-io/sanity/commit/97023728fbc24afd73b1452e7e5d02b52b387421))

### Bug Fixes

* **comments-v2:** exclude pathless comments from field queries ([#14860](https://github.com/sanity-io/sanity/issues/14860)) ([9f36804](https://github.com/sanity-io/sanity/commit/9f3680475cea5d8c345d87f9ee89d6a4cd48a16d))
* **core:** let a container block config add portable text toolbar actions ([#14961](https://github.com/sanity-io/sanity/issues/14961)) ([4cebde0](https://github.com/sanity-io/sanity/commit/4cebde08327d39eae16dd704425ffc5055ca2a7a))
* **core:** move middleware Suspense fallbacks to the render sites ([#14687](https://github.com/sanity-io/sanity/issues/14687)) ([8737940](https://github.com/sanity-io/sanity/commit/8737940a4082dd606065daa951e0e80391d75c43))
* **core:** treat empty variant conditions as an error ([#14586](https://github.com/sanity-io/sanity/issues/14586)) ([0c10e61](https://github.com/sanity-io/sanity/commit/0c10e61c3146ef893b07a5df1e341f8c29a12abf))
* **deps:** update codemirror ([#14976](https://github.com/sanity-io/sanity/issues/14976)) ([abe61ba](https://github.com/sanity-io/sanity/commit/abe61ba08396a88f1f0f80703c913b3d0c7530bc))
* **deps:** update dependency @sanity/cli to ^8.13.0 ([#15012](https://github.com/sanity-io/sanity/issues/15012)) ([d0bc976](https://github.com/sanity-io/sanity/commit/d0bc9760759bb47d2d249cd3d514ea30db8cbdca))
* **deps:** update dependency @sanity/client to ^8.7.0 ([#14953](https://github.com/sanity-io/sanity/issues/14953)) ([ed409c5](https://github.com/sanity-io/sanity/commit/ed409c5eb9c9fa6e5aafb4490234511b83dad805))
* **deps:** update dependency get-it to ^9.5.7 ([#14921](https://github.com/sanity-io/sanity/issues/14921)) ([455717e](https://github.com/sanity-io/sanity/commit/455717e7ba18a5abc126c46542f7a9b992708dc1))
* **deps:** update dependency get-it to ^9.5.8 ([#14951](https://github.com/sanity-io/sanity/issues/14951)) ([37abe77](https://github.com/sanity-io/sanity/commit/37abe7764fe3d6ed539826f1422845dc54808e38))
* **deps:** update dependency get-it to ^9.6.0 ([#15013](https://github.com/sanity-io/sanity/issues/15013)) ([a3e1534](https://github.com/sanity-io/sanity/commit/a3e153438c61aa42a94c856eeeb8fa8d9fe8664a))
* **deps:** update dependency motion to ^13.4.4 ([#14977](https://github.com/sanity-io/sanity/issues/14977)) ([be2e1aa](https://github.com/sanity-io/sanity/commit/be2e1aa17c3fe396beab5bdc32d4c1902819b110))
* **deps:** update dev-non-major ([#14984](https://github.com/sanity-io/sanity/issues/14984)) ([68e6096](https://github.com/sanity-io/sanity/commit/68e609663a322b47c128fd0328321c34592d181a))
* **deps:** update dev-non-major ([#15025](https://github.com/sanity-io/sanity/issues/15025)) ([e80674d](https://github.com/sanity-io/sanity/commit/e80674d5afddae8c814acc102e9ea958e848eac8))
* **deps:** update dev-non-major ([#15040](https://github.com/sanity-io/sanity/issues/15040)) ([2adc86f](https://github.com/sanity-io/sanity/commit/2adc86f46f75039e2a10c0a99f896bc8f17c0c47))
* **deps:** update dev-non-major ([#15076](https://github.com/sanity-io/sanity/issues/15076)) ([c23a168](https://github.com/sanity-io/sanity/commit/c23a1684e9e83a5797cf68bc9ea79519a806128b))
* **deps:** update portabletext ([#14890](https://github.com/sanity-io/sanity/issues/14890)) ([b2f1c73](https://github.com/sanity-io/sanity/commit/b2f1c7394493274cdf1d51f2bfdf9a820e77f1eb))
* **deps:** update portabletext ([#14982](https://github.com/sanity-io/sanity/issues/14982)) ([06b0b03](https://github.com/sanity-io/sanity/commit/06b0b034a234480b4edfffd2c808db450e0be10f))
* **deps:** update sanity-sdk to ^3.5.0 ([#14891](https://github.com/sanity-io/sanity/issues/14891)) ([a4c50e0](https://github.com/sanity-io/sanity/commit/a4c50e01678f7a9c060864ec15969876582d51b8))
* **deps:** update sanity-sdk to ^3.6.0 ([#15091](https://github.com/sanity-io/sanity/issues/15091)) ([aac614c](https://github.com/sanity-io/sanity/commit/aac614c195a8c344eda5c3703b3e7bf28779f6ac))
* **e2e:** exit playwright webServer after the suite ([#14988](https://github.com/sanity-io/sanity/issues/14988)) ([3fbbb6e](https://github.com/sanity-io/sanity/commit/3fbbb6e3abb0b973e306aac82df042ceca1a17d0))
* **form:** keep a grown portable text editor from scrolling to top on focus ([#14954](https://github.com/sanity-io/sanity/issues/14954)) ([56113a4](https://github.com/sanity-io/sanity/commit/56113a4bed3a90b6b7dd4bb5d46c18eee6407745))
* **presentation:** enable preview mode when opening preview ([#14936](https://github.com/sanity-io/sanity/issues/14936)) ([8ef1e7c](https://github.com/sanity-io/sanity/commit/8ef1e7c4ce4634f74062ec0b8ad8638c036464bd))
* **presentation:** handle review feedback on the open preview link ([#15020](https://github.com/sanity-io/sanity/issues/15020)) ([a6f6a91](https://github.com/sanity-io/sanity/commit/a6f6a919386697a6b3aa292195ee24e63a08b145))
* **releases:** detect scheduled draft edits when deleting a schedule ([#14787](https://github.com/sanity-io/sanity/issues/14787)) ([a28d84a](https://github.com/sanity-io/sanity/commit/a28d84a4b4ccf33027ebebb06d5fd5b8dfd1ace7))
* **schema:** inline object-inspect parts ([#14902](https://github.com/sanity-io/sanity/issues/14902)) ([3efc395](https://github.com/sanity-io/sanity/commit/3efc3950ca4e7d11ac974bc0801153b5f0f818fb))
* **search:** close vstack tags in SearchChromeStory ([#14927](https://github.com/sanity-io/sanity/issues/14927)) ([4e3733d](https://github.com/sanity-io/sanity/commit/4e3733de195401920b34b811cb6f3999ed5c0e12))
* **structure:** forward pane widths from the document type list input ([#14968](https://github.com/sanity-io/sanity/issues/14968)) ([632128d](https://github.com/sanity-io/sanity/commit/632128d57b469f18ef41bdc317116579861bcaa0))
* **structure:** keep pane widths when releasing a resize divider ([#14964](https://github.com/sanity-io/sanity/issues/14964)) ([c97d0e3](https://github.com/sanity-io/sanity/commit/c97d0e3ff2ba28909ec06c73939ac79d5ca3757d))
* **structure:** remove the pane layout observer on unsubscribe ([#14980](https://github.com/sanity-io/sanity/issues/14980)) ([455bd45](https://github.com/sanity-io/sanity/commit/455bd4524aee1500a2a569cbe84b3f0a7f818650))
* **structure:** suppress deprecated selectedVariantName lint error in useListPaneCounts ([#15061](https://github.com/sanity-io/sanity/issues/15061)) ([30dcbdf](https://github.com/sanity-io/sanity/commit/30dcbdf90af12a05b0aa20a6524aeb312e734a82))
* **studio:** collapse navbar tools into the overflow menu when the studio is narrower than the viewport ([#15030](https://github.com/sanity-io/sanity/issues/15030)) ([adbe052](https://github.com/sanity-io/sanity/commit/adbe052b3083847fa0c5dfdf0087cb80ee47c008))
* **studio:** show draft indicator for draft-only documents ([#14859](https://github.com/sanity-io/sanity/issues/14859)) ([5813869](https://github.com/sanity-io/sanity/commit/581386984247c55547c5c3ca1beb85be063928da))
* **ui:** prevent resizable layout props leaking to DOM ([#14937](https://github.com/sanity-io/sanity/issues/14937)) ([907d651](https://github.com/sanity-io/sanity/commit/907d651375137bb72c77af94734f4998903f5e41))

### Performance Improvements

* **form:** create presence cursor components via a compiler-friendly factory ([#15069](https://github.com/sanity-io/sanity/issues/15069)) ([090696e](https://github.com/sanity-io/sanity/commit/090696e355da274b1267d61b34a4a99d25223a0d))
* **structure:** keep pane router context stable while resizing panes ([#14966](https://github.com/sanity-io/sanity/issues/14966)) ([3b92c51](https://github.com/sanity-io/sanity/commit/3b92c51b57194aafe85db80bc3f94fd2435cd202))
## [6.16.0](https://github.com/sanity-io/sanity/compare/v6.15.0...v6.16.0) (2026-09-22)

### Features

* **core:** mark schema-less Portable Text values with a visible affordance ([ea02de3](https://github.com/sanity-io/sanity/commit/ea02de38960a582229bc421f343681a04cdcedcf))
* **core:** read document variants from `_system.variants` with legacy fallback ([#14762](https://github.com/sanity-io/sanity/issues/14762)) ([4913ff6](https://github.com/sanity-io/sanity/commit/4913ff6c3247a4d3fe2778625db72390090c6353))
* **radar:** track ui v5 adoption and styled-components removal per scenario ([#14843](https://github.com/sanity-io/sanity/issues/14843)) ([cf943c6](https://github.com/sanity-io/sanity/commit/cf943c69817329712003588a058a377f8f9a52bb))

### Bug Fixes

* **auth:** add missing deprecated tag to createAuthStore ([#14842](https://github.com/sanity-io/sanity/issues/14842)) ([b049d30](https://github.com/sanity-io/sanity/commit/b049d30a812db5cbf4b1e218edd96e3a293fc40f))
* **ci:** collapse the visual coverage table in the pr comment ([#14846](https://github.com/sanity-io/sanity/issues/14846)) ([e95d593](https://github.com/sanity-io/sanity/commit/e95d593b30c77593b2c256bd895dd9e2de2b1061))
* **comments-v2:** rematch persisted inline ranges after edits ([#14764](https://github.com/sanity-io/sanity/issues/14764)) ([1bf2357](https://github.com/sanity-io/sanity/commit/1bf2357f1a6c84928757e68e376a69cf0dc059ab))
* **comments:** tolerate stored comment with unparseable field path ([#14778](https://github.com/sanity-io/sanity/issues/14778)) ([1bc591a](https://github.com/sanity-io/sanity/commit/1bc591adcff1b9dccc5d4bab0ae5277664daca6e))
* **core:** keep field presence avatar in place when field actions appear on hover ([#14761](https://github.com/sanity-io/sanity/issues/14761)) ([06af50f](https://github.com/sanity-io/sanity/commit/06af50f9ef5f81cdc4ca6b68ce26316a1fa3271c))
* **core:** PTE should display presence inline and in field ([#14751](https://github.com/sanity-io/sanity/issues/14751)) ([98573ad](https://github.com/sanity-io/sanity/commit/98573ad3a6d71cee66a42cbac8de039f32aba74b))
* **core:** render Portable Text values whose types left the schema ([d5bae96](https://github.com/sanity-io/sanity/commit/d5bae9658826dd6ec0173f4cc00d3b0f27e00aaa))
* **deps:** update codemirror ([#14815](https://github.com/sanity-io/sanity/issues/14815)) ([a75baf8](https://github.com/sanity-io/sanity/commit/a75baf823ed5fdcf8e820cc68ec635d0cb8cc151))
* **deps:** update dependency @portabletext/sanity-bridge to ^4.1.1 ([#14779](https://github.com/sanity-io/sanity/issues/14779)) ([28159ea](https://github.com/sanity-io/sanity/commit/28159eabec13c4d6c8af7282569bfdf487254659))
* **deps:** update dependency @sanity/cli to ^8.11.0 ([#14540](https://github.com/sanity-io/sanity/issues/14540)) ([c2256fa](https://github.com/sanity-io/sanity/commit/c2256fa6d8577539a642fe231a18acc901e18158))
* **deps:** update dependency @sanity/client to ^8.6.2 ([#14749](https://github.com/sanity-io/sanity/issues/14749)) ([d5bbecc](https://github.com/sanity-io/sanity/commit/d5bbecceefad4fde23b8b33aae7791f54fea7dfc))
* **deps:** update dependency get-it to ^9.5.5 ([#14853](https://github.com/sanity-io/sanity/issues/14853)) ([9fb4756](https://github.com/sanity-io/sanity/commit/9fb4756235bb5828b74b09d5569755c98fd08878))
* **deps:** update dependency motion to ^13.4.0 ([#14816](https://github.com/sanity-io/sanity/issues/14816)) ([dd52505](https://github.com/sanity-io/sanity/commit/dd525051a3e29090d83764643ddd13aed47dd9f3))
* **deps:** update dependency xstate to ^5.33.2 ([#14817](https://github.com/sanity-io/sanity/issues/14817)) ([d256660](https://github.com/sanity-io/sanity/commit/d2566601510ba69d43e2196744d7d68c6258cecf))
* **deps:** update dev-non-major ([#14818](https://github.com/sanity-io/sanity/issues/14818)) ([5c369b4](https://github.com/sanity-io/sanity/commit/5c369b41bd1605c1351ae9a7bf7f4254d0f246b9))
* **deps:** update linters ([#14819](https://github.com/sanity-io/sanity/issues/14819)) ([8bee257](https://github.com/sanity-io/sanity/commit/8bee2573664f567ccf17fb4ee3b5af9596223f3b))
* **deps:** update portabletext ([#14855](https://github.com/sanity-io/sanity/issues/14855)) ([d8afd5d](https://github.com/sanity-io/sanity/commit/d8afd5d3a30706e3bcfd1ef5235bfa4a6f9a0f58))
* **deps:** update portabletext ([#14871](https://github.com/sanity-io/sanity/issues/14871)) ([07a638b](https://github.com/sanity-io/sanity/commit/07a638b4e40d5bd5e51d10b30b58a81520aa0666))
* **deps:** update sanity-sdk to ^3.3.0 ([#14770](https://github.com/sanity-io/sanity/issues/14770)) ([07b66f2](https://github.com/sanity-io/sanity/commit/07b66f2ed524fa65dc61cc9f18c67d872ea183b4))
* **dev:** pin bundled dev rolldown runtime ([#14835](https://github.com/sanity-io/sanity/issues/14835)) ([84f1a08](https://github.com/sanity-io/sanity/commit/84f1a083b9364dcb4ee73f6e455692694822e97b))
* **e2e:** stabilize navbar avatar snapshot ([#14814](https://github.com/sanity-io/sanity/issues/14814)) ([73bc12b](https://github.com/sanity-io/sanity/commit/73bc12b766188a365bb651b6af5a70ca428a247c))
* **history:** restore release revisions with version.replace ([#14813](https://github.com/sanity-io/sanity/issues/14813)) ([16a557c](https://github.com/sanity-io/sanity/commit/16a557c40643dc520fe370d6801982ad015b4028))
* **mutator:** drop lodash-es usages ([#14593](https://github.com/sanity-io/sanity/issues/14593)) ([eca963b](https://github.com/sanity-io/sanity/commit/eca963b915e063dee92be7e05d3c3e25db7ea49b))
* **perspective:** reset sticky perspective for archived releases ([#14753](https://github.com/sanity-io/sanity/issues/14753)) ([aecb75e](https://github.com/sanity-io/sanity/commit/aecb75ec5954cfbac67c4911525fad04847243fa))
* **test:** stabilize chromatic vitest snapshots ([#14710](https://github.com/sanity-io/sanity/issues/14710)) ([044e422](https://github.com/sanity-io/sanity/commit/044e4224ea5fadd0bacb3fcb49fb0cf7591e278c))

### Performance Improvements

* **preview:** stream useValuePreview inputs through one subject ([#14720](https://github.com/sanity-io/sanity/issues/14720)) ([e44cd25](https://github.com/sanity-io/sanity/commit/e44cd25bb829c566331cbf7f188298d133dd3a2c))
## [6.15.0](https://github.com/sanity-io/sanity/compare/v6.14.1...v6.15.0) (2026-09-17)

### Features

* **structure:** add pause to edit for scheduled drafts ([#14274](https://github.com/sanity-io/sanity/issues/14274)) ([6f71196](https://github.com/sanity-io/sanity/commit/6f71196ed73e172a5b8c52865ae9faad305099d9))

### Bug Fixes

* **core:** read the workbench auth token through the SDK message bus ([#14758](https://github.com/sanity-io/sanity/issues/14758)) ([41ba5da](https://github.com/sanity-io/sanity/commit/41ba5da2d43e81e9d48a0ce3c7957a3f4f6d6fb3))
* **core:** replace stale editSchedule key in VersionChip test fixture ([#14759](https://github.com/sanity-io/sanity/issues/14759)) ([9edcf59](https://github.com/sanity-io/sanity/commit/9edcf59a9dfa1c53124285b1df6700d1fb02233d))
* **core:** restore padding bottom on scrollable dialogs ([#14763](https://github.com/sanity-io/sanity/issues/14763)) ([10ff9aa](https://github.com/sanity-io/sanity/commit/10ff9aafe63f6a92e75ba2509fbedc0646b22850))
* **deps:** update sanity-sdk to ^3.2.0 ([#14743](https://github.com/sanity-io/sanity/issues/14743)) ([825c031](https://github.com/sanity-io/sanity/commit/825c031716fb073b4aee6896df5433bf99c9da45))
* **validation:** accept allowed object array selections ([#14765](https://github.com/sanity-io/sanity/issues/14765)) ([e570612](https://github.com/sanity-io/sanity/commit/e57061275a63d223fb0c687f08a253afb5b3d276))
## [6.14.1](https://github.com/sanity-io/sanity/compare/v6.14.0...v6.14.1) (2026-09-16)

### Bug Fixes

* **core:** pin document color-scheme to the resolved studio appearance ([#14745](https://github.com/sanity-io/sanity/issues/14745)) ([c2b3fc2](https://github.com/sanity-io/sanity/commit/c2b3fc2d793108018ea6c458905cbaae846de4e1))
* **deps:** update portabletext ([#14667](https://github.com/sanity-io/sanity/issues/14667)) ([663d296](https://github.com/sanity-io/sanity/commit/663d296f6917d6e26fc2343a3395c27767fb9760))
* **form:** never rewrite a Portable Text block removal to a whole-field unset ([8118ccc](https://github.com/sanity-io/sanity/commit/8118cccf12f5bdba8cfbc1ca16cb698a6c7aa575))
## [6.14.0](https://github.com/sanity-io/sanity/compare/v6.13.2...v6.14.0) (2026-09-15)

### Features

* **tasks:** opt task comments into the Comments API ([#14519](https://github.com/sanity-io/sanity/issues/14519)) ([86855b9](https://github.com/sanity-io/sanity/commit/86855b9eadd86ac2a79ec54a94e68659cb8238b4))

### Bug Fixes

* **core:** reference input autocomplete unexpected blink ([#14740](https://github.com/sanity-io/sanity/issues/14740)) ([a8a4e33](https://github.com/sanity-io/sanity/commit/a8a4e33640f120c25c3cd62527c6e898b35b2f44))
* **core:** use intent link for variants duplicate message ([#14735](https://github.com/sanity-io/sanity/issues/14735)) ([0b7173e](https://github.com/sanity-io/sanity/commit/0b7173ed6ab5cb40da81c48bf0bc0e8e63624d3f))
* **deps:** update dev-non-major ([#14706](https://github.com/sanity-io/sanity/issues/14706)) ([f0f5e66](https://github.com/sanity-io/sanity/commit/f0f5e660e1dd05e02c1c0725df16e6e08ce0b0f2))
* **examples:** stop importing ui5 in ecommerce studio ([#14681](https://github.com/sanity-io/sanity/issues/14681)) ([dee6ac7](https://github.com/sanity-io/sanity/commit/dee6ac749cd780e567184092498c50dd6c64c1c1))
* **form:** keep popovers inside pane when opened from dialogs ([#14734](https://github.com/sanity-io/sanity/issues/14734)) ([2c23972](https://github.com/sanity-io/sanity/commit/2c23972215226882f96d4da38771d38c921a8bdc))
* **portable-text:** only show the annotation toolbar popover for collapsed selections ([#14713](https://github.com/sanity-io/sanity/issues/14713)) ([b670874](https://github.com/sanity-io/sanity/commit/b6708748ebba921e33651f2bf8dfe9b145cf7de3))
* **sanity:** choose-document-destination banner incorrectly superseded deleted-document banners ([a7fcc7c](https://github.com/sanity-io/sanity/commit/a7fcc7cf6eb83174112d0b807015729efc1f872c))
## [6.13.2](https://github.com/sanity-io/sanity/compare/v6.13.1...v6.13.2) (2026-09-11)

### Bug Fixes

* **deps:** update dependency @sanity/cli to ^8.10.0 ([#14707](https://github.com/sanity-io/sanity/issues/14707)) ([b23924d](https://github.com/sanity-io/sanity/commit/b23924d66c894c46e53f5a8cf5a564ffd529ed8c))
* **deps:** update dependency @sanity/icons to ^5.2.2 ([#14697](https://github.com/sanity-io/sanity/issues/14697)) ([77313bb](https://github.com/sanity-io/sanity/commit/77313bba37b99b05f1d353fffc4e998866542f5a))
* **deps:** update dependency @sanity/mutate to ^0.18.2 ([#14692](https://github.com/sanity-io/sanity/issues/14692)) ([8e1279f](https://github.com/sanity-io/sanity/commit/8e1279f28c1338c5cfd8aafc0929cbcdd51f4315))
* **deps:** update dev-non-major ([#14698](https://github.com/sanity-io/sanity/issues/14698)) ([9222afc](https://github.com/sanity-io/sanity/commit/9222afc79c3b09992671fa0a91383598f6647119))
* **deps:** update react monorepo to ^19.3.0 ([#14600](https://github.com/sanity-io/sanity/issues/14600)) ([5f48931](https://github.com/sanity-io/sanity/commit/5f489317e52aca24ac81ff9574de47e5a22c5120))
* **deps:** update typescript-tooling and vite>rolldown to v1.2.8 ([#14678](https://github.com/sanity-io/sanity/issues/14678)) ([ecc4fea](https://github.com/sanity-io/sanity/commit/ecc4fea492276b0ac9da557c25480a86f75b43c5))
* **form:** tolerate a missing path in the form field gutter ([#14714](https://github.com/sanity-io/sanity/issues/14714)) ([5951f9b](https://github.com/sanity-io/sanity/commit/5951f9bad9852f5777943ad0ca60cfa2d5531f82))
* **releases:** resolve every document's revert target before reverting a release ([#14715](https://github.com/sanity-io/sanity/issues/14715)) ([7ca649b](https://github.com/sanity-io/sanity/commit/7ca649b302f310d269fa58138edebf7999bb3705))
* **studio:** preserve light-dark in auto-update bundle css ([#14704](https://github.com/sanity-io/sanity/issues/14704)) ([299acbf](https://github.com/sanity-io/sanity/commit/299acbf9683e287f6c546eaebfde434bd64fc4eb))
* **studio:** stabilize custom spinners in safari ([#14702](https://github.com/sanity-io/sanity/issues/14702)) ([172b1a8](https://github.com/sanity-io/sanity/commit/172b1a809cfc670099fab42aea572f86cb1f6fef))
* **validation:** honor custom slug uniqueness on type aliases ([#14701](https://github.com/sanity-io/sanity/issues/14701)) ([97bae2a](https://github.com/sanity-io/sanity/commit/97bae2ac9754abd8c0a2aa7f1dc93630635949cd))
* **validation:** keep inherited rules and runtime context consistent ([#14703](https://github.com/sanity-io/sanity/issues/14703)) ([2cf1d4e](https://github.com/sanity-io/sanity/commit/2cf1d4ee2167b54095d9e25b690282af81e90cb3))
## [6.13.1](https://github.com/sanity-io/sanity/compare/v6.13.0...v6.13.1) (2026-09-09)

### Bug Fixes

* **core:** make styled-component style props transient so they do not leak to the dom ([#14639](https://github.com/sanity-io/sanity/issues/14639)) ([1c51ca5](https://github.com/sanity-io/sanity/commit/1c51ca54a2e17f3d10d7079a7e51718ce6e973e4))
* **core:** render the workspace menu project name without a layout shift ([#14560](https://github.com/sanity-io/sanity/issues/14560)) ([b992c0b](https://github.com/sanity-io/sanity/commit/b992c0bbefcc451ddfac13c1ea1b4f5d49a957c6))
* **core:** terminate document listener on 401 ([#14680](https://github.com/sanity-io/sanity/issues/14680)) ([59c29f7](https://github.com/sanity-io/sanity/commit/59c29f772942ef8f86950fef4df029d4a0fed421))
* **deps:** update codemirror ([#14605](https://github.com/sanity-io/sanity/issues/14605)) ([a991f45](https://github.com/sanity-io/sanity/commit/a991f4541434fd53d529ebeed7e67aacb8f99191))
* **deps:** update dependency @sanity/cli to ^8.9.1 ([#14675](https://github.com/sanity-io/sanity/issues/14675)) ([5d97879](https://github.com/sanity-io/sanity/commit/5d978795d9b30b301a2473700674d2fb63b19585))
* **deps:** update dependency @sanity/client to ^8.6.1 ([#14647](https://github.com/sanity-io/sanity/issues/14647)) ([0cb729f](https://github.com/sanity-io/sanity/commit/0cb729f94e551a4f5426cf0e28ca181d1a2f2428))
* **deps:** update dependency get-it to ^9.5.4 ([#14644](https://github.com/sanity-io/sanity/issues/14644)) ([9db2382](https://github.com/sanity-io/sanity/commit/9db2382baeda8300cb757ba3df242542400eb5e7))
* **deps:** update dependency motion to ^13.2.0 ([#14610](https://github.com/sanity-io/sanity/issues/14610)) ([bae59a7](https://github.com/sanity-io/sanity/commit/bae59a7dcc9c7a371c0104427f5cd598575119cb))
* **deps:** update dev-non-major ([#14632](https://github.com/sanity-io/sanity/issues/14632)) ([72bd9e0](https://github.com/sanity-io/sanity/commit/72bd9e08a9b2cbb0104f7214688370798911bd86))
* **deps:** update portabletext ([#14674](https://github.com/sanity-io/sanity/issues/14674)) ([289f65f](https://github.com/sanity-io/sanity/commit/289f65f047639c03dacf76b38c481bc831f35521))
* key client-capturing memo caches by credential ([#14672](https://github.com/sanity-io/sanity/issues/14672)) ([02ff775](https://github.com/sanity-io/sanity/commit/02ff775da152689025ac351a3d18b034ff90e419))

### Performance Improvements

* **structure:** stop document action re-render fan-out on every keystroke ([#14559](https://github.com/sanity-io/sanity/issues/14559)) ([c0b4699](https://github.com/sanity-io/sanity/commit/c0b4699d09965d415e1d9f007a81e4723bebd24d))
## [6.13.0](https://github.com/sanity-io/sanity/compare/v6.12.0...v6.13.0) (2026-09-08)

### Features

* **access-ui:** surface SAML enforcement before the request form ([#14357](https://github.com/sanity-io/sanity/issues/14357)) ([7d6d93b](https://github.com/sanity-io/sanity/commit/7d6d93b8e40194ec4a7cfc8d632342e85a119277))
* **comments:** add opt-in comments API plugin ([#14451](https://github.com/sanity-io/sanity/issues/14451)) ([22811af](https://github.com/sanity-io/sanity/commit/22811af1895e64287d5021fa009377e7e6eb5d97))
* **core:** report styled-components sheets and auto-updates in studio diagnostics ([#14562](https://github.com/sanity-io/sanity/issues/14562)) ([4d79e33](https://github.com/sanity-io/sanity/commit/4d79e33114b1a1d79564a7af2820a8a5391b82d8))
* **diagnostics:** report styled components css size ([#14591](https://github.com/sanity-io/sanity/issues/14591)) ([9eaa196](https://github.com/sanity-io/sanity/commit/9eaa196d462313d93d7292378bfeca7af2ae1daf))
* **storybook:** add visual coverage checker and skill ([#14538](https://github.com/sanity-io/sanity/issues/14538)) ([4286a96](https://github.com/sanity-io/sanity/commit/4286a96f4ee5a93048f1c71aeaf8c5d6d4bbde98))
* **structure:** keep panes when creating from a nested pane ([#14580](https://github.com/sanity-io/sanity/issues/14580)) ([3f7137a](https://github.com/sanity-io/sanity/commit/3f7137a82581b9d666d720920eeeeb5b4e4b0e63))
* **test-studio:** add style outline debug panel ([#14563](https://github.com/sanity-io/sanity/issues/14563)) ([926de3c](https://github.com/sanity-io/sanity/commit/926de3ce898f75a1014fcc62daf12a972d0730e1))
* **test-studio:** split style migration metrics ([#14590](https://github.com/sanity-io/sanity/issues/14590)) ([068f07f](https://github.com/sanity-io/sanity/commit/068f07f3c3b6b56270f3a1d41b5e51d7422c703e))
* **typegen:** register query result types on a global SanityQueries interface ([#14537](https://github.com/sanity-io/sanity/issues/14537)) ([b042601](https://github.com/sanity-io/sanity/commit/b04260176ee794c149ef9b4c4e75c369fa6e2404))
* **validation:** add cancellation support ([#14307](https://github.com/sanity-io/sanity/issues/14307)) ([b528986](https://github.com/sanity-io/sanity/commit/b528986e6dbf91f8d3edb505428fc284ca3131eb))
* **validation:** add capability-aware results ([#14306](https://github.com/sanity-io/sanity/issues/14306)) ([7de17c2](https://github.com/sanity-io/sanity/commit/7de17c29494b392553cae32fbf3e9fc010883695))
* **variants:** gate definition delete on permission and explain server refusals ([#14528](https://github.com/sanity-io/sanity/issues/14528)) ([5aa89fa](https://github.com/sanity-io/sanity/commit/5aa89faac97d481ce320ef49129b198c37fe24ff))

### Bug Fixes

* **core:** enforce uniqueness validation in variant definition dialogs ([#14515](https://github.com/sanity-io/sanity/issues/14515)) ([505dba7](https://github.com/sanity-io/sanity/commit/505dba7cc5b25a189a24dada87de33bbdd77404f))
* **core:** keep draft chip avatar orange when no draft exists ([#14598](https://github.com/sanity-io/sanity/issues/14598)) ([c337ea3](https://github.com/sanity-io/sanity/commit/c337ea3badafdaa06fe9ed51cd5f4371490b1c7d))
* **deps:** pin rolldown under vite to 1.2.5 so bundled dev mode loads again ([#14547](https://github.com/sanity-io/sanity/issues/14547)) ([2bb7574](https://github.com/sanity-io/sanity/commit/2bb757407784befe2e749853fe4050060d994f6e))
* **deps:** replace `debug` with `obug` ([#14521](https://github.com/sanity-io/sanity/issues/14521)) ([9712c5f](https://github.com/sanity-io/sanity/commit/9712c5f0462b5ec9451886c76fe6000ee3cd136d))
* **deps:** update dependency @sanity/client to ^8.5.0 ([#14541](https://github.com/sanity-io/sanity/issues/14541)) ([0df8eb0](https://github.com/sanity-io/sanity/commit/0df8eb0eb6951463777f83da95c8361a64268a18))
* **deps:** update dev-non-major ([#14532](https://github.com/sanity-io/sanity/issues/14532)) ([88b9f1c](https://github.com/sanity-io/sanity/commit/88b9f1cde7ed9493c56a0b2a0db8786fa721feeb))
* **deps:** update dev-non-major ([#14554](https://github.com/sanity-io/sanity/issues/14554)) ([5569634](https://github.com/sanity-io/sanity/commit/5569634c0a69569a59528c0c9a891041979abad1))
* **deps:** update dev-non-major ([#14583](https://github.com/sanity-io/sanity/issues/14583)) ([e36a279](https://github.com/sanity-io/sanity/commit/e36a2799a7b43ec376d76c8dd5d59048d56c05d6))
* **deps:** update playwright monorepo to v1.63.0 ([#14611](https://github.com/sanity-io/sanity/issues/14611)) ([6f941c3](https://github.com/sanity-io/sanity/commit/6f941c3e4a40a46ddd6e1c175895ef2929a0ec2a))
* **deps:** update portabletext ([#14526](https://github.com/sanity-io/sanity/issues/14526)) ([8c00bc0](https://github.com/sanity-io/sanity/commit/8c00bc01279b56ff457457a18e13150fb779991f))
* **deps:** update portabletext ([#14573](https://github.com/sanity-io/sanity/issues/14573)) ([6830b9d](https://github.com/sanity-io/sanity/commit/6830b9d05f36e208140bfbdfc649c36157cade25))
* **deps:** update sanity-sdk to ^3.1.0 ([#14564](https://github.com/sanity-io/sanity/issues/14564)) ([0be9f4d](https://github.com/sanity-io/sanity/commit/0be9f4dd8c6d48c5ae4db2f94ee5926323867228))
* **e2e:** capture the studio request error dialog on failed attempts ([#14558](https://github.com/sanity-io/sanity/issues/14558)) ([9c01a9d](https://github.com/sanity-io/sanity/commit/9c01a9dd4eef7212513c2faddb414dc9babf2268))
* **e2e:** write flake report outputs relative to the invoking directory ([#14561](https://github.com/sanity-io/sanity/issues/14561)) ([e314e71](https://github.com/sanity-io/sanity/commit/e314e712c66058ba95f89e3d4f332fdfb3f84a89))
* **form:** constrain pte annotation reference picker width and results height ([#14362](https://github.com/sanity-io/sanity/issues/14362)) ([9f65aa6](https://github.com/sanity-io/sanity/commit/9f65aa6bddae163638a36830cca337c7aaa74cc6))
* **radar:** make drift detection noise-aware ([#14648](https://github.com/sanity-io/sanity/issues/14648)) ([dfa6bb2](https://github.com/sanity-io/sanity/commit/dfa6bb2b9bd2e052a806e17543e8d159cc2a948d))
* **sanity:** false-positive appearance of `ReferenceChangedBanner` ([cf59363](https://github.com/sanity-io/sanity/commit/cf5936336185436888d7418e684075f39db8ea6f))
* **storybook:** align storybook core to 10.6 with addon-vitest ([#14577](https://github.com/sanity-io/sanity/issues/14577)) ([1da9535](https://github.com/sanity-io/sanity/commit/1da9535c68747017d6e4166fac00e253d64cead0))
* **test-studio:** count styled ui v5 components as both systems ([#14629](https://github.com/sanity-io/sanity/issues/14629)) ([f4cf57a](https://github.com/sanity-io/sanity/commit/f4cf57acdbea0b5498c7527aa07fc4a2ccf82c28))
* **test-studio:** shorten style panel labels and use green and red ui colors ([#14615](https://github.com/sanity-io/sanity/issues/14615)) ([11d2b0a](https://github.com/sanity-io/sanity/commit/11d2b0a7089443d4fd90a00801e95fd1d55a9dc2))
* **util:** use get-it/any-signal so cancellation works on Safari 17 ([#14641](https://github.com/sanity-io/sanity/issues/14641)) ([c7feba7](https://github.com/sanity-io/sanity/commit/c7feba775f070f7076bb93413a06ff3e70b149f1))

### Performance Improvements

* **core:** consolidate equality checks on dequal/lite and domain comparators ([#14501](https://github.com/sanity-io/sanity/issues/14501)) ([fccc674](https://github.com/sanity-io/sanity/commit/fccc67448c5f5777ecdeb2e7690ca4a8f85ca229))
* **sanity:** fix idle and typing re-renders found via react devtools profiling ([#14495](https://github.com/sanity-io/sanity/issues/14495)) ([a0e2c6b](https://github.com/sanity-io/sanity/commit/a0e2c6b023cfe3ffe20f2feb5a373bd1a80d8aae))
## [6.12.0](https://github.com/sanity-io/sanity/compare/v6.11.0...v6.12.0) (2026-09-01)

### Features

* **cli:** expose asset source view definition ([#14446](https://github.com/sanity-io/sanity/issues/14446)) ([ee27749](https://github.com/sanity-io/sanity/commit/ee27749bb3b01df5b427bbe1433c267f63afef16))
* **cli:** expose typed view and web worker helpers ([#14373](https://github.com/sanity-io/sanity/issues/14373)) ([7825a45](https://github.com/sanity-io/sanity/commit/7825a45f5f8b48e11cb247b4f86827883d8fa6df))
* **i18n:** add componentProps to translate component ([#13368](https://github.com/sanity-io/sanity/issues/13368)) ([df297bc](https://github.com/sanity-io/sanity/commit/df297bc887b475ab9597765b607db50d5cf8e46f))
* **sanity:** compute whether form values differ to base variant ([c06b0aa](https://github.com/sanity-io/sanity/commit/c06b0aa87b62785145abe8d5e2706fc11e572d53))
* **sanity:** form field base variant diff indicator ([51a88c3](https://github.com/sanity-io/sanity/commit/51a88c375d891b7b26e9856971b33cfd7a92379d))
* **validation:** add headless document validation package ([#14093](https://github.com/sanity-io/sanity/issues/14093)) ([51f4486](https://github.com/sanity-io/sanity/commit/51f448658213df354afb61746b459dc94f7c10b8))
* **validation:** add stable codes to validation markers ([#14137](https://github.com/sanity-io/sanity/issues/14137)) ([e92ea70](https://github.com/sanity-io/sanity/commit/e92ea704d74e5013bfbe091edb85e3298b5330f6))
* **validation:** add workspace compatibility overload ([#14224](https://github.com/sanity-io/sanity/issues/14224)) ([a9a24b9](https://github.com/sanity-io/sanity/commit/a9a24b9e100a21f5e9d73f374bb644f7097f6fe4))

### Bug Fixes

* **calendar:** align weekday headers with locale week start ([#14386](https://github.com/sanity-io/sanity/issues/14386)) ([70cd7a5](https://github.com/sanity-io/sanity/commit/70cd7a5279d125755e36d72cf01d1184941e364b))
* **core:** fallback to published doc when creating a draft variant ([#14387](https://github.com/sanity-io/sanity/issues/14387)) ([66489a3](https://github.com/sanity-io/sanity/commit/66489a3d89beaa997ea3fa079616d107e2233324))
* **core:** hide navbar overflow menu when no tools are collapsed ([#14435](https://github.com/sanity-io/sanity/issues/14435)) ([ef42b24](https://github.com/sanity-io/sanity/commit/ef42b24ebe48c07d893da6eac3ed3731858b2c01))
* **core:** stop reporting teardown aborts to Sentry ([#14338](https://github.com/sanity-io/sanity/issues/14338)) ([b61e981](https://github.com/sanity-io/sanity/commit/b61e98153f7999e08fc74be735d39d7b9be5c1e0))
* **deps:** pin ui5 to exact @sanity/ui version ([#14462](https://github.com/sanity-io/sanity/issues/14462)) ([25f9028](https://github.com/sanity-io/sanity/commit/25f90280f6cd3f5ea87c4dc707ea89918ccf5f10))
* **deps:** repair duplicate sanity ui lockfile entry ([#14431](https://github.com/sanity-io/sanity/issues/14431)) ([fb2eb36](https://github.com/sanity-io/sanity/commit/fb2eb364159ac141bea63e3c06adce4c2f3e2ea9))
* **deps:** update codemirror ([#14479](https://github.com/sanity-io/sanity/issues/14479)) ([eb710d9](https://github.com/sanity-io/sanity/commit/eb710d9afc1f7ce4c73d719f6ba8acce719fc0b6))
* **deps:** update dependency @sanity/cli to ^8.5.0 ([#14428](https://github.com/sanity-io/sanity/issues/14428)) ([393c97d](https://github.com/sanity-io/sanity/commit/393c97d648c1f46192bdde8680db54166acc6541))
* **deps:** update dependency @sanity/cli to ^8.6.0 ([#14370](https://github.com/sanity-io/sanity/issues/14370)) ([2922cde](https://github.com/sanity-io/sanity/commit/2922cdea0101f47836594899a8de4d5cd08dda0f))
* **deps:** update dependency @sanity/cli to ^8.7.0 ([#14492](https://github.com/sanity-io/sanity/issues/14492)) ([5531793](https://github.com/sanity-io/sanity/commit/55317932f9723eca701543e3079a1d79fa636263))
* **deps:** update dependency @sanity/client to ^8.3.0 ([#14347](https://github.com/sanity-io/sanity/issues/14347)) ([82fbef4](https://github.com/sanity-io/sanity/commit/82fbef4313cf27b1dea0e713d9d782e717681078))
* **deps:** update dependency @sanity/client to ^8.4.0 ([#14417](https://github.com/sanity-io/sanity/issues/14417)) ([04b3e4b](https://github.com/sanity-io/sanity/commit/04b3e4b27a25a843144ac22fba20b888e03b4fd3))
* **deps:** update dependency get-it to ^9.5.2 ([#14430](https://github.com/sanity-io/sanity/issues/14430)) ([b47dc98](https://github.com/sanity-io/sanity/commit/b47dc980db00fe666b09e76df111376d26518f7e))
* **deps:** update dependency xstate to ^5.32.6 ([#14415](https://github.com/sanity-io/sanity/issues/14415)) ([3a1e1a2](https://github.com/sanity-io/sanity/commit/3a1e1a2edaf529345cbdb8ff6f444c57bb911d25))
* **deps:** update dev-non-major ([#14405](https://github.com/sanity-io/sanity/issues/14405)) ([6561a69](https://github.com/sanity-io/sanity/commit/6561a69557cf84897ef8a54c0d4c39bddc7cfaea))
* **deps:** update dev-non-major ([#14480](https://github.com/sanity-io/sanity/issues/14480)) ([08702eb](https://github.com/sanity-io/sanity/commit/08702eb2950e25271705e800b48bd13cdfc4d471))
* **deps:** update portabletext ([#14350](https://github.com/sanity-io/sanity/issues/14350)) ([a3dd233](https://github.com/sanity-io/sanity/commit/a3dd233eb1bdb6bf90d41624ecd37c50acbd89df))
* **form:** follow change connectors when scrolling popovers ([#14161](https://github.com/sanity-io/sanity/issues/14161)) ([3ac5ebd](https://github.com/sanity-io/sanity/commit/3ac5ebd9f02b6e4e3c6b1c7c592a5dab7a65e0ce))
* **form:** keep portable text fullscreen when resizing the browser ([#14358](https://github.com/sanity-io/sanity/issues/14358)) ([a8c0a84](https://github.com/sanity-io/sanity/commit/a8c0a84c708697365072570ce245fa0b034355f1))
* **mutator:** drop patch paths that cannot apply to the local document ([#14458](https://github.com/sanity-io/sanity/issues/14458)) ([0bc142d](https://github.com/sanity-io/sanity/commit/0bc142d2086dc824bdcab403bf0c88ba58c066a2))
* **presentation:** stop swallowing toolbar navigations and duplicating the presentation channel ([#14440](https://github.com/sanity-io/sanity/issues/14440)) ([97da45a](https://github.com/sanity-io/sanity/commit/97da45ae8cfa3598014017a32682e380341fd05e))
* **releases:** keep row action menu visible on smaller screens ([#14361](https://github.com/sanity-io/sanity/issues/14361)) ([75c0a8b](https://github.com/sanity-io/sanity/commit/75c0a8b9f1752cb6c55d6c92996f4382ac17fe9a))
* **sanity:** honor validation concurrency options ([#14143](https://github.com/sanity-io/sanity/issues/14143)) ([283f16e](https://github.com/sanity-io/sanity/commit/283f16e0644bfb512464b4430705fe7e58551aa2))
* show diagnostics panel regardless of being in dashboard ([#14444](https://github.com/sanity-io/sanity/issues/14444)) ([8018d43](https://github.com/sanity-io/sanity/commit/8018d431838739d5c4fb63560b362198dc7ad446))
* **structure:** keep document header height stable when variants is enabled ([#14432](https://github.com/sanity-io/sanity/issues/14432)) ([4cbfbae](https://github.com/sanity-io/sanity/commit/4cbfbae7a6a1b40df0139f48cde1c0309b505c51))
* **studio:** link studio registration docs from the cors interstitial ([#14359](https://github.com/sanity-io/sanity/issues/14359)) ([9bca5c8](https://github.com/sanity-io/sanity/commit/9bca5c87a7212d8ca862c4c46cb53c13c9d6a4a3))
* **test-studio:** report the bundled sanity version in the studio banner ([#14425](https://github.com/sanity-io/sanity/issues/14425)) ([ad0eeff](https://github.com/sanity-io/sanity/commit/ad0eeffae8c70c1d52ee638c47b6dd2c95b06f36))
* **vision:** explain incompatible release perspective errors ([#14272](https://github.com/sanity-io/sanity/issues/14272)) ([3887d9b](https://github.com/sanity-io/sanity/commit/3887d9bb3c751c5c6f975ea1baa0183505e70f1d))

### Performance Improvements

* **sanity:** remove displayName assignments that break tree-shaking ([#14248](https://github.com/sanity-io/sanity/issues/14248)) ([ef46627](https://github.com/sanity-io/sanity/commit/ef46627c87e8a63846ca6cc6c24cec050cda16e2))
## [6.11.0](https://github.com/sanity-io/sanity/compare/v6.10.1...v6.11.0) (2026-08-25)

### Features

* **core:** redesign perspective bar filters as pills ([#14176](https://github.com/sanity-io/sanity/issues/14176)) ([6435792](https://github.com/sanity-io/sanity/commit/643579266ee52e1693a512fa123cbdf8d5d53e20))
* **form:** make the useFormValue path optional ([#14302](https://github.com/sanity-io/sanity/issues/14302)) ([9b5a099](https://github.com/sanity-io/sanity/commit/9b5a0993915e8f7fc43f7b354a33d539925db4ae))
* **metrics:** collect git history, release tags + npm metadata ([#14297](https://github.com/sanity-io/sanity/issues/14297)) ([dd4ea1f](https://github.com/sanity-io/sanity/commit/dd4ea1f7117f591013c92a59453d134dc565e07f))
* **structure:** support custom component pane widths ([#13538](https://github.com/sanity-io/sanity/issues/13538)) ([901e91c](https://github.com/sanity-io/sanity/commit/901e91cd237d2de5455ac79726a2336a9d99b4ca))
* **studio:** diagnostics panel ([#14264](https://github.com/sanity-io/sanity/issues/14264)) ([8335e1d](https://github.com/sanity-io/sanity/commit/8335e1d00044761251c62101ad0542e28dff564f))

### Bug Fixes

* **@sanity/schema:** allow i18nTitleKey on portable-text styles/lists and export defaults ([#13494](https://github.com/sanity-io/sanity/issues/13494)) ([#13831](https://github.com/sanity-io/sanity/issues/13831)) ([8bbe6c7](https://github.com/sanity-io/sanity/commit/8bbe6c795422b650974cbab0df5f6a5b411406c3))
* **core:** apply the selected style to every block in the selection, not only the focus block ([3379eaf](https://github.com/sanity-io/sanity/commit/3379eaf7d203579cd974ec2341b8e35ed344eb24))
* **core:** bump bifur-client to v2 to stop closing its websocket mid-handshake ([#14152](https://github.com/sanity-io/sanity/issues/14152)) ([f140e4e](https://github.com/sanity-io/sanity/commit/f140e4e5e84d933fce7340fbb3b5820852b6d819))
* **core:** declare sideEffects true to silence publint suggestion ([#14129](https://github.com/sanity-io/sanity/issues/14129)) ([0a8ed7a](https://github.com/sanity-io/sanity/commit/0a8ed7a9b91d591e248331d4637766c2f421b508))
* **core:** defer workspace menu boot requests via react-rx warm-up skip ([#14234](https://github.com/sanity-io/sanity/issues/14234)) ([1d95a40](https://github.com/sanity-io/sanity/commit/1d95a40bcf226e8cba1542349f2597c977cb350f))
* **core:** hide agent versions from the document versions tooltip ([#14235](https://github.com/sanity-io/sanity/issues/14235)) ([2ac6440](https://github.com/sanity-io/sanity/commit/2ac64400c265bf49d8c55b45b47d8cccd3839dfd))
* **core:** hide default variant label when variants are disabled ([#14216](https://github.com/sanity-io/sanity/issues/14216)) ([9eee0d6](https://github.com/sanity-io/sanity/commit/9eee0d6261ce1f813ba180ddd1d22010793542ef))
* **core:** only deprecate useClient when called without options ([#14202](https://github.com/sanity-io/sanity/issues/14202)) ([1f167b3](https://github.com/sanity-io/sanity/commit/1f167b3eebc6e82202d17e92ae25b80d2985dff8))
* **core:** update variants nav ([#14125](https://github.com/sanity-io/sanity/issues/14125)) ([f53bc43](https://github.com/sanity-io/sanity/commit/f53bc43453cba34315e680c9d481f6279ff705ef))
* deliver document presence synchronously via useObservablePromise ([#14171](https://github.com/sanity-io/sanity/issues/14171)) ([6e61079](https://github.com/sanity-io/sanity/commit/6e610796e6b6d9b83b945462b9b7bba6cafe3d78))
* **deps:** update codemirror ([#14291](https://github.com/sanity-io/sanity/issues/14291)) ([37e757a](https://github.com/sanity-io/sanity/commit/37e757a810e33a516af331e8b714e297b3bb7577))
* **deps:** update dependency @portabletext/react to ^8.0.1 ([#14256](https://github.com/sanity-io/sanity/issues/14256)) ([f6b568c](https://github.com/sanity-io/sanity/commit/f6b568ca18d27f4481a1a33c66104c2307df228f))
* **deps:** update dependency @sanity/cli to ^8.0.3 ([#14158](https://github.com/sanity-io/sanity/issues/14158)) ([5083a18](https://github.com/sanity-io/sanity/commit/5083a18afa7fb47edc99df8818ba2c74e36885ee))
* **deps:** update dependency @sanity/cli to ^8.2.1 ([#14257](https://github.com/sanity-io/sanity/issues/14257)) ([2de8a6b](https://github.com/sanity-io/sanity/commit/2de8a6bf579868c8148acbc63619a374baeba57b))
* **deps:** update dependency @sanity/cli to ^8.3.0 ([#14292](https://github.com/sanity-io/sanity/issues/14292)) ([706f3be](https://github.com/sanity-io/sanity/commit/706f3be38419885920175872d18072f58611fede))
* **deps:** update dependency @sanity/client to ^8.2.0 ([#14189](https://github.com/sanity-io/sanity/issues/14189)) ([1ca4b5c](https://github.com/sanity-io/sanity/commit/1ca4b5c297c1c327dc4e339b7740be4445f18ae1))
* **deps:** update dependency @sanity/client to v8 ([#14159](https://github.com/sanity-io/sanity/issues/14159)) ([60f2cf7](https://github.com/sanity-io/sanity/commit/60f2cf7da7a5bcfa0d92d52267a6fda569505a15))
* **deps:** update dependency @sanity/preview-url-secret to ^4.1.5 ([#14258](https://github.com/sanity-io/sanity/issues/14258)) ([607ea57](https://github.com/sanity-io/sanity/commit/607ea5712fecd2fbaf299c01a661d3d1afd00403))
* **deps:** update dependency @sanity/ui to ^4.0.6 ([#14245](https://github.com/sanity-io/sanity/issues/14245)) ([1b81f86](https://github.com/sanity-io/sanity/commit/1b81f866a7f12532da8340533e380edb3dbd412d))
* **deps:** update dependency get-it to ^9.5.0 ([#13482](https://github.com/sanity-io/sanity/issues/13482)) ([66cf5ff](https://github.com/sanity-io/sanity/commit/66cf5ff4328e4f4aec2289176d435da90edd4bf8))
* **deps:** update dependency get-it to ^9.5.1 ([#14204](https://github.com/sanity-io/sanity/issues/14204)) ([35df047](https://github.com/sanity-io/sanity/commit/35df047e6098c596633b52f93f9e8bf6673f8acd))
* **deps:** update dependency get-it to v9 ([#14079](https://github.com/sanity-io/sanity/issues/14079)) ([d9ca364](https://github.com/sanity-io/sanity/commit/d9ca364750af32e301ed62caa33dd46bd562a18b))
* **deps:** update dependency motion to ^13.1.1 ([#14288](https://github.com/sanity-io/sanity/issues/14288)) ([e58cc4b](https://github.com/sanity-io/sanity/commit/e58cc4bc9fdc4a730fc0433170f542a0b4df48c0))
* **deps:** update dev-non-major ([#14212](https://github.com/sanity-io/sanity/issues/14212)) ([601b902](https://github.com/sanity-io/sanity/commit/601b9025a39db070a72b3da93f9be0f0fed7f445))
* **deps:** update portabletext ([#14173](https://github.com/sanity-io/sanity/issues/14173)) ([00136c3](https://github.com/sanity-io/sanity/commit/00136c3f94c32d96e50a2b75868715064f4a5acc))
* **deps:** update portabletext ([#14296](https://github.com/sanity-io/sanity/issues/14296)) ([9d3ba5d](https://github.com/sanity-io/sanity/commit/9d3ba5d96fa60b71b71836dc8f2b0d29e991651e))
* **deps:** update portabletext ([#14314](https://github.com/sanity-io/sanity/issues/14314)) ([77e0869](https://github.com/sanity-io/sanity/commit/77e08697ff71e3e53ed131673cb0c8166a007a8e))
* **deps:** update vitest monorepo to ^4.1.11 ([#14205](https://github.com/sanity-io/sanity/issues/14205)) ([7f2e291](https://github.com/sanity-io/sanity/commit/7f2e291b2e01fced8f30ed9cf4e26c1966307c4f))
* **deps:** upgrade portabletext packages to latest majors ([#14317](https://github.com/sanity-io/sanity/issues/14317)) ([930bb00](https://github.com/sanity-io/sanity/commit/930bb00b6bbeadcb5eaf3d0844349278d2e9314e))
* **form:** make field actions menu title translatable ([#14151](https://github.com/sanity-io/sanity/issues/14151)) ([3659e03](https://github.com/sanity-io/sanity/commit/3659e038effc524ee3e3510810cbb3268223ce1f))
* **form:** pass real document id to field actions ([#14145](https://github.com/sanity-io/sanity/issues/14145)) ([dddabc4](https://github.com/sanity-io/sanity/commit/dddabc4cd78c28847175c047e46b8b9b151ef1e3))
* key useDocumentValues memo on path contents to prevent render loops ([#14241](https://github.com/sanity-io/sanity/issues/14241)) ([e089afd](https://github.com/sanity-io/sanity/commit/e089afde2646ed4c649e81bebf5e4af4ba0b6188))
* **pkg:** add missing engines.node fields ([#14126](https://github.com/sanity-io/sanity/issues/14126)) ([7009966](https://github.com/sanity-io/sanity/commit/7009966be9aa012efbb1da24926bd4e102f275dc))
* **portable-text:** stop annotation and comment popovers from flashing while the annotation editor opens ([#14240](https://github.com/sanity-io/sanity/issues/14240)) ([22a5e33](https://github.com/sanity-io/sanity/commit/22a5e3345e35adc5f841259442750fecae11ea31))
* **releases:** honour document action filters in version and release menus ([#14244](https://github.com/sanity-io/sanity/issues/14244)) ([8c8d1b7](https://github.com/sanity-io/sanity/commit/8c8d1b75c8860b1b2241929a14d5134230295120))
* **sanity:** stop labelling live-edit presence as untitled release ([#14119](https://github.com/sanity-io/sanity/issues/14119)) ([c59a700](https://github.com/sanity-io/sanity/commit/c59a70009115917638100f79248d7335af050bee))
* **structure:** centre document pane back button on narrow viewports ([#14133](https://github.com/sanity-io/sanity/issues/14133)) ([d341e99](https://github.com/sanity-io/sanity/commit/d341e995b04ebd5c355204d5015e52aac87ac758))
* **structure:** drop stale help url from missing child warning ([#14139](https://github.com/sanity-io/sanity/issues/14139)) ([0f9c38b](https://github.com/sanity-io/sanity/commit/0f9c38bf3ba72aa63e10f97c74f46cb67fa20818))
* **structure:** hide collapsed pane search controls ([#14140](https://github.com/sanity-io/sanity/issues/14140)) ([d3fa2ef](https://github.com/sanity-io/sanity/commit/d3fa2ef73a8e5165194209e9a0db0319a268d10a))
* **structure:** keep inspect search input responsive ([#14136](https://github.com/sanity-io/sanity/issues/14136)) ([a8709ca](https://github.com/sanity-io/sanity/commit/a8709ca6c34624d463000bab1bca2056fbcb54d7))
* **structure:** prevent stacked delete dialogs after keyboard shortcut ([#14110](https://github.com/sanity-io/sanity/issues/14110)) ([572a4ba](https://github.com/sanity-io/sanity/commit/572a4ba4d35ab01c7b4aa56895fe7b3483ff3178))
* **studio:** keep navbar tool overflow menu visible with long release names ([#14149](https://github.com/sanity-io/sanity/issues/14149)) ([d9d08f6](https://github.com/sanity-io/sanity/commit/d9d08f6b6adddbf0aaf43e69ed97be79d3fe6789))

### Performance Improvements

* **build:** run react compiler on oxc instead of babel ([#14199](https://github.com/sanity-io/sanity/issues/14199)) ([822c6ad](https://github.com/sanity-io/sanity/commit/822c6ad446de99e60d13af37fe7652273774c871))
* **compiler:** allow compilation of displayName and try/finally sites ([#14226](https://github.com/sanity-io/sanity/issues/14226)) ([a113baa](https://github.com/sanity-io/sanity/commit/a113baa0ac9c47cfa9bbd9a60325b3619fff9098))
## [6.10.1](https://github.com/sanity-io/sanity/compare/v6.10.0...v6.10.1) (2026-08-18)

### Bug Fixes

* **build:** bake correct package version into cdn module bundles ([#14155](https://github.com/sanity-io/sanity/issues/14155)) ([3e5a82e](https://github.com/sanity-io/sanity/commit/3e5a82e1a10b7247a92db4cd6f2388406bd1db5b))
* **core:** classify client v8 timeout errors in the request-error channel ([#14146](https://github.com/sanity-io/sanity/issues/14146)) ([dc5e4c0](https://github.com/sanity-io/sanity/commit/dc5e4c08c725c99eed19a9d3da5df273bf57ed61))
* **core:** duplicate variant documents into the same variant ([#14041](https://github.com/sanity-io/sanity/issues/14041)) ([a29e7a7](https://github.com/sanity-io/sanity/commit/a29e7a72f69f5fc1c061ddf21df14b642659329e))
## [6.10.0](https://github.com/sanity-io/sanity/compare/v6.9.2...v6.10.0) (2026-08-18)

### Features

* **access-ui:** add renderAction slot and note in submit callback ([#13990](https://github.com/sanity-io/sanity/issues/13990)) ([f3be9e8](https://github.com/sanity-io/sanity/commit/f3be9e854dc3fcf42fa04b4be6794beb961e224c))
* **access-ui:** bootstrap shared request-access package ([#13977](https://github.com/sanity-io/sanity/issues/13977)) ([de9c7a4](https://github.com/sanity-io/sanity/commit/de9c7a4bfddc467696513a2a0dee5d662a96ffe7))
* **core:** replace request access screen with sanity access-ui ([#13978](https://github.com/sanity-io/sanity/issues/13978)) ([4f77828](https://github.com/sanity-io/sanity/commit/4f77828c1fc0a59e6112309f0a239374b53c85a2))
* **e2e:** add chromatic visual regression snapshots to the e2e suite ([#14003](https://github.com/sanity-io/sanity/issues/14003)) ([276d055](https://github.com/sanity-io/sanity/commit/276d0558927211fab6711df0a532d0f887ffbc52))
* **releases:** instrument release description usage ([#13775](https://github.com/sanity-io/sanity/issues/13775)) ([dbe61d6](https://github.com/sanity-io/sanity/commit/dbe61d676761985de1a67f9722392f81f1ddf34c))
* **sanity:** add _unstable-embedded export for embedded form rendering ([#13982](https://github.com/sanity-io/sanity/issues/13982)) ([b9bee41](https://github.com/sanity-io/sanity/commit/b9bee418e676aacf9a77a0eaff1295c79cd0a2e3))
* **storybook:** add visual regression testing with chromatic ([#14002](https://github.com/sanity-io/sanity/issues/14002)) ([ac542a4](https://github.com/sanity-io/sanity/commit/ac542a4830107bd325ffce7a840534974b14839f))
* **studio:** provide SDKStudioContext to enable zero-config SDK usage ([#12157](https://github.com/sanity-io/sanity/issues/12157)) ([5354056](https://github.com/sanity-io/sanity/commit/53540567b71542724567796c3810cb774ba4da95))
* **test-studio:** add sso login option for sandbox org ([#14089](https://github.com/sanity-io/sanity/issues/14089)) ([dbd7e76](https://github.com/sanity-io/sanity/commit/dbd7e768743d0fbf532906e4b262c9809ac1da1d))
* **vision:** pass navbar variant with pinned release queries ([#14063](https://github.com/sanity-io/sanity/issues/14063)) ([ee6ebee](https://github.com/sanity-io/sanity/commit/ee6ebee9f5b48aa933905dec06ea658b8d6405ba))

### Bug Fixes

* **bench:** borrow head harness install for worktree builds ([#14040](https://github.com/sanity-io/sanity/issues/14040)) ([c1eaa37](https://github.com/sanity-io/sanity/commit/c1eaa3751fb0f959d0456e075d5615006051a168))
* **core:** declare the `Style` and `ListItem` prop shapes locally ([#14049](https://github.com/sanity-io/sanity/issues/14049)) ([e032325](https://github.com/sanity-io/sanity/commit/e0323255b9e8dad481200786bc09187d0cefccff))
* **core:** hide lapsed unclaimed project nudge ([#13993](https://github.com/sanity-io/sanity/issues/13993)) ([908f00d](https://github.com/sanity-io/sanity/commit/908f00dcd958e547dfbb13857557d2d121a0dce0))
* **core:** improve unclaimed project nudge accessibility ([#13995](https://github.com/sanity-io/sanity/issues/13995)) ([79677e1](https://github.com/sanity-io/sanity/commit/79677e10e5aef2ee44d4c24be6b6f62e1590ab4a))
* **core:** increase spacing between troubleshooting tips ([#14099](https://github.com/sanity-io/sanity/issues/14099)) ([a2d57e6](https://github.com/sanity-io/sanity/commit/a2d57e63e208d5de7ca12b869f36d4fbf0093ff7))
* **core:** link status.sanity.io in network troubleshooting tips ([#14095](https://github.com/sanity-io/sanity/issues/14095)) ([8ee1ed0](https://github.com/sanity-io/sanity/commit/8ee1ed0cd3411d575a5d1f27bbafe62b3a788451))
* **core:** open the added annotation via `markDefPaths` instead of the deprecated `markDefPath` ([#14048](https://github.com/sanity-io/sanity/issues/14048)) ([44d3ee2](https://github.com/sanity-io/sanity/commit/44d3ee22ce2d8242139f514d69e946443e4f772a))
* **core:** record a resolvable schema type name at copy time ([#14035](https://github.com/sanity-io/sanity/issues/14035)) ([ec4383a](https://github.com/sanity-io/sanity/commit/ec4383a5f6c7663b2ef2dba8d77be993fa156597))
* **core:** redirect to login after project claim ([#14042](https://github.com/sanity-io/sanity/issues/14042)) ([4666d4e](https://github.com/sanity-io/sanity/commit/4666d4eac852391b861c3c019d172b1c96c37cca))
* **deps:** update dependency @portabletext/react to v8 ([#14082](https://github.com/sanity-io/sanity/issues/14082)) ([14c460a](https://github.com/sanity-io/sanity/commit/14c460afa8f6b09114fa04ac97f8806f7f12b5b8))
* **deps:** update dependency @sanity/cli to ^8.0.2 ([#14113](https://github.com/sanity-io/sanity/issues/14113)) ([9a3f73a](https://github.com/sanity-io/sanity/commit/9a3f73a01b7ffb4f875b54289a8dafab2dfe9557))
* **deps:** update dependency @sanity/cli to v8 ([68297d0](https://github.com/sanity-io/sanity/commit/68297d0b0ca6d9e8068a4e971a731ad279f8e169))
* **deps:** update dependency @sanity/presentation-comlink to ^2.2.3 ([#13980](https://github.com/sanity-io/sanity/issues/13980)) ([2356a5b](https://github.com/sanity-io/sanity/commit/2356a5b92a0d1a7a18ec42414d21612e51410531))
* **deps:** update dependency @sanity/preview-url-secret to ^4.1.4 ([#14077](https://github.com/sanity-io/sanity/issues/14077)) ([cf51cf9](https://github.com/sanity-io/sanity/commit/cf51cf94659c33729c403da78bcf4939062e31ac))
* **deps:** update dependency motion to ^13.1.0 ([#13981](https://github.com/sanity-io/sanity/issues/13981)) ([67ac5e9](https://github.com/sanity-io/sanity/commit/67ac5e90814273a84b8042fcabcd03622df2efef))
* **deps:** update dev-non-major ([#14078](https://github.com/sanity-io/sanity/issues/14078)) ([bb95b55](https://github.com/sanity-io/sanity/commit/bb95b55cdda7bf460b549686edabd4d2667dd814))
* **deps:** update portabletext ([#14080](https://github.com/sanity-io/sanity/issues/14080)) ([9079e9a](https://github.com/sanity-io/sanity/commit/9079e9af159e51210fab46d838229031e349c37a))
* **deps:** update portabletext to v6 ([#14084](https://github.com/sanity-io/sanity/issues/14084)) ([1012cce](https://github.com/sanity-io/sanity/commit/1012ccec4f4d48e5f478afb6b235aaa2da2f620a))
* **e2e:** pin workspace icon for chromatic snapshot stability ([#14022](https://github.com/sanity-io/sanity/issues/14022)) ([49133aa](https://github.com/sanity-io/sanity/commit/49133aa6e3e097c7764bd7dc8fc90947c51ab1c5))
* forward the workspace apiHost to the embedded sdk instance ([#13998](https://github.com/sanity-io/sanity/issues/13998)) ([2bc730c](https://github.com/sanity-io/sanity/commit/2bc730cf32441a2cd2d36d43c9495fe5a8095d34))
* **presentation:** replace path-to-regexp with urlpattern for main document routes ([#14028](https://github.com/sanity-io/sanity/issues/14028)) ([7147d04](https://github.com/sanity-io/sanity/commit/7147d045e03af3217fa76c593c60ab6768d2ea92))
* **presentation:** surface connection error when preview iframe never finishes loading ([#13976](https://github.com/sanity-io/sanity/issues/13976)) ([f577cec](https://github.com/sanity-io/sanity/commit/f577cec5e1db71a30a38a65ebaf8fc04870e5493))
* prevent layout shift when switching field groups in dialog ([#14039](https://github.com/sanity-io/sanity/issues/14039)) ([4eeeb55](https://github.com/sanity-io/sanity/commit/4eeeb55de1672a57a7e25311a89864687ba018e7))
* **structure:** keep manage versions when document has no actions ([#14031](https://github.com/sanity-io/sanity/issues/14031)) ([66e492c](https://github.com/sanity-io/sanity/commit/66e492cf068d52938eec969cfc354d8bb3a50adf))
* **structure:** show published badge for live edit documents ([#14029](https://github.com/sanity-io/sanity/issues/14029)) ([f859eb2](https://github.com/sanity-io/sanity/commit/f859eb231d3c1236cea6b345761e8bdd8c64eeb3))
* **structure:** variants unpublish updates ([#13938](https://github.com/sanity-io/sanity/issues/13938)) ([6e3ced7](https://github.com/sanity-io/sanity/commit/6e3ced7825e8dbb2341f2e80b9425bff95f30bc4))
* **studio:** replace robot token sign out with claim action ([#14044](https://github.com/sanity-io/sanity/issues/14044)) ([bbe74b5](https://github.com/sanity-io/sanity/commit/bbe74b55a192f7c38583f5f04f595309efd70a51))
* **variants:** allow colons and reject commas in condition values ([#14021](https://github.com/sanity-io/sanity/issues/14021)) ([b9e2e17](https://github.com/sanity-io/sanity/commit/b9e2e17d474f00fedb84d055e11ee3a4d37a268c))
* **variants:** report ALREADY_UNPUBLISHED for release-scoped variants ([#14012](https://github.com/sanity-io/sanity/issues/14012)) ([0b6b972](https://github.com/sanity-io/sanity/commit/0b6b972bca311d3ec3409eb57ddf2adac5da7e84))
* **vision:** stop swallowing paste events outside vision ([#14016](https://github.com/sanity-io/sanity/issues/14016)) ([75de447](https://github.com/sanity-io/sanity/commit/75de4472819f2c9ccc64fc0916b8ea8345cfa0e0))
## [6.9.2](https://github.com/sanity-io/sanity/compare/v6.9.1...v6.9.2) (2026-08-11)

### Bug Fixes

* allow revert confirm popover to flip above the button ([#13936](https://github.com/sanity-io/sanity/issues/13936)) ([f92d42c](https://github.com/sanity-io/sanity/commit/f92d42c56d327273ee08bd5c2d2c0fb521953257))
* **bench:** plot trend charts by commit date instead of run time ([#13955](https://github.com/sanity-io/sanity/issues/13955)) ([d77842a](https://github.com/sanity-io/sanity/commit/d77842ae9cf36784e17229aae0ec2a24e5469967))
* **comments:** enable click-outside handler when comment popover is open ([#12695](https://github.com/sanity-io/sanity/issues/12695)) ([e84ea82](https://github.com/sanity-io/sanity/commit/e84ea826f30a3ad923b85da2216a48fcd6b8601c))
* **comments:** keep mention menu sized in oneLine PTE fields ([#13888](https://github.com/sanity-io/sanity/issues/13888)) ([e8293a9](https://github.com/sanity-io/sanity/commit/e8293a9c9e0a655348b2b57beeaeea1eebbb49f2))
* **core:** keep an open object dialog open when focus lands on the item itself ([#13924](https://github.com/sanity-io/sanity/issues/13924)) ([5f7d3af](https://github.com/sanity-io/sanity/commit/5f7d3afa465e5efcd897e77c9da70b52d93eb2ed))
* **core:** lock in intended publish date when scheduling a release ([#13824](https://github.com/sanity-io/sanity/issues/13824)) ([b37fa23](https://github.com/sanity-io/sanity/commit/b37fa2395d7b242f049a52bf45bd4d9d583a957d))
* **core:** rename document inventory button to manage versions ([#13930](https://github.com/sanity-io/sanity/issues/13930)) ([2997089](https://github.com/sanity-io/sanity/commit/29970898c14967ad0728f66c0b8156f6559522a5))
* **core:** resolve circular import warnings reported by tsdown ([#13753](https://github.com/sanity-io/sanity/issues/13753)) ([696f04f](https://github.com/sanity-io/sanity/commit/696f04fc856bffdb04d5ff05474901c783b92c3e))
* **core:** retain claimed project banner across refresh ([#13879](https://github.com/sanity-io/sanity/issues/13879)) ([14cebf8](https://github.com/sanity-io/sanity/commit/14cebf8f8e28f021c9b6a420977f88941f5e6f76))
* **deps:** update dependency @sanity/client to ^7.26.2 ([#13872](https://github.com/sanity-io/sanity/issues/13872)) ([6a5d081](https://github.com/sanity-io/sanity/commit/6a5d08169bcaa74f39c25291b89f9af7673598a2))
* **deps:** update dependency @sanity/comlink to ^4.0.3 ([#13913](https://github.com/sanity-io/sanity/issues/13913)) ([4e98e00](https://github.com/sanity-io/sanity/commit/4e98e0027b6c50f5a0bdc598a6220edd9736866f))
* **deps:** update dependency @sanity/presentation-comlink to ^2.2.2 ([#13914](https://github.com/sanity-io/sanity/issues/13914)) ([c3946e1](https://github.com/sanity-io/sanity/commit/c3946e1949f2909bd2c27b8ef57f53e1d6ad23e1))
* **deps:** update dependency @sanity/preview-url-secret to ^4.1.3 ([#13965](https://github.com/sanity-io/sanity/issues/13965)) ([11e3abf](https://github.com/sanity-io/sanity/commit/11e3abf47a81198773397913d641564cc5b316e0))
* **deps:** update dependency motion to v13 ([#13975](https://github.com/sanity-io/sanity/issues/13975)) ([caecbc7](https://github.com/sanity-io/sanity/commit/caecbc7ba03b2f69cce7d1689dce2bcfaad8b07e))
* **deps:** update dev-non-major ([#13917](https://github.com/sanity-io/sanity/issues/13917)) ([3343c39](https://github.com/sanity-io/sanity/commit/3343c39d26bc20d491d049a3a61c3e5bac130538))
* **deps:** update dev-non-major ([#13935](https://github.com/sanity-io/sanity/issues/13935)) ([41996fd](https://github.com/sanity-io/sanity/commit/41996fd3a5d4dd290b94d69a8810c72d7a57a201))
* **deps:** update dev-non-major ([#13967](https://github.com/sanity-io/sanity/issues/13967)) ([7c09482](https://github.com/sanity-io/sanity/commit/7c09482036ab9a424b2f567985ced0c69d35813d))
* **deps:** update dev-non-major ([#13971](https://github.com/sanity-io/sanity/issues/13971)) ([bf13fba](https://github.com/sanity-io/sanity/commit/bf13fbaefdbc6e906a6331f21fe423dfcc0366ca))
* **deps:** update portabletext ([#13874](https://github.com/sanity-io/sanity/issues/13874)) ([b83b4c7](https://github.com/sanity-io/sanity/commit/b83b4c755d645bb15a90c57cf37eafeb3a1ffc34))
* **deps:** update portabletext ([#13951](https://github.com/sanity-io/sanity/issues/13951)) ([9526f72](https://github.com/sanity-io/sanity/commit/9526f72d0ac82ec80c240c80b790c22551324e45))
* redirect hidden workspace urls to the first visible workspace ([#13934](https://github.com/sanity-io/sanity/issues/13934)) ([47bcb97](https://github.com/sanity-io/sanity/commit/47bcb9721cd93018b0a7e2e70c6e19f684c87a90))
* **releases:** preview the draft for documents unpublished by a published release ([#13889](https://github.com/sanity-io/sanity/issues/13889)) ([e206129](https://github.com/sanity-io/sanity/commit/e2061294dd6476360e652799b552fa6da7439389))
* **structure:** make delete dialog copy count-aware ([#13010](https://github.com/sanity-io/sanity/issues/13010)) ([41aeaee](https://github.com/sanity-io/sanity/commit/41aeaee8603c1c5dabc7d07b26e456d6d99b2711))
## [6.9.1](https://github.com/sanity-io/sanity/compare/v6.9.0...v6.9.1) (2026-08-06)

### Bug Fixes

* **comments:** clear the blur guard on mouse press inside the editor ([52c2ead](https://github.com/sanity-io/sanity/commit/52c2ead16ebf4f67f7ba95d0d6b3d6cdf2387452))
* **comments:** drop the teardown mutation of a reset editor instance ([#13887](https://github.com/sanity-io/sanity/issues/13887)) ([b8fcd61](https://github.com/sanity-io/sanity/commit/b8fcd61ef6fc70de7b7fe95927278f4dab642b04))
* **core:** use project api host for media library video asset queries ([#13883](https://github.com/sanity-io/sanity/issues/13883)) ([1c9ab5e](https://github.com/sanity-io/sanity/commit/1c9ab5e2b136edf49b75ec31c216bfb48bc9221f))
* **deps:** update dependency @sanity/cli to ^7.18.0 ([#13890](https://github.com/sanity-io/sanity/issues/13890)) ([38e1996](https://github.com/sanity-io/sanity/commit/38e19965306ce5672ead4ff44a686d1a54759f32))
* **deps:** update dependency get-it to ^8.8.3 ([#13866](https://github.com/sanity-io/sanity/issues/13866)) ([6712f2d](https://github.com/sanity-io/sanity/commit/6712f2d6b195888c4623412e3fc59d25a6963d55))
* **form:** opt hotspot preview images out of the global img reset ([#13877](https://github.com/sanity-io/sanity/issues/13877)) ([8558aff](https://github.com/sanity-io/sanity/commit/8558affb577633617f6de506e9b05f7ad84ed367))
* **form:** resolve context-aware validation rules in inputs ([#13878](https://github.com/sanity-io/sanity/issues/13878)) ([9ad5a19](https://github.com/sanity-io/sanity/commit/9ad5a19b5fe519a7907140e2bcef4a9b52771a18))
## [6.9.0](https://github.com/sanity-io/sanity/compare/v6.8.0...v6.9.0) (2026-08-04)

### Features

* **core:** query documents in the selected variant alongside the perspective stack ([#13791](https://github.com/sanity-io/sanity/issues/13791)) ([8989fe7](https://github.com/sanity-io/sanity/commit/8989fe72ebe5c0b4173fa7f356235fa403639711))
* **core:** unclaimed project claim intake and nudge ([#13705](https://github.com/sanity-io/sanity/issues/13705)) ([41dd4bf](https://github.com/sanity-io/sanity/commit/41dd4bfaf1049146e38938e39f008f7fa5f1c95b))
* **workbench:** export AssetSource types from sanity/workbench ([#13827](https://github.com/sanity-io/sanity/issues/13827)) ([458ca4a](https://github.com/sanity-io/sanity/commit/458ca4a6cb0863db236a695d15b295974c2162a2))

### Bug Fixes

* **ci:** wait for published packages to be installable before post-publish steps ([#13823](https://github.com/sanity-io/sanity/issues/13823)) ([5307277](https://github.com/sanity-io/sanity/commit/53072772f79e41e488d2ea4f21d714362c65ffc3))
* **core:** allow creating draft variants from published variant sibling ([#13741](https://github.com/sanity-io/sanity/issues/13741)) ([cf5a7da](https://github.com/sanity-io/sanity/commit/cf5a7da78f0f4d42a7c21106749b439a007efdf3))
* **core:** avoid native useEffectEvent in forwardRef and memo ([#13821](https://github.com/sanity-io/sanity/issues/13821)) ([8f84cf4](https://github.com/sanity-io/sanity/commit/8f84cf4b0628e3b9bc8c4752f67ec793153aaaf6))
* **core:** stop permission loading-flag churn on every document change ([#13771](https://github.com/sanity-io/sanity/issues/13771)) ([96f5819](https://github.com/sanity-io/sanity/commit/96f5819eba54f1723adf6e29f9491ada56543643))
* **core:** update copying variants to different releases from context menu. ([#13800](https://github.com/sanity-io/sanity/issues/13800)) ([3086936](https://github.com/sanity-io/sanity/commit/3086936c9a450730e9ea2cd59ce86c007ccd4578))
* **deps:** update dependency @sanity/cli to ^7.16.0 ([#13858](https://github.com/sanity-io/sanity/issues/13858)) ([1c690fd](https://github.com/sanity-io/sanity/commit/1c690fd165eadff4b187d4247059bf450cb4fec9))
* **deps:** update dependency @sanity/client to ^7.26.0 ([#13848](https://github.com/sanity-io/sanity/issues/13848)) ([8458e48](https://github.com/sanity-io/sanity/commit/8458e48d62fb079d4340ce29325b44312f128b41))
* **deps:** update dependency get-it to ^8.8.1 ([#13841](https://github.com/sanity-io/sanity/issues/13841)) ([a4d8244](https://github.com/sanity-io/sanity/commit/a4d82442b3f74beb5004d557bf8b9f17ca14ccf9))
* **deps:** update dependency get-it to ^8.8.2 ([#13865](https://github.com/sanity-io/sanity/issues/13865)) ([7ea95c3](https://github.com/sanity-io/sanity/commit/7ea95c3ff2b75203e9d83ec2a80fa2af39a19cdd))
* **deps:** update dependency motion to ^12.43.0 ([#13849](https://github.com/sanity-io/sanity/issues/13849)) ([64f1aa1](https://github.com/sanity-io/sanity/commit/64f1aa177218ad125c33567630c2d30dcde0910f))
* **deps:** update dev-non-major ([#13834](https://github.com/sanity-io/sanity/issues/13834)) ([cfd0b3b](https://github.com/sanity-io/sanity/commit/cfd0b3ba26c60d82aee9a7907374c2322f28f330))
* **deps:** update playwright monorepo to v1.62.1 ([#13855](https://github.com/sanity-io/sanity/issues/13855)) ([40c0ab5](https://github.com/sanity-io/sanity/commit/40c0ab538d70e95153794d1b23298f24be5538f4))
* **deps:** update portabletext ([#13842](https://github.com/sanity-io/sanity/issues/13842)) ([9320439](https://github.com/sanity-io/sanity/commit/9320439714fefd700256787b4529798411eb19e6))
* **deps:** update react monorepo ([#13856](https://github.com/sanity-io/sanity/issues/13856)) ([cdd01d3](https://github.com/sanity-io/sanity/commit/cdd01d305e70a66a563d95d3f30ef01398be0ec0))
* **dev:** migrate profiling minify options from esbuild to vite ([#13859](https://github.com/sanity-io/sanity/issues/13859)) ([d25a51c](https://github.com/sanity-io/sanity/commit/d25a51cbebe8fd6f309938305c202218c9db27af))
* **structure:** incoming references shouldn't self refer ([#13851](https://github.com/sanity-io/sanity/issues/13851)) ([367be3f](https://github.com/sanity-io/sanity/commit/367be3f9a4fc0bb999278f77944209b3aa2bc48f))
* **structure:** keep inspector crashes inside the inspector panel ([#13845](https://github.com/sanity-io/sanity/issues/13845)) ([cba5181](https://github.com/sanity-io/sanity/commit/cba51818c90f87311031fdc9ae03bb071ca30f77))
* **types:** preserve supplied schema helper properties ([#13237](https://github.com/sanity-io/sanity/issues/13237)) ([38002e4](https://github.com/sanity-io/sanity/commit/38002e4432aff0f917eee7461897c23bba35886e))

### Performance Improvements

* **sanity:** batch connector geometry updates with rAF and bail on unchanged connectors ([#13763](https://github.com/sanity-io/sanity/issues/13763)) ([24a033e](https://github.com/sanity-io/sanity/commit/24a033eacb13ce373f844ec77cfc6e0209741118))
* **sanity:** defer non-controlled useObservable subscriptions ([#13799](https://github.com/sanity-io/sanity/issues/13799)) ([2958d75](https://github.com/sanity-io/sanity/commit/2958d75de93601e987f640b0ff02f3827db3d4ec))
## [6.8.0](https://github.com/sanity-io/sanity/compare/v6.7.0...v6.8.0) (2026-07-30)

### Features

* **core:** add telemetry events for scheduled drafts ([#13689](https://github.com/sanity-io/sanity/issues/13689)) ([6ae94fd](https://github.com/sanity-io/sanity/commit/6ae94fddcbb66056d42c4391169c907e79acfc3c))
* **sanity:** install ui-poc for Studio, migrate 2 Boxes ([#13776](https://github.com/sanity-io/sanity/issues/13776)) ([e157f63](https://github.com/sanity-io/sanity/commit/e157f63fb2cc7b38436cbdf1f029c539bd30559d))

### Bug Fixes

* **core:** copy to drafts using transaction, prepare for variants ([#13815](https://github.com/sanity-io/sanity/issues/13815)) ([f283b1e](https://github.com/sanity-io/sanity/commit/f283b1e58518888d9f6afbf095666784a4e1dfd9))
* **core:** enable clear button when perspective is the non default one ([#13819](https://github.com/sanity-io/sanity/issues/13819)) ([1938e37](https://github.com/sanity-io/sanity/commit/1938e375862ad99379958736e8c7b2b2139b8ee7))
* **deps:** bump react-rx to 4.2.5 ([#13797](https://github.com/sanity-io/sanity/issues/13797)) ([d820ba1](https://github.com/sanity-io/sanity/commit/d820ba12450f8872aec5aebc690cc1ac44010035))
* **deps:** update dependency @sanity/cli to ^7.14.0 ([#13777](https://github.com/sanity-io/sanity/issues/13777)) ([8cb42ad](https://github.com/sanity-io/sanity/commit/8cb42add66968eacd0c3bc4ccabcdcee0097cc4a))
* **deps:** update dependency @sanity/cli to ^7.15.1 ([#13813](https://github.com/sanity-io/sanity/issues/13813)) ([f57fff2](https://github.com/sanity-io/sanity/commit/f57fff2ad2680e0c523d33bb543ffdc4dc5b12cd))
* **deps:** update dev-non-major ([#13810](https://github.com/sanity-io/sanity/issues/13810)) ([bd9cee7](https://github.com/sanity-io/sanity/commit/bd9cee7083d7233954d93f72a54ad58afe264fe5))
* **releases:** throttle published archived history batches ([#13805](https://github.com/sanity-io/sanity/issues/13805)) ([afb3074](https://github.com/sanity-io/sanity/commit/afb3074b035efe4297aa1e9b7ac48cbc9fa82ea9))
* **sanity:** download asset in new browsing context ([851b049](https://github.com/sanity-io/sanity/commit/851b049a43df83931064dc078a2d80cf5a926b54))
* **sanity:** set referrerPolicy on grid thumbnail in image select dialog ([#13664](https://github.com/sanity-io/sanity/issues/13664)) ([#13665](https://github.com/sanity-io/sanity/issues/13665)) ([3051e64](https://github.com/sanity-io/sanity/commit/3051e642d7b722c80288cd4c6f672f3d7d85e02c))
* **sanity:** virtualised item dimensions in hidden `CommandList` ([#13792](https://github.com/sanity-io/sanity/issues/13792)) ([2052523](https://github.com/sanity-io/sanity/commit/20525238d6599f5d956535c5a80df2cf37d8a23c))
* **structure:** allow creating variant documents with no base doc ([#13789](https://github.com/sanity-io/sanity/issues/13789)) ([d1db5e9](https://github.com/sanity-io/sanity/commit/d1db5e9f026334d43ee6e7cd8b63886565534b33))
* **test-config:** pin locale to en-US for deterministic test runs ([#13779](https://github.com/sanity-io/sanity/issues/13779)) ([8dc3d96](https://github.com/sanity-io/sanity/commit/8dc3d96f8e853a91ff71a45601bbbabc46fcb056))
* **variants:** wire ifPublishedVariantRevisionId on variant publish ([#13765](https://github.com/sanity-io/sanity/issues/13765)) ([d370b25](https://github.com/sanity-io/sanity/commit/d370b254bec039b004246065d064b12237a87422))

### Performance Improvements

* **core:** defer global search results rendering ([#13554](https://github.com/sanity-io/sanity/issues/13554)) ([6e51b5c](https://github.com/sanity-io/sanity/commit/6e51b5c11fda71dfb23e0f8843fdb55f6656229c))
* **core:** memoize document presence observable in useDocumentPresence ([#13761](https://github.com/sanity-io/sanity/issues/13761)) ([9479332](https://github.com/sanity-io/sanity/commit/9479332b9e78b3e71473911c01ab111ee3903ca2))
* **presentation:** cache container rect during panel resize drags ([#13762](https://github.com/sanity-io/sanity/issues/13762)) ([640cbb9](https://github.com/sanity-io/sanity/commit/640cbb9758238ca64496bd7fd5dd751e6b096dd6))
## [6.7.0](https://github.com/sanity-io/sanity/compare/v6.6.0...v6.7.0) (2026-07-28)

### Features

* **variants:** add priority field to variant definition dialogs ([#13584](https://github.com/sanity-io/sanity/issues/13584)) ([5f7206e](https://github.com/sanity-io/sanity/commit/5f7206e6f49530d0d15a7281ce4f3dd679cec5d8))

### Bug Fixes

* **core:** disable schedule for publish actions while a variant is selected ([#13704](https://github.com/sanity-io/sanity/issues/13704)) ([865e527](https://github.com/sanity-io/sanity/commit/865e527533cc2a2e5d6fee807f4343696d7a8e1a))
* **core:** remove stale hardcoded client api version pins ([#13691](https://github.com/sanity-io/sanity/issues/13691)) ([f4f059a](https://github.com/sanity-io/sanity/commit/f4f059a77312f8d2142a72406cd4bfce0d333d0d))
* **core:** tasks now support variants and releases ([#13731](https://github.com/sanity-io/sanity/issues/13731)) ([6411830](https://github.com/sanity-io/sanity/commit/6411830d8f038b7e68c7e0f452fd69543bff61ca))
* **deps:** update dependency @portabletext/react to v7 ([#13701](https://github.com/sanity-io/sanity/issues/13701)) ([b1c5b3e](https://github.com/sanity-io/sanity/commit/b1c5b3e71221b8ca379680ee293098db3483f721))
* **deps:** update dependency @sanity/cli to ^7.13.0 ([#13709](https://github.com/sanity-io/sanity/issues/13709)) ([67f7a2d](https://github.com/sanity-io/sanity/commit/67f7a2d7fb235a2d527aa1fd20c5171bde009c53))
* **deps:** update dependency @sanity/client to ^7.25.0 ([#13719](https://github.com/sanity-io/sanity/issues/13719)) ([3ba0834](https://github.com/sanity-io/sanity/commit/3ba08349ca06c0a4a26ce997af821d284022937f))
* **deps:** update dependency @sanity/icons to ^5.2.1 ([#13684](https://github.com/sanity-io/sanity/issues/13684)) ([ad2634f](https://github.com/sanity-io/sanity/commit/ad2634fd01e69a5090896f68524984c06e48c74a))
* **deps:** update dependency @sanity/preview-url-secret to ^4.1.1 ([#13685](https://github.com/sanity-io/sanity/issues/13685)) ([30caae1](https://github.com/sanity-io/sanity/commit/30caae1d7dd46f3817dc736098d419573eac182e))
* **deps:** update dependency @sanity/preview-url-secret to ^4.1.2 ([#13716](https://github.com/sanity-io/sanity/issues/13716)) ([95a1884](https://github.com/sanity-io/sanity/commit/95a18846d049c10e7d5599274f8f25257c554550))
* **deps:** update dependency groq-js to v2 ([#13677](https://github.com/sanity-io/sanity/issues/13677)) ([7ac6d86](https://github.com/sanity-io/sanity/commit/7ac6d86c9b844603a919c88e66e9f904ef95a991))
* **deps:** update dev-non-major ([#13686](https://github.com/sanity-io/sanity/issues/13686)) ([cdc3753](https://github.com/sanity-io/sanity/commit/cdc3753bd7e998f0ddfb26c0256013d7a73d3d15))
* **deps:** update dev-non-major ([#13707](https://github.com/sanity-io/sanity/issues/13707)) ([54328dc](https://github.com/sanity-io/sanity/commit/54328dc6e1876e8e5b44677a84ccc40c505eb1f4))
* **deps:** update dev-non-major ([#13717](https://github.com/sanity-io/sanity/issues/13717)) ([b42ed85](https://github.com/sanity-io/sanity/commit/b42ed85d37e2a6b8cb93d4550a12c2971772a418))
* **deps:** update dev-non-major ([#13736](https://github.com/sanity-io/sanity/issues/13736)) ([c96f8fc](https://github.com/sanity-io/sanity/commit/c96f8fcc9d8af9244d18d9acb43e51a1a7aebc77))
* **deps:** update linters ([#13660](https://github.com/sanity-io/sanity/issues/13660)) ([669fc7d](https://github.com/sanity-io/sanity/commit/669fc7d62f5b8e52f35f41ae72eebcffc3e6a605))
* **deps:** update playwright monorepo to v1.62.0 ([#13757](https://github.com/sanity-io/sanity/issues/13757)) ([5171fc7](https://github.com/sanity-io/sanity/commit/5171fc7321f0104b231d327c95a7f8953d5b8688))
* **deps:** update portabletext ([#13687](https://github.com/sanity-io/sanity/issues/13687)) ([efd9014](https://github.com/sanity-io/sanity/commit/efd90149b2db40a20fcfe1ad81c95e70a2dcebdb))
* **deps:** update portabletext ([#13708](https://github.com/sanity-io/sanity/issues/13708)) ([0d58f8d](https://github.com/sanity-io/sanity/commit/0d58f8d4037c175a0d9fd4e1cb28a36c9e31a403))
* **deps:** update react monorepo to ^19.2.8 ([#13718](https://github.com/sanity-io/sanity/issues/13718)) ([eb158d8](https://github.com/sanity-io/sanity/commit/eb158d8982e7f91033837762f02bd4212d8f6775))
* **deps:** update typescript-tooling ([#13720](https://github.com/sanity-io/sanity/issues/13720)) ([6fc4977](https://github.com/sanity-io/sanity/commit/6fc4977657f1105be7c80ede0ca91d5251cd1ad2))
* **form:** keep menus open over PTE annotation popover ([#13671](https://github.com/sanity-io/sanity/issues/13671)) ([3bf01e6](https://github.com/sanity-io/sanity/commit/3bf01e6128726acc904205126d8ec1723af15ce3))
* **release-notes:** stop extraction at horizontal rule to exclude tool-appended content ([#13672](https://github.com/sanity-io/sanity/issues/13672)) ([24ffb11](https://github.com/sanity-io/sanity/commit/24ffb118f2884a621549aa08443bff33c8d82d5c))
* **releases:** keep copy-to sub-menu on the side at narrow widths ([#13673](https://github.com/sanity-io/sanity/issues/13673)) ([5487131](https://github.com/sanity-io/sanity/commit/5487131ffd97a9c1d9e6caa9de502931f6430be0))
* **structure:** resolve base document for variant creation ([#13711](https://github.com/sanity-io/sanity/issues/13711)) ([dce5f27](https://github.com/sanity-io/sanity/commit/dce5f27d41326d9c1639b787ee6a9e16ca9f0736))
* **test-studio:** keep readable component names in profiling builds ([#13674](https://github.com/sanity-io/sanity/issues/13674)) ([dc25743](https://github.com/sanity-io/sanity/commit/dc25743bf2688854f1feea47f74b52bb8dae4795))
* **validation:** respect Rule.uri scheme in array validation ([#13670](https://github.com/sanity-io/sanity/issues/13670)) ([5500e82](https://github.com/sanity-io/sanity/commit/5500e828f5c0aa8caa579005cb7ce62eab3f4ab0))
## [6.6.0](https://github.com/sanity-io/sanity/compare/v6.5.0...v6.6.0) (2026-07-22)

### Features

* **core:** accept native table container definitions in the table plugin config ([fdb9635](https://github.com/sanity-io/sanity/commit/fdb96359d1cc7bcbfc22efb7ab23c9980503731b))
* **core:** add built-in table editing for Portable Text inputs ([395437a](https://github.com/sanity-io/sanity/commit/395437a05856cded4b0bb6ce1d5b04f42695a3e2))
* **presentation:** share variant to presentation using comlink ([#13616](https://github.com/sanity-io/sanity/issues/13616)) ([88167dd](https://github.com/sanity-io/sanity/commit/88167ddf7753c56f482a2a8f58b19044c9d38885))
* **releases:** add option to update existing drafts when publishing a release ([#13400](https://github.com/sanity-io/sanity/issues/13400)) ([c7dd73c](https://github.com/sanity-io/sanity/commit/c7dd73c2675e67f28e2c29ef7e7dad4e98684cff))
* **variants:** add confirmation dialog for delete variant action ([#13546](https://github.com/sanity-io/sanity/issues/13546)) ([36916e6](https://github.com/sanity-io/sanity/commit/36916e6d568eb2a3d48390f04ce08589a3a61ad3))
* **variants:** enable editing variant documents through the document form ([#13505](https://github.com/sanity-io/sanity/issues/13505)) ([46d84dc](https://github.com/sanity-io/sanity/commit/46d84dc1977e7e0740782044a053342241723735))
* **variants:** support document actions, diffs, comments and history for variant documents ([#13156](https://github.com/sanity-io/sanity/issues/13156)) ([9c1d7a2](https://github.com/sanity-io/sanity/commit/9c1d7a2c857ddda83fde3799024d0bbc23ddd3bf))
* workbench entry ([#12511](https://github.com/sanity-io/sanity/issues/12511)) ([eef97ef](https://github.com/sanity-io/sanity/commit/eef97ef58a18d32e77cb6dd113a733f4be8a7ed7))

### Bug Fixes

* **bench:** mock the document-at-revision history endpoint ([#13517](https://github.com/sanity-io/sanity/issues/13517)) ([e9d5898](https://github.com/sanity-io/sanity/commit/e9d5898c59564e05e9debddee5b03fce4da6a5a2))
* **comments:** isolate mention permission failures ([#13556](https://github.com/sanity-io/sanity/issues/13556)) ([0c99352](https://github.com/sanity-io/sanity/commit/0c99352987029eccc3eae7860327a8bc147d7775))
* **core:** disable toolbar actions the caret position can't honor ([fb540f3](https://github.com/sanity-io/sanity/commit/fb540f3919ebe849bfd38fa28b68b97eb4ed1fac))
* **core:** report the `.text` focus-path suffix for spans at any depth ([30952d1](https://github.com/sanity-io/sanity/commit/30952d18d13ad0743d15dbe22c63fb54e26e5871))
* **core:** update variant to variant definition and related copy ([#13547](https://github.com/sanity-io/sanity/issues/13547)) ([2e77b9f](https://github.com/sanity-io/sanity/commit/2e77b9ffd3afd0a437a13a97a84009e7dbcdb535))
* **deps:** bump @sanity/workbench to 0.1.0-alpha.26 ([#13585](https://github.com/sanity-io/sanity/issues/13585)) ([11ff1f9](https://github.com/sanity-io/sanity/commit/11ff1f9c28899064f6947dbb84c730931944cde8))
* **deps:** update @sanity/cli to 7.12.1 and @sanity/workbench to 0.1.0-alpha.29 ([#13668](https://github.com/sanity-io/sanity/issues/13668)) ([17d6066](https://github.com/sanity-io/sanity/commit/17d60668b69a8d9581fef5da5f41f76b34610643))
* **deps:** update @sanity/workbench to 0.1.0-alpha.26 ([#13593](https://github.com/sanity-io/sanity/issues/13593)) ([ad2de06](https://github.com/sanity-io/sanity/commit/ad2de0626445c20bec903e2738d62b9bca504e23))
* **deps:** update @sanity/workbench to 0.1.0-alpha.28 ([#13606](https://github.com/sanity-io/sanity/issues/13606)) ([67464c3](https://github.com/sanity-io/sanity/commit/67464c38cc517cb7f156e12bc33dd1e8bc0c6fb2))
* **deps:** update codemirror ([#13363](https://github.com/sanity-io/sanity/issues/13363)) ([5db6df4](https://github.com/sanity-io/sanity/commit/5db6df43857db362a127ceb6133d24fbb8f05954))
* **deps:** update dependency @sanity/cli to ^7.10.0 ([#13570](https://github.com/sanity-io/sanity/issues/13570)) ([17d211e](https://github.com/sanity-io/sanity/commit/17d211ef5255321b6591313bc99c8c3c7da2a753))
* **deps:** update dependency @sanity/cli to ^7.11.0 ([#13610](https://github.com/sanity-io/sanity/issues/13610)) ([1064414](https://github.com/sanity-io/sanity/commit/1064414dc8c6fa9be19a98d69442e27e11fe31e7))
* **deps:** update dependency @sanity/cli to ^7.12.0 ([#13663](https://github.com/sanity-io/sanity/issues/13663)) ([c5c4986](https://github.com/sanity-io/sanity/commit/c5c49860d6a778693902418dbac60d46a45b9273))
* **deps:** update dependency @sanity/cli to ^7.9.0 ([#13541](https://github.com/sanity-io/sanity/issues/13541)) ([d51c6d7](https://github.com/sanity-io/sanity/commit/d51c6d7d78e4a20ae74938dae5c1f87c72917dbb))
* **deps:** update dependency @sanity/client to ^7.23.1 ([#13526](https://github.com/sanity-io/sanity/issues/13526)) ([69bc31d](https://github.com/sanity-io/sanity/commit/69bc31da29fe5570ab2a759bbf5a23bad6defc41))
* **deps:** update dependency @sanity/client to ^7.24.0 ([#13581](https://github.com/sanity-io/sanity/issues/13581)) ([2a86130](https://github.com/sanity-io/sanity/commit/2a86130857338e1cafc147800bfc12d6e52e7ec9))
* **deps:** update dependency @sanity/icons to ^5.1.0 ([#13529](https://github.com/sanity-io/sanity/issues/13529)) ([3f9749b](https://github.com/sanity-io/sanity/commit/3f9749b346b36debeea84c07fda510e6c47d92f0))
* **deps:** update dependency @sanity/icons to ^5.2.0 ([#13652](https://github.com/sanity-io/sanity/issues/13652)) ([0f0d33e](https://github.com/sanity-io/sanity/commit/0f0d33ea6ca7e1d157def3d7457f4b3fd08eb84c))
* **deps:** update dependency @sanity/presentation-comlink to ^2.2.0 ([#13605](https://github.com/sanity-io/sanity/issues/13605)) ([2eda4a4](https://github.com/sanity-io/sanity/commit/2eda4a4143e5c1b2057331b240e08cb639244efb))
* **deps:** update dependency @sanity/preview-url-secret to ^4.1.0 ([#13613](https://github.com/sanity-io/sanity/issues/13613)) ([41a35ef](https://github.com/sanity-io/sanity/commit/41a35efdb7306786412456834137f8a1a297da73))
* **deps:** update dependency motion to ^12.42.2 ([#13620](https://github.com/sanity-io/sanity/issues/13620)) ([c469bee](https://github.com/sanity-io/sanity/commit/c469bee7cb402cfcaee3154fd8fd6f7cbe28dba5))
* **deps:** update dependency xstate to ^5.32.5 ([#13621](https://github.com/sanity-io/sanity/issues/13621)) ([a879d11](https://github.com/sanity-io/sanity/commit/a879d112708e94414845b7f7d629cd7020de1dd2))
* **deps:** update dev-non-major ([#13421](https://github.com/sanity-io/sanity/issues/13421)) ([d9bbd70](https://github.com/sanity-io/sanity/commit/d9bbd709c4fde7fe2d4fcac95bdd45a54c54bacc))
* **deps:** update dev-non-major ([#13604](https://github.com/sanity-io/sanity/issues/13604)) ([62c47b8](https://github.com/sanity-io/sanity/commit/62c47b8971676a4f4851bfa88a5e00fba80956b5))
* **deps:** update dev-non-major ([#13649](https://github.com/sanity-io/sanity/issues/13649)) ([4b794b1](https://github.com/sanity-io/sanity/commit/4b794b15d9b1f9c15c9168f7f8a5472acb605193))
* **deps:** update portabletext ([#13527](https://github.com/sanity-io/sanity/issues/13527)) ([e2ba18d](https://github.com/sanity-io/sanity/commit/e2ba18d07243848fe201159c1e41487e654fabda))
* **deps:** update portabletext ([#13579](https://github.com/sanity-io/sanity/issues/13579)) ([4c2662a](https://github.com/sanity-io/sanity/commit/4c2662ac61366935d6c8079efbbb49c3d3cc0921))
* **deps:** update portabletext ([#13630](https://github.com/sanity-io/sanity/issues/13630)) ([625064a](https://github.com/sanity-io/sanity/commit/625064a8a18508f258f1ee82026ef029a6cd86a1))
* **deps:** update portabletext ([#13658](https://github.com/sanity-io/sanity/issues/13658)) ([4403096](https://github.com/sanity-io/sanity/commit/4403096b3706fd5311464cddfff38ef67e194b57))
* **deps:** update vitest monorepo to ^4.1.10 ([#13528](https://github.com/sanity-io/sanity/issues/13528)) ([ec4b071](https://github.com/sanity-io/sanity/commit/ec4b07126e2ea188e4aba8414910ffbb6013e43d))
* fix auth flash ([#13497](https://github.com/sanity-io/sanity/issues/13497)) ([191814e](https://github.com/sanity-io/sanity/commit/191814e3709fed7b6988f38d9496dc3bd3228524))
* **form:** allow array insert menu to overflow edit dialogs ([#13503](https://github.com/sanity-io/sanity/issues/13503)) ([5f0a097](https://github.com/sanity-io/sanity/commit/5f0a097d20c8179b8803085e112b7f479bc59517))
* **form:** prevent pte caret from jumping to block start while typing on new documents ([#13574](https://github.com/sanity-io/sanity/issues/13574)) ([a54b0ba](https://github.com/sanity-io/sanity/commit/a54b0bafbbe5abee945e81ca0e13dea31455c169))
* **form:** strip stega metadata when pasting into plain text fields ([#13499](https://github.com/sanity-io/sanity/issues/13499)) ([b82ed3d](https://github.com/sanity-io/sanity/commit/b82ed3d1e535f75f2602217479f46d2ed28fa457))
* **portable-text:** prevent duplicate nested annotation dialogs ([#13551](https://github.com/sanity-io/sanity/issues/13551)) ([11e248d](https://github.com/sanity-io/sanity/commit/11e248dcb5654f60c790b7f088b26b87e710f1c5))
* **release-notes:** unwrap invalid callout blocks written to apiChange docs ([#13667](https://github.com/sanity-io/sanity/issues/13667)) ([cd5f068](https://github.com/sanity-io/sanity/commit/cd5f06857c3635a7dc96e4610981fd063e739832))
* **releases:** use replace when syncing router state to URL ([#13669](https://github.com/sanity-io/sanity/issues/13669)) ([e68c1a6](https://github.com/sanity-io/sanity/commit/e68c1a68851086fed99063e28b9531a7fbd065f2))
* **sanity:** document group inventory font weights ([48872b7](https://github.com/sanity-io/sanity/commit/48872b7488a33dfa5570c8b000d13f4db446cebe))
* **sanity:** expand collapsed ancestors when opening a document with an initial focus path ([#13575](https://github.com/sanity-io/sanity/issues/13575)) ([a0265b1](https://github.com/sanity-io/sanity/commit/a0265b1e132518daca4ab296477d30c1e8d9c384))
* **sanity:** pad tag pill on both sides when remove button is hidden ([#13429](https://github.com/sanity-io/sanity/issues/13429)) ([#13513](https://github.com/sanity-io/sanity/issues/13513)) ([baf40c0](https://github.com/sanity-io/sanity/commit/baf40c073a044cd99f71a3d3b306f29a267b1e38))
* **sanity:** recognise variants in `isPublishedVersion` and `isDraftVersion` ([e902916](https://github.com/sanity-io/sanity/commit/e9029161b741414e75efdab7a0596fd175e27dbb))
* **sanity:** use displayed document id to drive active variant ([70af7f2](https://github.com/sanity-io/sanity/commit/70af7f2ee5d2b6a8d48456ee387a9d1c2c402cff))
* **structure:** clear preference on restore-default and honor menuItems([]) ([#13533](https://github.com/sanity-io/sanity/issues/13533)) ([ee015e1](https://github.com/sanity-io/sanity/commit/ee015e1162dfe6aa3d592e6e56bfb3bc66caad58))
* **structure:** hide share action when the targeted document does not exist ([#13539](https://github.com/sanity-io/sanity/issues/13539)) ([2b973c4](https://github.com/sanity-io/sanity/commit/2b973c42d41a6e735460e74ad75fc228bb7597f7))
* **structure:** render menuItemGroup title in pane action menus ([#13238](https://github.com/sanity-io/sanity/issues/13238)) ([#13521](https://github.com/sanity-io/sanity/issues/13521)) ([ad4ffd7](https://github.com/sanity-io/sanity/commit/ad4ffd7e5fe03e3d04c1f5f99e83aa35c75c5aa9))
* **test-dts-exports:** ignore workbench duplicate identifier dts errors ([#13572](https://github.com/sanity-io/sanity/issues/13572)) ([2694948](https://github.com/sanity-io/sanity/commit/2694948faf12431b915bece95f299f397e4af1a9))

### Performance Improvements

* **core:** deduplicate document version and permission subscriptions ([#13390](https://github.com/sanity-io/sanity/issues/13390)) ([7eba912](https://github.com/sanity-io/sanity/commit/7eba9124752f02b991ffb480975de61614c8eaa3))
## [6.5.0](https://github.com/sanity-io/sanity/compare/v6.4.0...v6.5.0) (2026-07-14)

### Features

* **comments:** anchor text comments on the block's data path ([dc5f601](https://github.com/sanity-io/sanity/commit/dc5f60109b7785a7005f820c9f365c5a1695dbba))
* **perspective:** support setting variant and perspective atomically ([#13461](https://github.com/sanity-io/sanity/issues/13461)) ([a2242c9](https://github.com/sanity-io/sanity/commit/a2242c937cfabb4d7db5822276c830ce7be8250f))
* **schema:** add descriptor upload client ([#13284](https://github.com/sanity-io/sanity/issues/13284)) ([4b4bf8a](https://github.com/sanity-io/sanity/commit/4b4bf8ae448d17c054ba5fc4a4136920d9b20a3b))
* **telemetry:** track workspace feature flags in workspace features observed ([#13386](https://github.com/sanity-io/sanity/issues/13386)) ([bb9fccb](https://github.com/sanity-io/sanity/commit/bb9fccbdf28c521d88c2c24e9246ddf806219ead))
* **variants:** add pin button to variants tool ([#13468](https://github.com/sanity-io/sanity/issues/13468)) ([20dc63d](https://github.com/sanity-io/sanity/commit/20dc63dfc939cab2fb9d45ed3370c9489e3b3729))
* **variants:** allow creating variant documents in releases ([#13488](https://github.com/sanity-io/sanity/issues/13488)) ([bef5e19](https://github.com/sanity-io/sanity/commit/bef5e191fa600446716a649e35f1d0059ae846ec))
* **variants:** prevent variant deletion when it has documents ([#13467](https://github.com/sanity-io/sanity/issues/13467)) ([241ba91](https://github.com/sanity-io/sanity/commit/241ba91602df19da8da8fd50305d72a16887d8f2))
* **variants:** show live document counts in variants overview ([#13460](https://github.com/sanity-io/sanity/issues/13460)) ([4650c5b](https://github.com/sanity-io/sanity/commit/4650c5b2935a09ada6094dd408a4d1a75e7c0582))

### Bug Fixes

* **comments:** match `CommentsField` threads by path prefix ([51859f8](https://github.com/sanity-io/sanity/commit/51859f8f54377e238ac5f4f57721eaf43f2f222f))
* **core:** clear scheduled draft perspective after deleting scheduled draft ([#13509](https://github.com/sanity-io/sanity/issues/13509)) ([1d3ea79](https://github.com/sanity-io/sanity/commit/1d3ea7997e3c2f4bf9d3359ceb9b7b93eb1d4f1e))
* **core:** defer onDeleteComplete until after dialog cleanup ([#13512](https://github.com/sanity-io/sanity/issues/13512)) ([7837303](https://github.com/sanity-io/sanity/commit/7837303aec73f9f465a73c5ee54d453f6b1e2973))
* **core:** delegate useProject request errors to the studio error channel ([#13459](https://github.com/sanity-io/sanity/issues/13459)) ([6e197c4](https://github.com/sanity-io/sanity/commit/6e197c4bcdc013349d3332a119aa558fec279939))
* **core:** variants details not rendering the documents ([#13455](https://github.com/sanity-io/sanity/issues/13455)) ([4ab4b17](https://github.com/sanity-io/sanity/commit/4ab4b17e264c601a367ccc5d449a84a820f325a6))
* **deps:** update dependency @sanity/cli to ^7.7.1 ([#13453](https://github.com/sanity-io/sanity/issues/13453)) ([bcebe7c](https://github.com/sanity-io/sanity/commit/bcebe7cdc7545df2045f11db96b4b7d9ddf790d2))
* **deps:** update dependency @sanity/cli to ^7.8.0 ([#13501](https://github.com/sanity-io/sanity/issues/13501)) ([d5384dc](https://github.com/sanity-io/sanity/commit/d5384dc81f800b10e629d557d68b70b55b274929))
* **deps:** update dependency @sanity/preview-url-secret to ^4.0.8 ([#13420](https://github.com/sanity-io/sanity/issues/13420)) ([e81a160](https://github.com/sanity-io/sanity/commit/e81a16070ab3867f71113bc7130d71ffed0ef174))
* **form:** keep empty reference array items when clicking custom item UI ([#13508](https://github.com/sanity-io/sanity/issues/13508)) ([73aeb3b](https://github.com/sanity-io/sanity/commit/73aeb3b5128fd06fc49c47d55a50610a2f9a8c00))
* keep editState + document versions warm across subscription churn ([#13490](https://github.com/sanity-io/sanity/issues/13490)) ([f7a0425](https://github.com/sanity-io/sanity/commit/f7a0425a98ca83c87df0672e5d17f783f87891f3))
* only offer reload-to-update for versions auto-update will serve ([#13451](https://github.com/sanity-io/sanity/issues/13451)) ([11edcfa](https://github.com/sanity-io/sanity/commit/11edcfa620b4cc5af5714c0c1287e127c6b7bf36))
* only show document sync state toast on actual commit failures ([#13487](https://github.com/sanity-io/sanity/issues/13487)) ([0c7bf65](https://github.com/sanity-io/sanity/commit/0c7bf655d3f70629e0acaab6fd6106ae7fbe3406))
* **release-notes:** produce schema-valid suggested content ([#13515](https://github.com/sanity-io/sanity/issues/13515)) ([1acd626](https://github.com/sanity-io/sanity/commit/1acd626b300d70e053f93520c8af6cebb4da88f1))
* **sanity:** base reload prompt on served package version, drop range heuristic ([#13462](https://github.com/sanity-io/sanity/issues/13462)) ([210efaf](https://github.com/sanity-io/sanity/commit/210efaf501f9d33c9ea6648acac649fc3d3b0f6b))
* **structure:** allow all document actions when a Canvas-linked document is editable ([#13506](https://github.com/sanity-io/sanity/issues/13506)) ([02c71ff](https://github.com/sanity-io/sanity/commit/02c71ffa4bd49a6543e84910505f644998549d54))
* **structure:** delegate intent resolution request failures to studio error handler ([#13464](https://github.com/sanity-io/sanity/issues/13464)) ([e19ca5c](https://github.com/sanity-io/sanity/commit/e19ca5cef119f093033b5e4e47965f9b205ac6ce))
* treat session not found as an invalid session ([#13458](https://github.com/sanity-io/sanity/issues/13458)) ([0a2698e](https://github.com/sanity-io/sanity/commit/0a2698ef61c032dfa49d212a85e4240c27548082))
* **variants:** pass variant id to useSetVariant from pin button ([#13478](https://github.com/sanity-io/sanity/issues/13478)) ([5fc9d92](https://github.com/sanity-io/sanity/commit/5fc9d92ccb2e185aed89d59402c8bdee7d2a810c))
* **vision:** make saved queries side panel scrollable ([#13449](https://github.com/sanity-io/sanity/issues/13449)) ([4e796ad](https://github.com/sanity-io/sanity/commit/4e796ade9d57126b7f968bdbae429797fa649cd1))
## [6.4.0](https://github.com/sanity-io/sanity/compare/v6.3.0...v6.4.0) (2026-07-07)

### Features

* improve request error handling ([#13367](https://github.com/sanity-io/sanity/issues/13367)) ([b2817c1](https://github.com/sanity-io/sanity/commit/b2817c1a49b5dbbfc65510db75f3f21c3b596bff))
* **types:** add user attribute types to CurrentUser ([#13395](https://github.com/sanity-io/sanity/issues/13395)) ([b7b7fc1](https://github.com/sanity-io/sanity/commit/b7b7fc1fcbeee63fc211abff0cbaa67e0ce5d68c))

### Bug Fixes

* **core:** allow pasting references to documents that only exist in a release ([#13399](https://github.com/sanity-io/sanity/issues/13399)) ([8072fbc](https://github.com/sanity-io/sanity/commit/8072fbc714fcc924928d76f71fcb54c86ff33853))
* **core:** draw change connector when hovering image and file diffs ([#13428](https://github.com/sanity-io/sanity/issues/13428)) ([028ff93](https://github.com/sanity-io/sanity/commit/028ff9373c285197ca00e591358c0fd6baa1676d))
* **core:** force logout only on 401s tagged as session expiry ([#13394](https://github.com/sanity-io/sanity/issues/13394)) ([ef537bc](https://github.com/sanity-io/sanity/commit/ef537bcb4efbc085173a41acd7b409c3b77294ef))
* **core:** only cancel commits for known-terminal client errors ([#13396](https://github.com/sanity-io/sanity/issues/13396)) ([e38afdc](https://github.com/sanity-io/sanity/commit/e38afdcb3198b6cc6b7184068be7143a537f4f39))
* **core:** updates array i18n efps test to use langauge ([#13436](https://github.com/sanity-io/sanity/issues/13436)) ([b716a60](https://github.com/sanity-io/sanity/commit/b716a60913da69c1c185cf0579c7c961179f48a0))
* **deps:** update dependency @sanity/cli to ^7.5.0 ([#13389](https://github.com/sanity-io/sanity/issues/13389)) ([24bce9d](https://github.com/sanity-io/sanity/commit/24bce9d59be1abd575b2202a0af5b8520ebe35bc))
* **deps:** update dependency @sanity/icons to ^3.7.6 ([#13384](https://github.com/sanity-io/sanity/issues/13384)) ([260a282](https://github.com/sanity-io/sanity/commit/260a282c2dc38d88e8d03e1f89b677aca765f173))
* **deps:** update dependency @sanity/icons to v5 ([#13409](https://github.com/sanity-io/sanity/issues/13409)) ([f788296](https://github.com/sanity-io/sanity/commit/f78829648671e05a48c0329ff47abe7dbc457d64))
* **deps:** update dependency react-rx to ^4.2.3 ([#13405](https://github.com/sanity-io/sanity/issues/13405)) ([10d1a5a](https://github.com/sanity-io/sanity/commit/10d1a5a49647421567b49c7a7bcf2c7813674bfc))
* **deps:** update dev-non-major ([#13406](https://github.com/sanity-io/sanity/issues/13406)) ([baba6d1](https://github.com/sanity-io/sanity/commit/baba6d1a16cf0d917c8898085c5124f37638cd20))
* **deps:** update linters ([#13422](https://github.com/sanity-io/sanity/issues/13422)) ([e512bbb](https://github.com/sanity-io/sanity/commit/e512bbbb07fc7eff1ec9e255eb2b2891bd9ab344))
* **deps:** update portabletext ([#13441](https://github.com/sanity-io/sanity/issues/13441)) ([064bb11](https://github.com/sanity-io/sanity/commit/064bb1115686aaefd77bab4bca33bb0b21077756))
* **portable-text:** collect form members at any depth ([e8af647](https://github.com/sanity-io/sanity/commit/e8af6477fcf5f72d34d906dddd1deb8206863e37))
* **portable-text:** key the element-ref registry by full path ([7ebc0ec](https://github.com/sanity-io/sanity/commit/7ebc0eca0eacbf79e66cab7ffbee49500a865167))
* **portable-text:** resolve render-callback schema types by path ([4b785dc](https://github.com/sanity-io/sanity/commit/4b785dc8e7e27ecee03711c69989a600c87b6792))
* **portable-text:** track focus into nested-container blocks ([4c6e970](https://github.com/sanity-io/sanity/commit/4c6e970a29e66b48daae0a4817dcb1bc16dd9d9b))
* **releases:** make virtualized table rows visible in Safari ([#13414](https://github.com/sanity-io/sanity/issues/13414)) ([e83ba05](https://github.com/sanity-io/sanity/commit/e83ba05367f834306ea0b70ca6ad58cf66770e79))
* **sanity:** clear change connectors when review changes panel closes ([#13402](https://github.com/sanity-io/sanity/issues/13402)) ([b1c42e4](https://github.com/sanity-io/sanity/commit/b1c42e45cf45693d1d2ffc87e11995953dd0d829))
* **sanity:** clip document group inventory border ([e3e1245](https://github.com/sanity-io/sanity/commit/e3e1245294136cef75ae5b635698223449c5363a))
* **sanity:** delegate document pair snapshot fetch failures to the re… ([#13432](https://github.com/sanity-io/sanity/issues/13432)) ([03cf5d0](https://github.com/sanity-io/sanity/commit/03cf5d0127838b9d5ca0a0a287e9ef586912179f))
* **sanity:** delegate grants request errors to request error handler ([#13427](https://github.com/sanity-io/sanity/issues/13427)) ([f1a0341](https://github.com/sanity-io/sanity/commit/f1a0341952300b91d6daed1049c7d057cc82555f))

### Performance Improvements

* **sanity:** debarrel @sanity/icons imports ([#13393](https://github.com/sanity-io/sanity/issues/13393)) ([2e250dc](https://github.com/sanity-io/sanity/commit/2e250dc720aa3d49312c79a03bb5697ef4e08fe8))
## [6.3.0](https://github.com/sanity-io/sanity/compare/v6.2.0...v6.3.0) (2026-06-30)

### Features

* **core:** add document delete references telemetry ([#13235](https://github.com/sanity-io/sanity/issues/13235)) ([b68b358](https://github.com/sanity-io/sanity/commit/b68b3585e2826167c0203372521286c3fc7a49bb))
* **core:** re-add bundle.css export via conditional exports ([#13322](https://github.com/sanity-io/sanity/issues/13322)) ([d0ce99f](https://github.com/sanity-io/sanity/commit/d0ce99f46b715c0cd6173046a1e3a3f730657128))
* **portable-text:** render Studio PT through the `defineX` catch-all pipeline ([e7c1bf4](https://github.com/sanity-io/sanity/commit/e7c1bf4dfa5f5f9e7f92bba977fb56de01690cfe))

### Bug Fixes

* **build:** strip leftover vite hash marker from published css ([#13360](https://github.com/sanity-io/sanity/issues/13360)) ([df7ab24](https://github.com/sanity-io/sanity/commit/df7ab2486dfb864629e4645139054ad0a65b5dd3))
* **core:** remove sideEffects so injected bundle.css is not tree-shaken ([#13332](https://github.com/sanity-io/sanity/issues/13332)) ([7598190](https://github.com/sanity-io/sanity/commit/7598190c4c845ac91098ac328aaaa6772bccb3c1))
* **core:** skip studio manifest upload without deployStudio grant ([#13294](https://github.com/sanity-io/sanity/issues/13294)) ([9a63625](https://github.com/sanity-io/sanity/commit/9a636257fb5acce380060a789190c3c14c73d6e7))
* **deps:** update dependency @sanity/cli to ^7.4.1 ([#13353](https://github.com/sanity-io/sanity/issues/13353)) ([f6a51e6](https://github.com/sanity-io/sanity/commit/f6a51e6bcd06953e74eea8f7d3e00f8324e9ba36))
* **deps:** update dependency @sanity/cli to ^7.4.2 ([#13374](https://github.com/sanity-io/sanity/issues/13374)) ([83b59b6](https://github.com/sanity-io/sanity/commit/83b59b611a43c4e8549d775f85b9c923eeeccd24))
* **deps:** update dependency groq-js to ^1.30.3 ([#13354](https://github.com/sanity-io/sanity/issues/13354)) ([49db0b0](https://github.com/sanity-io/sanity/commit/49db0b0d4c3e499040d8eb0154ec7cb6ab350ae5))
* **deps:** update dependency motion to ^12.42.0 ([#13356](https://github.com/sanity-io/sanity/issues/13356)) ([98e30ca](https://github.com/sanity-io/sanity/commit/98e30ca9926c30dbc898ee3b255768bdcbe24dfb))
* **deps:** update dependency xstate to ^5.32.2 ([#13355](https://github.com/sanity-io/sanity/issues/13355)) ([528e635](https://github.com/sanity-io/sanity/commit/528e635c316dbee89166bc3e4732d0d7fd1144a1))
* **deps:** update dev-non-major ([#13305](https://github.com/sanity-io/sanity/issues/13305)) ([ffe7c30](https://github.com/sanity-io/sanity/commit/ffe7c309ae1c92bb56090f170fce1f03719afe03))
* **deps:** update playwright monorepo to v1.61.1 ([#13364](https://github.com/sanity-io/sanity/issues/13364)) ([f55971f](https://github.com/sanity-io/sanity/commit/f55971fd8ab244d4de78079a748355ee176b364a))
* **deps:** update portabletext ([#13306](https://github.com/sanity-io/sanity/issues/13306)) ([15f519a](https://github.com/sanity-io/sanity/commit/15f519a6cf334ef1a7fde177b12a64db1b04d821))
* **deps:** update portabletext ([#13357](https://github.com/sanity-io/sanity/issues/13357)) ([2963186](https://github.com/sanity-io/sanity/commit/296318617b329c6a0b34c4a7c7f8b022f48ac81c))
* enable react compiler on `<Resizer>` component ([#13310](https://github.com/sanity-io/sanity/issues/13310)) ([c3fc74b](https://github.com/sanity-io/sanity/commit/c3fc74b3c388847aed985efaa3995d612f180545))
* **form:** clear validation markers when viewing a historical revision ([#13245](https://github.com/sanity-io/sanity/issues/13245)) ([d882e8c](https://github.com/sanity-io/sanity/commit/d882e8cfdd31cb796d8b1be1cb1b962b443e3e7f))
* **form:** detect multi-block PT selection by enclosing block, not `path[0]` ([115d396](https://github.com/sanity-io/sanity/commit/115d396c8dcd88c744378f9a5215eb3dc725aa83))
* prevent pnpm warnings polluting list packages output ([94cad37](https://github.com/sanity-io/sanity/commit/94cad375666feca1b480d8a4254ede2c7e8256cd))
* **release-notes:** handle breaking-change commit headers ([#13055](https://github.com/sanity-io/sanity/issues/13055)) ([bcefeff](https://github.com/sanity-io/sanity/commit/bcefefffbe53ebe0fdeadc2a266e9ff6df3ca9be))
* **releases:** allow scrolling in description field when content exceeds max height ([#13277](https://github.com/sanity-io/sanity/issues/13277)) ([6e3e816](https://github.com/sanity-io/sanity/commit/6e3e8165fccb32fa931e23708bb7887a1068f3a1))
* **releases:** preview the draft in the discard draft dialog ([#13251](https://github.com/sanity-io/sanity/issues/13251)) ([539addc](https://github.com/sanity-io/sanity/commit/539addc0ebcd18bc92501ec1df94511a450cdc87))
* **releases:** truncate document type column with tooltip on overflow ([#13335](https://github.com/sanity-io/sanity/issues/13335)) ([c1fbdd2](https://github.com/sanity-io/sanity/commit/c1fbdd2560504335c05d449d57f719547c2bc0a9))
* **sanity:** condense and batch version observer requests ([d98e4a2](https://github.com/sanity-io/sanity/commit/d98e4a24e0195c5b78128939a7851ea3c02fb545))
* **studio:** handle request errors in non-critical fetch paths ([#13345](https://github.com/sanity-io/sanity/issues/13345)) ([6ac5756](https://github.com/sanity-io/sanity/commit/6ac5756fe84fbf59c9927974f14c0305fef9240a))
## [6.2.0](https://github.com/sanity-io/sanity/compare/v6.1.0...v6.2.0) (2026-06-24)

### Features

* **core:** add document `_system` to useDocumentVersions ([#13094](https://github.com/sanity-io/sanity/issues/13094)) ([d4acef0](https://github.com/sanity-io/sanity/commit/d4acef01712a803588033ae68d94b92fcfda514b))
* **core:** add selectedVariant and bundle to perspective context ([#13093](https://github.com/sanity-io/sanity/issues/13093)) ([d5f2d75](https://github.com/sanity-io/sanity/commit/d5f2d75c4e605f30a213a075f2d78c67bd8e4551))
* **core:** make reference fields searchable in list previews ([#13138](https://github.com/sanity-io/sanity/issues/13138)) ([9cc7566](https://github.com/sanity-io/sanity/commit/9cc756677534be16f6f71f29a542d650c8fea313))
* **debug-proxy:** add network flap and latency simulation ([#13290](https://github.com/sanity-io/sanity/issues/13290)) ([aca23b8](https://github.com/sanity-io/sanity/commit/aca23b8f68f815d545e31dcf0ccdbb6254bf5342))
* **presentation:** add appearance ordering to documents on this page ([#13135](https://github.com/sanity-io/sanity/issues/13135)) ([f82ee8b](https://github.com/sanity-io/sanity/commit/f82ee8b4a94753e00bb971150026814c1ea220e1))
* **structure:** sort document list search results by relevance ([#13082](https://github.com/sanity-io/sanity/issues/13082)) ([4a56294](https://github.com/sanity-io/sanity/commit/4a56294cdc5308becd40ac8448285069c9c4bd5b))

### Bug Fixes

* **@sanity/mutator:** accept dotted-attribute LHS in filter expressions ([#5313](https://github.com/sanity-io/sanity/issues/5313)) ([#13139](https://github.com/sanity-io/sanity/issues/13139)) ([f08e9c5](https://github.com/sanity-io/sanity/commit/f08e9c54095eecac51012bce9a303159f763e68c))
* **bundle-manager:** disable keep-alive for GCS auth to avoid premature close ([#13259](https://github.com/sanity-io/sanity/issues/13259)) ([f7f0452](https://github.com/sanity-io/sanity/commit/f7f0452c6d7c797f1482faa24f2412021e1966da))
* **bundle-manager:** route GCS auth through global fetch to avoid premature close ([#13258](https://github.com/sanity-io/sanity/issues/13258)) ([b639a12](https://github.com/sanity-io/sanity/commit/b639a127551c81a239cd2011743f6d8bbe446702))
* **CLDX-5683:** preserve an explicit empty block decorator set ([#13291](https://github.com/sanity-io/sanity/issues/13291)) ([234029c](https://github.com/sanity-io/sanity/commit/234029c74f57dd1250b9dff173fdbdf43d4207fa))
* **CLDX-5683:** preserve portable text block decorators in schema descriptor ([#13288](https://github.com/sanity-io/sanity/issues/13288)) ([fa8b84c](https://github.com/sanity-io/sanity/commit/fa8b84cb0734ca75b74719a3b26858aef2cf99d0))
* **comments:** submit the editor's live value, not the debounced draft ([8575f65](https://github.com/sanity-io/sanity/commit/8575f65e1c40936c867b804359313fc18d3ef20b))
* **core:** guard against undefined CSS global in node test environments ([#13232](https://github.com/sanity-io/sanity/issues/13232)) ([abcdb34](https://github.com/sanity-io/sanity/commit/abcdb3460a64225abf02d96b2533081b33162d2d))
* **core:** retain last known org id when project fetch fails ([#12968](https://github.com/sanity-io/sanity/issues/12968)) ([62d250c](https://github.com/sanity-io/sanity/commit/62d250c2bd86d9fad1bd74b931f28d27dc0b39f7))
* **deps:** Update algoliasearch-client-javascript monorepo ([#13242](https://github.com/sanity-io/sanity/issues/13242)) ([11f0f64](https://github.com/sanity-io/sanity/commit/11f0f647231f706fe92b78fef9b5d0955736357d))
* **deps:** Update algoliasearch-client-javascript monorepo to ^5.54.1 ([#13215](https://github.com/sanity-io/sanity/issues/13215)) ([065ce20](https://github.com/sanity-io/sanity/commit/065ce20202f5c1704ff60d160cd45cf2c8444ab7))
* **deps:** update codemirror ([#13250](https://github.com/sanity-io/sanity/issues/13250)) ([e11d6ae](https://github.com/sanity-io/sanity/commit/e11d6ae64ceeba8bd176bbdb3169db7bc8634185))
* **deps:** Update CodeMirror to ^6.43.1 ([#13184](https://github.com/sanity-io/sanity/issues/13184)) ([4f5443d](https://github.com/sanity-io/sanity/commit/4f5443d1ed5b3d84c7fdf8f28afad966e63e00cc))
* **deps:** update dependency @sanity/cli to ^7.3.0 ([#13265](https://github.com/sanity-io/sanity/issues/13265)) ([57e23d1](https://github.com/sanity-io/sanity/commit/57e23d18102c319d6ca83ae9a75a351017aa3f69))
* **deps:** update dependency @sanity/cli to ^7.4.0 ([#13278](https://github.com/sanity-io/sanity/issues/13278)) ([ca74118](https://github.com/sanity-io/sanity/commit/ca741184f7d89f6a4244fce952b244bfebdb9dcb))
* **deps:** update dependency @sanity/client to ^7.23.0 ([#13129](https://github.com/sanity-io/sanity/issues/13129)) ([85607ac](https://github.com/sanity-io/sanity/commit/85607ac63304021076126f9cf6a6c4d3ff2e4aa7))
* **deps:** Update dev-non-major ([#13125](https://github.com/sanity-io/sanity/issues/13125)) ([5bcaa93](https://github.com/sanity-io/sanity/commit/5bcaa93cde17f22a45d004a6bb9367bfd7c340b1))
* **deps:** Update dev-non-major ([#13149](https://github.com/sanity-io/sanity/issues/13149)) ([4f392e7](https://github.com/sanity-io/sanity/commit/4f392e711cf1c8c2b410e9e8bea2742feacbb9ca))
* **deps:** Update dev-non-major ([#13171](https://github.com/sanity-io/sanity/issues/13171)) ([db9b45e](https://github.com/sanity-io/sanity/commit/db9b45e27adbe47035560f90e3e2190d2dcdb69e))
* **deps:** Update dev-non-major ([#13241](https://github.com/sanity-io/sanity/issues/13241)) ([b406e18](https://github.com/sanity-io/sanity/commit/b406e18c48bcd892473fb47c5c7086bb0f42e9be))
* **deps:** update dev-non-major ([#13261](https://github.com/sanity-io/sanity/issues/13261)) ([ee28dcd](https://github.com/sanity-io/sanity/commit/ee28dcda271d6ace083c8c22082c003ed49ca11d))
* **deps:** Update dnd-kit monorepo to v10 ([#13154](https://github.com/sanity-io/sanity/issues/13154)) ([4bb6ffd](https://github.com/sanity-io/sanity/commit/4bb6ffd4fc5e9047eaa02c290d680f997905e082))
* **deps:** Update dnd-kit monorepo to v7 ([#13151](https://github.com/sanity-io/sanity/issues/13151)) ([1846f73](https://github.com/sanity-io/sanity/commit/1846f737dcad050a15b1b140e3d596629929e7a4))
* **deps:** Update dnd-kit monorepo to v9 ([#13153](https://github.com/sanity-io/sanity/issues/13153)) ([ccb210c](https://github.com/sanity-io/sanity/commit/ccb210c70781c4d62a9613fea19b453dde687c19))
* **deps:** Update linters to ^3.8.4 ([#13126](https://github.com/sanity-io/sanity/issues/13126)) ([9e7f505](https://github.com/sanity-io/sanity/commit/9e7f505f4ab789201bbf2a1ee375917bc5644a81))
* **deps:** Update octokit monorepo to ^22.0.1 ([#13208](https://github.com/sanity-io/sanity/issues/13208)) ([c07a5f3](https://github.com/sanity-io/sanity/commit/c07a5f39fa37e1d6f74e96f7619669a5f99d2707))
* **deps:** Update portabletext ([#13127](https://github.com/sanity-io/sanity/issues/13127)) ([0e29c52](https://github.com/sanity-io/sanity/commit/0e29c5277e6290e5dce4e8a2a0914dedb2515d8c))
* **deps:** Update portabletext ([#13144](https://github.com/sanity-io/sanity/issues/13144)) ([99f7a63](https://github.com/sanity-io/sanity/commit/99f7a6390c78845c55b15f62124d368ca5100c7a))
* **deps:** update portabletext ([#13271](https://github.com/sanity-io/sanity/issues/13271)) ([59300a7](https://github.com/sanity-io/sanity/commit/59300a7dc42ac03884bed37977700d3d9a469185))
* **deps:** Update portabletext to ^3.1.3 ([#13192](https://github.com/sanity-io/sanity/issues/13192)) ([70c6352](https://github.com/sanity-io/sanity/commit/70c6352f5bd5931505bc084f1565e53dbf651e82))
* **deps:** Update sentry-javascript monorepo to v10 ([#13168](https://github.com/sanity-io/sanity/issues/13168)) ([344c861](https://github.com/sanity-io/sanity/commit/344c861e352260189d050b64ee684719f7d71c55))
* **deps:** Update tanstack-virtual monorepo to ^3.14.3 ([#13193](https://github.com/sanity-io/sanity/issues/13193)) ([bbf2274](https://github.com/sanity-io/sanity/commit/bbf2274a364bf547107a4bf37f0d387a91d7d68e))
* **deps:** Update turf monorepo to v6 ([#13169](https://github.com/sanity-io/sanity/issues/13169)) ([4fe3956](https://github.com/sanity-io/sanity/commit/4fe3956cab5eda9f0454356a790a7c0223b305f2))
* **deps:** Update turf monorepo to v7 ([#13170](https://github.com/sanity-io/sanity/issues/13170)) ([217fa30](https://github.com/sanity-io/sanity/commit/217fa307b2590d0051cf2ca4a73fb614ebf53d38))
* **deps:** update typescript-tooling ([#13262](https://github.com/sanity-io/sanity/issues/13262)) ([c89f54c](https://github.com/sanity-io/sanity/commit/c89f54c6b1ead2d160fa5fbcf2277a2ab2f49efb))
* **deps:** update vanilla-extract monorepo ([#13275](https://github.com/sanity-io/sanity/issues/13275)) ([1c5621a](https://github.com/sanity-io/sanity/commit/1c5621af9f4b9bc4a9829db99788c384fb5e5067))
* **deps:** Update xstate monorepo to ^5.32.1 ([#13128](https://github.com/sanity-io/sanity/issues/13128)) ([4dd08ac](https://github.com/sanity-io/sanity/commit/4dd08acb888a0fc18abf447e45a9b6e14d362448))
* **form:** disable native browser autocomplete on input fields ([#12973](https://github.com/sanity-io/sanity/issues/12973)) ([896ed12](https://github.com/sanity-io/sanity/commit/896ed1273f51aaee1eeb847421c8b92405167f50))
* **form:** honor `enabled` on the markdown plugin alongside deprecated `config` ([51ce0ce](https://github.com/sanity-io/sanity/commit/51ce0ced848aa5497efaf11370c31138d51e6660))
* **portable-text:** size the drop indicator to the block, not the full editable ([54785f6](https://github.com/sanity-io/sanity/commit/54785f64cf4ded6027a67e9c12dc944ddb4e23e2))
* **releases:** return undefined for empty values in temporarilyBuildDocumentSystem ([#13121](https://github.com/sanity-io/sanity/issues/13121)) ([46aaaf0](https://github.com/sanity-io/sanity/commit/46aaaf02d86f6f69b69ed5681fb4c9d3c83cd4f2))
* revert "chore(core): deprecate useDocumentVersionInfo hook ([#13113](https://github.com/sanity-io/sanity/issues/13113))" ([d9160f5](https://github.com/sanity-io/sanity/commit/d9160f585673e2e922cd072267e23846aac283be))
* revert "chore(core): variant documents creation ([#13105](https://github.com/sanity-io/sanity/issues/13105))" ([b5cf9f7](https://github.com/sanity-io/sanity/commit/b5cf9f7b81a8f77c5cac4a5cc76e0c6a6618d044))
* revert "refactor(core): abstract use bundle documents , reuse for variants ([#13226](https://github.com/sanity-io/sanity/issues/13226))" ([e9a865e](https://github.com/sanity-io/sanity/commit/e9a865e55c932da74c03f0c041a69b9ddd67a68c))
* **structure:** resolve lint-fix workflow failure in DocumentListPane ([#13134](https://github.com/sanity-io/sanity/issues/13134)) ([c85f177](https://github.com/sanity-io/sanity/commit/c85f177bf23482105504bec9c52f00ab4100d4b6))
* **structure:** restore default sort order and layout in document list pane ([#13110](https://github.com/sanity-io/sanity/issues/13110)) ([31c46eb](https://github.com/sanity-io/sanity/commit/31c46eb91f60081393e782d92600c013f71f733b))

### Performance Improvements

* **core:** lazy-load default plugin and asset source UI components ([#13088](https://github.com/sanity-io/sanity/issues/13088)) ([9fd25d9](https://github.com/sanity-io/sanity/commit/9fd25d9381782cfae51c8e65994182bcf70bda09))
## [6.1.0](https://github.com/sanity-io/sanity/compare/v6.0.0...v6.1.0) (2026-06-16)

### Features

* **core:** add page-visibility context to studio timing telemetry ([#13083](https://github.com/sanity-io/sanity/issues/13083)) ([467aa57](https://github.com/sanity-io/sanity/commit/467aa574d6e12aea3221d322f32d533bd412d0b2))
* **releases:** deep-link release validation errors to the offending field ([#12978](https://github.com/sanity-io/sanity/issues/12978)) ([a937280](https://github.com/sanity-io/sanity/commit/a9372805fd81117b6e15a66dd31e50482fc3d965))
* **test-studio:** add opt-in vite devtools via env flag ([#13051](https://github.com/sanity-io/sanity/issues/13051)) ([f230e56](https://github.com/sanity-io/sanity/commit/f230e56bdab38253c1af6806081d146c27449eb3))

### Bug Fixes

* **deps:** update dependency @sanity/cli to ^7.2.3 ([#13065](https://github.com/sanity-io/sanity/issues/13065)) ([6923990](https://github.com/sanity-io/sanity/commit/692399098dcf0952736340c1bba9f3ab7b781d05))
* **deps:** update dependency @sanity/mutate to ^0.18.1 ([#13059](https://github.com/sanity-io/sanity/issues/13059)) ([939d997](https://github.com/sanity-io/sanity/commit/939d997d810cbabf9436625f62947131f61684b0))
* **deps:** Update portabletext ([#13049](https://github.com/sanity-io/sanity/issues/13049)) ([80460cc](https://github.com/sanity-io/sanity/commit/80460cc1d3d2e69cefd97351a49e5fd823664624))
* **deps:** Update portabletext ([#13100](https://github.com/sanity-io/sanity/issues/13100)) ([e079489](https://github.com/sanity-io/sanity/commit/e079489c5b64ee1731752ba5639f1edab89015d3))
* **deps:** Update portabletext to ^3.1.2 ([#13063](https://github.com/sanity-io/sanity/issues/13063)) ([5ea28e5](https://github.com/sanity-io/sanity/commit/5ea28e5340e24d97f3b55ad25055b4cd026fb182))
* **form:** re-focus portable text block on re-click from outside editor ([#13072](https://github.com/sanity-io/sanity/issues/13072)) ([37e9ad1](https://github.com/sanity-io/sanity/commit/37e9ad1c1f9c8bdcb30bc112f852bcd8254f5a4f))
* **types:** allow collapsible and collapsed options on geopoint fields ([#13109](https://github.com/sanity-io/sanity/issues/13109)) ([897b06a](https://github.com/sanity-io/sanity/commit/897b06ad6e275ee81a57066855aeaec06cfb7cc0))
## [6.0.0](https://github.com/sanity-io/sanity/compare/v5.31.0...v6.0.0) (2026-06-11)

### ⚠ BREAKING CHANGES

* upgrade to vite 8 (#12960)
* **core:** remove deprecated auth.mode config (#12865)
* drop support for node 20 (#12859)

### Features

* **core:** enable react strict mode by default in studio ([#12916](https://github.com/sanity-io/sanity/issues/12916)) ([abdfb76](https://github.com/sanity-io/sanity/commit/abdfb76c3f218d701a13803d167ce5760d2ee3c3))
* **core:** remove deprecated auth.mode config ([#12865](https://github.com/sanity-io/sanity/issues/12865)) ([da2b451](https://github.com/sanity-io/sanity/commit/da2b451ebf7028ddc60dc6c3a9bf8ac989726275))
* **studio:** remove deprecated `enableLegacySearch` configuration option ([e6c63e5](https://github.com/sanity-io/sanity/commit/e6c63e53d6f90e44cba9f9b3242294d71888ca66))
* **studio:** use `groq2024` search strategy by default ([3d9442f](https://github.com/sanity-io/sanity/commit/3d9442f5b37471d0ee958e70b8962fde30cbb7a0))
* upgrade to vite 8 ([#12960](https://github.com/sanity-io/sanity/issues/12960)) ([a9d703c](https://github.com/sanity-io/sanity/commit/a9d703cb14b5cab0a9f7b19675910ae453b84593))

### Bug Fixes

* bump @sanity/cli to ^7.1.0 ([#13020](https://github.com/sanity-io/sanity/issues/13020)) ([1e48c23](https://github.com/sanity-io/sanity/commit/1e48c2344c3b051081fd255f12d2ae99877f1f51))
* **deps:** update dependency @sanity/cli to ^7.2.0 ([#13036](https://github.com/sanity-io/sanity/issues/13036)) ([95557ea](https://github.com/sanity-io/sanity/commit/95557ea824111736489fb76da74017a7a93510c1))
* **deps:** update dependency @sanity/cli to ^7.2.1 ([#13039](https://github.com/sanity-io/sanity/issues/13039)) ([6f0751a](https://github.com/sanity-io/sanity/commit/6f0751a5248e3fa696af995922ff8e31528f703e))
* **deps:** update dependency @sanity/cli to ^7.2.2 ([#13048](https://github.com/sanity-io/sanity/issues/13048)) ([55cfb88](https://github.com/sanity-io/sanity/commit/55cfb88f2d76e7c53c34daad62068b183ecc4722))
* **deps:** Update dev-non-major to ^2.13.0 ([#13047](https://github.com/sanity-io/sanity/issues/13047)) ([11c0c0c](https://github.com/sanity-io/sanity/commit/11c0c0c6a320e2eba19fd594c929e50e408956f8))
* **deps:** Update portabletext ([#13024](https://github.com/sanity-io/sanity/issues/13024)) ([e104652](https://github.com/sanity-io/sanity/commit/e1046523cd6ecd23a4d4472e024c07cebeb71c4a))
* drop support for node 20 ([#12859](https://github.com/sanity-io/sanity/issues/12859)) ([d02289a](https://github.com/sanity-io/sanity/commit/d02289a2ac5aca3de55853812ac6e0b659fa2ef4))
* handle `Calling require for "react"` error ([#12966](https://github.com/sanity-io/sanity/issues/12966)) ([8578303](https://github.com/sanity-io/sanity/commit/85783038f23983164f1e7b894dfa50511b18f89a))
* **release-notes:** credit commit author instead of merging PR's author ([#13023](https://github.com/sanity-io/sanity/issues/13023)) ([16dbf7a](https://github.com/sanity-io/sanity/commit/16dbf7a97229e669a98c2b9e63ecf02890737bf6))
* Revert "feat(core): use schema preview selection for search" ([#13030](https://github.com/sanity-io/sanity/issues/13030)) ([df43bfa](https://github.com/sanity-io/sanity/commit/df43bfaa384ae0311707ed556806da4fa3edcfce))
* use v6 peer dep for `sanity` in `@sanity/vision` ([#12967](https://github.com/sanity-io/sanity/issues/12967)) ([9f33f49](https://github.com/sanity-io/sanity/commit/9f33f4989e6e46e0f2372a382bd88bfb8d923f42))
## [5.31.0](https://github.com/sanity-io/sanity/compare/v5.30.0...v5.31.0) (2026-06-10)

### Features

* **core:** adds document level presence ([#12918](https://github.com/sanity-io/sanity/issues/12918)) ([735c095](https://github.com/sanity-io/sanity/commit/735c095fa1f8e582682133408a27cac3410f0e20))
* **core:** use schema preview selection for search ([#12925](https://github.com/sanity-io/sanity/issues/12925)) ([78f227e](https://github.com/sanity-io/sanity/commit/78f227ed67b1635057595941fa11487e9251cbf6))
* **core:** warn when no login providers are available ([#12957](https://github.com/sanity-io/sanity/issues/12957)) ([967a62d](https://github.com/sanity-io/sanity/commit/967a62d83bda0f2407feb016584c39dd311d38a9))
* **presentation:** add tab bar to switch panes at narrow viewports ([#12977](https://github.com/sanity-io/sanity/issues/12977)) ([434efa6](https://github.com/sanity-io/sanity/commit/434efa6583e96158f0756273d774675eaab0db15))
* **vision:** Add shared queries support and UI improvements ([#12270](https://github.com/sanity-io/sanity/issues/12270)) ([88513f9](https://github.com/sanity-io/sanity/commit/88513f926f48a076f50a6816d8ba9b1d78d0a225))

### Bug Fixes

* **core:** increase AuthenticateScreen width ([#12935](https://github.com/sanity-io/sanity/issues/12935)) ([163d020](https://github.com/sanity-io/sanity/commit/163d020a12e3e4229aa51234d6b9ac38b753d73f))
* **core:** react strict-mode improvements ([#12964](https://github.com/sanity-io/sanity/issues/12964)) ([fcd6dac](https://github.com/sanity-io/sanity/commit/fcd6dacf10057409f67f53ede95b3c24ad772250))
* **core:** support modal width in Enhanced dialog ([#12955](https://github.com/sanity-io/sanity/issues/12955)) ([37d9ece](https://github.com/sanity-io/sanity/commit/37d9ece0b9ca504b1fa51f5d49df0c7d36ba865c))
* **deps:** Update CodeMirror ([#13000](https://github.com/sanity-io/sanity/issues/13000)) ([c996dab](https://github.com/sanity-io/sanity/commit/c996dab66c03dc446309aa049bbc762d5ce3ad00))
* **deps:** update dependency @sanity/cli to ^6.7.2 ([#12939](https://github.com/sanity-io/sanity/issues/12939)) ([f43f22e](https://github.com/sanity-io/sanity/commit/f43f22e3cdd8a8053b5371672d27bdcf637ceab1))
* **deps:** update dependency @sanity/client to ^7.22.1 ([#12940](https://github.com/sanity-io/sanity/issues/12940)) ([6b1084c](https://github.com/sanity-io/sanity/commit/6b1084ca294b38e9d8cf0956161a751f525b549e))
* **deps:** update dependency @sanity/client to ^7.22.1 ([#12989](https://github.com/sanity-io/sanity/issues/12989)) ([b830a72](https://github.com/sanity-io/sanity/commit/b830a72a5590389a5939398ae65de1bbdf4508dd))
* **deps:** update dependency @sanity/insert-menu to v3.0.8 ([#12941](https://github.com/sanity-io/sanity/issues/12941)) ([dd02d30](https://github.com/sanity-io/sanity/commit/dd02d30b27c5154c3665e35e2019633a6e2c4104))
* **deps:** update dependency @sanity/preview-url-secret to ^4.0.7 ([#12942](https://github.com/sanity-io/sanity/issues/12942)) ([e5fd7f4](https://github.com/sanity-io/sanity/commit/e5fd7f4ff296e93eb304b4e7feb3159a0e4bc619))
* **deps:** update dependency groq-js to ^1.30.2 ([#12899](https://github.com/sanity-io/sanity/issues/12899)) ([5551206](https://github.com/sanity-io/sanity/commit/555120669482013a2452594c8cc6ef8e3958386a))
* **deps:** update dependency motion to ^12.40.0 ([#13001](https://github.com/sanity-io/sanity/issues/13001)) ([88044db](https://github.com/sanity-io/sanity/commit/88044dbbda6bad81d9830294d27f7f9746e180d6))
* **deps:** Update sentry-javascript monorepo to ^8.55.2 ([#13002](https://github.com/sanity-io/sanity/issues/13002)) ([0fe037d](https://github.com/sanity-io/sanity/commit/0fe037dd288b9081c39e29b22033d09e36b0827e))
* **deps:** Update tanstack-virtual monorepo to ^3.14.2 ([#13005](https://github.com/sanity-io/sanity/issues/13005)) ([01f7bd1](https://github.com/sanity-io/sanity/commit/01f7bd1748b2c6da54b78ee4d8a88c39963fc727))
* **deps:** Update xstate monorepo ([#12882](https://github.com/sanity-io/sanity/issues/12882)) ([1ec6335](https://github.com/sanity-io/sanity/commit/1ec6335305db5aa768a93b6fbfbe94508d0ae262))
* **form:** apply default width to annotation edit popover when modal has no width ([#12975](https://github.com/sanity-io/sanity/issues/12975)) ([d13c400](https://github.com/sanity-io/sanity/commit/d13c400d2731f967cc5e0e1c2b723784e405ed98))
* **form:** keep edit dialog open on cmd+up inside text editors ([#12972](https://github.com/sanity-io/sanity/issues/12972)) ([7752b10](https://github.com/sanity-io/sanity/commit/7752b1018e9efb114bd9001118c0cea7818c992b))
* **presentation:** ChildLink now renders missing docs ([#12958](https://github.com/sanity-io/sanity/issues/12958)) ([8cadf11](https://github.com/sanity-io/sanity/commit/8cadf115da16954a01eeb752ef21d5701b339298))
* **sanity:** set touch-action: none on array drag handle ([#12931](https://github.com/sanity-io/sanity/issues/12931)) ([#12932](https://github.com/sanity-io/sanity/issues/12932)) ([365bd6d](https://github.com/sanity-io/sanity/commit/365bd6ded0e57b98ad86c55089783f6ec643d73d))
* **studio:** hide add-to-release option for archived scheduled drafts ([#12628](https://github.com/sanity-io/sanity/issues/12628)) ([1c3a0c6](https://github.com/sanity-io/sanity/commit/1c3a0c6561793ebccc2bbeb58ba31679402276a6))
* **test:** prevent variants tests flakes ([#12934](https://github.com/sanity-io/sanity/issues/12934)) ([edcca08](https://github.com/sanity-io/sanity/commit/edcca08c0f695439d22c5d3ed5a40903c8b6e0ef))
## [5.30.0](https://github.com/sanity-io/sanity/compare/v5.29.0...v5.30.0) (2026-06-03)

### Features

* add vercel routing configuration for auth-test-studio ([#12929](https://github.com/sanity-io/sanity/issues/12929)) ([cf5baeb](https://github.com/sanity-io/sanity/commit/cf5baeb268a835fd22b452ce2e6b76ef5218800e))

### Bug Fixes

* **authStore:** resolve dual-mode SSO login loop ([#12933](https://github.com/sanity-io/sanity/issues/12933)) ([2ae1370](https://github.com/sanity-io/sanity/commit/2ae1370ae1c13e1d001ef01f38860bf3ee243571))
* **deps:** update dependency @sanity/cli to ^6.7.1 ([#12928](https://github.com/sanity-io/sanity/issues/12928)) ([df8fc74](https://github.com/sanity-io/sanity/commit/df8fc74d2d3843dbee3d76beaa3c0c544acd82ef))
## [5.29.0](https://github.com/sanity-io/sanity/compare/v5.28.0...v5.29.0) (2026-06-02)

### Features

* **core:** add variant definition edit form ([#12855](https://github.com/sanity-io/sanity/issues/12855)) ([21c6530](https://github.com/sanity-io/sanity/commit/21c65307522826982488aff04139dbac6ef359b5))

### Bug Fixes

* **core:** respect parent array field initialValue over member fields ([#12914](https://github.com/sanity-io/sanity/issues/12914)) ([46f9caa](https://github.com/sanity-io/sanity/commit/46f9caa2b9b3699fca7b8e228eab50c7fdecc346))
* **deps:** update dependency @sanity/cli to ^6.7.0 ([#12924](https://github.com/sanity-io/sanity/issues/12924)) ([3fa8dc5](https://github.com/sanity-io/sanity/commit/3fa8dc5bf17f17fc8779d16567817712be7dccf1))
* **form:** revert dataset aclMode check for plain asset previews ([#12913](https://github.com/sanity-io/sanity/issues/12913)) ([34982cf](https://github.com/sanity-io/sanity/commit/34982cf0e18c959ecaa7d1de3631baf571b58437))
* **sanity:** incorrect form auto-focus ([8df5ed3](https://github.com/sanity-io/sanity/commit/8df5ed31a220bdb5ad4987132b17a283e323be8a))
* **sanity:** restore document form open path from URL ([07cda46](https://github.com/sanity-io/sanity/commit/07cda46ce9d790f17a348192b27d45eb6da3ebe5))
* **sanity:** surface error when no uploader matches the file ([#12870](https://github.com/sanity-io/sanity/issues/12870)) ([#12905](https://github.com/sanity-io/sanity/issues/12905)) ([054950f](https://github.com/sanity-io/sanity/commit/054950f5ec4acde34fb6c0886b72a7c1eb8fb76d))
* **structure:** memoize incoming refs filter ([#12919](https://github.com/sanity-io/sanity/issues/12919)) ([30f89d5](https://github.com/sanity-io/sanity/commit/30f89d5b82a25fdb820d7f64668bbba06bf38c15))
## [5.28.0](https://github.com/sanity-io/sanity/compare/v5.27.0...v5.28.0) (2026-05-28)

### Features

* **core:** add view-as navbar for  variant selection ([#12862](https://github.com/sanity-io/sanity/issues/12862)) ([4b5e4bb](https://github.com/sanity-io/sanity/commit/4b5e4bb96a2e45861a9c83675cefea477dfad9ef))

### Bug Fixes

* **deps:** update dependency @sanity/client to ^7.22.0 ([#12880](https://github.com/sanity-io/sanity/issues/12880)) ([8a5b3ae](https://github.com/sanity-io/sanity/commit/8a5b3ae4ca7a6435b39a070486816983b79cf9a5))
* **deps:** update dependency @sanity/insert-menu to v3.0.7 ([#12897](https://github.com/sanity-io/sanity/issues/12897)) ([9dea35a](https://github.com/sanity-io/sanity/commit/9dea35af2b16a7f5142b537ade7b4535d6f65212))
* **deps:** update dependency @sanity/presentation-comlink to ^2.1.0 ([#12881](https://github.com/sanity-io/sanity/issues/12881)) ([e604c3e](https://github.com/sanity-io/sanity/commit/e604c3e6df85361968ff9179e0e3e073f5111575))
* **deps:** update dependency @sanity/preview-url-secret to ^4.0.6 ([#12898](https://github.com/sanity-io/sanity/issues/12898)) ([931641a](https://github.com/sanity-io/sanity/commit/931641aebdd6975f4f23fdcf8b86e23b92f4fb5e))
* **deps:** Update dev-non-major ([#12888](https://github.com/sanity-io/sanity/issues/12888)) ([632282c](https://github.com/sanity-io/sanity/commit/632282c9557a8d1ae11b781bc630e3351cfde2d6))
* **presentation:** avoid iframe reload on perspective switch ([#12885](https://github.com/sanity-io/sanity/issues/12885)) ([1b76d8b](https://github.com/sanity-io/sanity/commit/1b76d8b65599baf226c0074eabe9c0495025734b))
* **presentation:** handle agent bundle perspectives correctly ([#12903](https://github.com/sanity-io/sanity/issues/12903)) ([a91bdc2](https://github.com/sanity-io/sanity/commit/a91bdc29202dd0e310554e4fb394fc2c81340e4f))
* **presentation:** handle null client.fetch results in PostMessageSchema ([#12904](https://github.com/sanity-io/sanity/issues/12904)) ([4397d7b](https://github.com/sanity-io/sanity/commit/4397d7b95e9fe160103642dfd9d6104c605abb58))
## [5.27.0](https://github.com/sanity-io/sanity/compare/v5.26.0...v5.27.0) (2026-05-26)

### Features

* **actions:** adds sieve ([#12864](https://github.com/sanity-io/sanity/issues/12864)) ([5742d89](https://github.com/sanity-io/sanity/commit/5742d890ef9704a553a3fea5348549051ae131be))
* **core:** add variant definition delete action ([#12848](https://github.com/sanity-io/sanity/issues/12848)) ([e296b6c](https://github.com/sanity-io/sanity/commit/e296b6ce594771fb6407967404e092a8cf6b558f))
* **core:** initial implementation for variants creation form ([#12847](https://github.com/sanity-io/sanity/issues/12847)) ([9178fe2](https://github.com/sanity-io/sanity/commit/9178fe2449c1bdd156794ae15390c7bbf30d8bd2))
* **core:** Setting up variants tool ([#12840](https://github.com/sanity-io/sanity/issues/12840)) ([ee6c149](https://github.com/sanity-io/sanity/commit/ee6c1493080eaac267bf2e96c0650bddcd514792))

### Bug Fixes

* **comments:** hide empty field wrapper when field component is hidden ([#12773](https://github.com/sanity-io/sanity/issues/12773)) ([320f744](https://github.com/sanity-io/sanity/commit/320f744b8019a82ffb9a052549cc42ac52cc9785))
* **e2e:** stabilize flaky delete and restore document-action tests ([#12714](https://github.com/sanity-io/sanity/issues/12714)) ([e356ae3](https://github.com/sanity-io/sanity/commit/e356ae3e676ee451469569f420aa0034082756a9))
* **i18n:** mark stable resources for translation ([#12861](https://github.com/sanity-io/sanity/issues/12861)) ([36a8b11](https://github.com/sanity-io/sanity/commit/36a8b11edb638c54b76e634bbc75d7f763b8b126))
* **sanity:** add `SanityImageSource` to permitted media preview types ([ecf8f39](https://github.com/sanity-io/sanity/commit/ecf8f39527fb4af7b6360c33bce4665e3423f4ef))
* **sanity:** full-screen PTE popover boundaries ([c78ec37](https://github.com/sanity-io/sanity/commit/c78ec3778667013bd69e778ba61a4a0c7ea66a12))
* **sanity:** set correct dimensions for PTE block image preview ([44bc72c](https://github.com/sanity-io/sanity/commit/44bc72ce59fc9905ed376c658f50021129ecc8e9))
## [5.26.0](https://github.com/sanity-io/sanity/compare/v5.25.1...v5.26.0) (2026-05-19)

### Features

* **core:** initial setup for variants store ([#12809](https://github.com/sanity-io/sanity/issues/12809)) ([c99e3ca](https://github.com/sanity-io/sanity/commit/c99e3cafeb82a0a20e291f9614a3615675603283))
* **core:** route studio root to first visible workspace ([#12826](https://github.com/sanity-io/sanity/issues/12826)) ([30be234](https://github.com/sanity-io/sanity/commit/30be2341a18314aa0dc7755273221c9bdf316a6e))
* **telemetry:** add Studio Tool Mount Time Measured event ([#12708](https://github.com/sanity-io/sanity/issues/12708)) ([cd5c734](https://github.com/sanity-io/sanity/commit/cd5c734c3404974a7e1afad8ce264f923b2a8e03))

### Bug Fixes

* add back groq prerelease to trustPolicyExclude ([#12841](https://github.com/sanity-io/sanity/issues/12841)) ([204ff5c](https://github.com/sanity-io/sanity/commit/204ff5cc575788f7c3d9c031a2f5e60d92984d0e))
* **core:** arrays previews to include the first item  ([#12837](https://github.com/sanity-io/sanity/issues/12837)) ([3f22835](https://github.com/sanity-io/sanity/commit/3f22835c60b83a64b49567e4de25c7edd78d09ff))
* **deps:** update dependency @sanity/cli to ^6.6.0 ([#12804](https://github.com/sanity-io/sanity/issues/12804)) ([d2a3286](https://github.com/sanity-io/sanity/commit/d2a3286608aa5e940dcfd1dc6960f393074ac070))
* **form:** load crop image via authed blob URL for private assets ([#12820](https://github.com/sanity-io/sanity/issues/12820)) ([c6abef0](https://github.com/sanity-io/sanity/commit/c6abef062ed0a79305197fcfb83898b07dfd565c))
* **form:** surface errors across the form to validation especially focused on date inputs ([#12815](https://github.com/sanity-io/sanity/issues/12815)) ([a271265](https://github.com/sanity-io/sanity/commit/a27126590f6bd46f9bab4e4d1089d917b127c5b5))
* respect options.disableNew for asset menus ([#12842](https://github.com/sanity-io/sanity/issues/12842)) ([2de7a16](https://github.com/sanity-io/sanity/commit/2de7a16ec7962f1d3bd922a8ef25c56425e0d547))
* **sanity:** allow `FormBuilder` to render without parent `DocumentDivergencesContext` ([ff9d414](https://github.com/sanity-io/sanity/commit/ff9d414de142fd95def6555167cd8fde18fc49cf))

### Reverts

* "chore(release): publish v5.26.0" ([#12849](https://github.com/sanity-io/sanity/issues/12849)) ([70545b8](https://github.com/sanity-io/sanity/commit/70545b8d5421f875a171145fe5312742c0c4f959))
## [5.25.1](https://github.com/sanity-io/sanity/compare/v5.25.0...v5.25.1) (2026-05-13)

### Bug Fixes

* **core:** remove static css import from `sanity` and `vision` ([#12825](https://github.com/sanity-io/sanity/issues/12825)) ([c147d00](https://github.com/sanity-io/sanity/commit/c147d00461c03b07a17bacfd2b029b297248176b))
* show login screen instead of error when session expires ([#12827](https://github.com/sanity-io/sanity/issues/12827)) ([69cce1a](https://github.com/sanity-io/sanity/commit/69cce1a4282de2cc84ceafd437fee3d63b456d6b))
* **structure:** truncate long document titles in pane header ([#12823](https://github.com/sanity-io/sanity/issues/12823)) ([e916a32](https://github.com/sanity-io/sanity/commit/e916a32924c6520c49e4afc0d741b622841977f8))
## [5.25.0](https://github.com/sanity-io/sanity/compare/v5.24.0...v5.25.0) (2026-05-12)

### Features

* **core:** variants plugin setup - default disabled ([#12762](https://github.com/sanity-io/sanity/issues/12762)) ([71c40e1](https://github.com/sanity-io/sanity/commit/71c40e11d452b94421ed472c39ab6ad443755215))
* **sanity:** ensure all ordering expression are addressable ([0ba3fb8](https://github.com/sanity-io/sanity/commit/0ba3fb8b8beaa79329919c65149b638ab64f14e4))
* **telemetry:** enrich studio event context ([#12813](https://github.com/sanity-io/sanity/issues/12813)) ([9f3591c](https://github.com/sanity-io/sanity/commit/9f3591c77d0f0fd4b8caff7aab170d8609265363))

### Bug Fixes

* adding names to currently nameless telemetry events ([#12816](https://github.com/sanity-io/sanity/issues/12816)) ([d694f57](https://github.com/sanity-io/sanity/commit/d694f57a75f58a364a65d9542e3e4b033ab83ca3))
* **auth:** guard access to browser-only globals in SSR environments ([#12790](https://github.com/sanity-io/sanity/issues/12790)) ([902b99b](https://github.com/sanity-io/sanity/commit/902b99b29c5a090cc6c2a9a499e20025add3262c))
* **ci:** restore provenance after pnpm 11 upgrade ([#12797](https://github.com/sanity-io/sanity/issues/12797)) ([212d696](https://github.com/sanity-io/sanity/commit/212d6963528743744281f9b5d7b81973d80fdf33))
* **core:** await empty response handling ([#12819](https://github.com/sanity-io/sanity/issues/12819)) ([2455e6c](https://github.com/sanity-io/sanity/commit/2455e6c95ef4fbc2e7be5e56702cf76e1c569c15))
* **core:** include versions in consistency status validation ([#12771](https://github.com/sanity-io/sanity/issues/12771)) ([ce57ece](https://github.com/sanity-io/sanity/commit/ce57ece7bf14030da5ae3b68175b3fde889beb40))
* **deps:** Update portabletext ([#12770](https://github.com/sanity-io/sanity/issues/12770)) ([bc47f51](https://github.com/sanity-io/sanity/commit/bc47f51e7a57d8b67c425ecba5e2588fa7fb3d48))
* **form:** keep dialog open when focusing reference link in grid item ([#12821](https://github.com/sanity-io/sanity/issues/12821)) ([b3f4604](https://github.com/sanity-io/sanity/commit/b3f460433e311de70edc5af8fb6788c4fbcf4d81))
* hide register studio option from local dev mode studios ([#12803](https://github.com/sanity-io/sanity/issues/12803)) ([3591ab7](https://github.com/sanity-io/sanity/commit/3591ab7e0d8705bce42d2200f18a2b83d66caed9))
* **presentation:** sync perspective cookie for content agent documents ([#12671](https://github.com/sanity-io/sanity/issues/12671)) ([08c0d79](https://github.com/sanity-io/sanity/commit/08c0d798f957df32b725d94e02a0a747014745b6))
* **releases:** use selected timezone in perspective menu dates ([#12808](https://github.com/sanity-io/sanity/issues/12808)) ([2fc09fd](https://github.com/sanity-io/sanity/commit/2fc09fd338954893a51d87f3e8e2e17d52dc286b))
* resolving z indexes issue with popovers inside document form ([#12798](https://github.com/sanity-io/sanity/issues/12798)) ([2e11e50](https://github.com/sanity-io/sanity/commit/2e11e50f75772b036ce4b2ad10d615794b236095))
* **structure:** guard against null formState in DivergencesProvider ([#12807](https://github.com/sanity-io/sanity/issues/12807)) ([9ee4495](https://github.com/sanity-io/sanity/commit/9ee4495ca0c1b744051f497e1b91d1ee957830a6))
* **vision:** do not fetch if query is empty ([#12814](https://github.com/sanity-io/sanity/issues/12814)) ([a10c347](https://github.com/sanity-io/sanity/commit/a10c347588c4ae128c5e2b2ad0c77b87d82b213f))

### Performance Improvements

* **core:** dedupe equal editStateFor values + add tests for hook ([#12789](https://github.com/sanity-io/sanity/issues/12789)) ([03217c9](https://github.com/sanity-io/sanity/commit/03217c90079df8b18f2a1af0fa2c4b97de39d6e5))
* **core:** render workspace menu immediately and preload on hover ([#12793](https://github.com/sanity-io/sanity/issues/12793)) ([93dd049](https://github.com/sanity-io/sanity/commit/93dd0491f01bf8f511d896d6efc9ea91ecf003fd))
* defer per-workspace auth checks via /auth/id probe ([#12777](https://github.com/sanity-io/sanity/issues/12777)) ([4b3b564](https://github.com/sanity-io/sanity/commit/4b3b5642cece43325ed9eb3a66d4bc46b9cd13b3))
## [5.24.0](https://github.com/sanity-io/sanity/compare/v5.23.0...v5.24.0) (2026-05-05)

### Features

* **core:** make document action keys extensible via declaration merging ([#12768](https://github.com/sanity-io/sanity/issues/12768)) ([eebdb17](https://github.com/sanity-io/sanity/commit/eebdb17d97bba5a3ea793d20e7a1aa57f67f59c6))

### Bug Fixes

* **core:** add version into documentEvents observable ([#12772](https://github.com/sanity-io/sanity/issues/12772)) ([b511ef9](https://github.com/sanity-io/sanity/commit/b511ef939d0ae031505208d45f0f8f6e8ae5fb54))
* **core:** reset calendar focused date when setting to current time ([#12753](https://github.com/sanity-io/sanity/issues/12753)) ([ff8a7d4](https://github.com/sanity-io/sanity/commit/ff8a7d492affa4aebd531e1ce0363940115461a9))
* **deps:** update dependency @sanity/cli to ^6.5.0 ([#12778](https://github.com/sanity-io/sanity/issues/12778)) ([f3d306c](https://github.com/sanity-io/sanity/commit/f3d306c7bacfc0c2d95d5ff3cf8fd4efc2daf020))
* restore workspace hidden property ([#12775](https://github.com/sanity-io/sanity/issues/12775)) ([8f4e6b0](https://github.com/sanity-io/sanity/commit/8f4e6b0f4f1b761b240ec15d0314e3d54d388659))
## [5.23.0](https://github.com/sanity-io/sanity/compare/v5.22.0...v5.23.0) (2026-04-29)

### Features

* enable vanilla-extract CSS ([#12590](https://github.com/sanity-io/sanity/issues/12590)) ([c0fb87f](https://github.com/sanity-io/sanity/commit/c0fb87ff5ea41290df895fd45e3b0e90ce300bc1))
* **sanity:** warn on divergent auth configs for same project id ([#12732](https://github.com/sanity-io/sanity/issues/12732)) ([36b911d](https://github.com/sanity-io/sanity/commit/36b911d9f78cdcfc6358ed7768a846c802d0e96f))
* **studio:** add config option to disable ask-to-edit button ([#12692](https://github.com/sanity-io/sanity/issues/12692)) ([391d403](https://github.com/sanity-io/sanity/commit/391d40357b514a46559927003462176463ba5665))
* **telemetry:** add Document Initial Load Measured event ([#12710](https://github.com/sanity-io/sanity/issues/12710)) ([7110142](https://github.com/sanity-io/sanity/commit/7110142050a13ede0f7beecc929a63076cdffdd5))
* **telemetry:** add Global Search Latency Measured event ([#12709](https://github.com/sanity-io/sanity/issues/12709)) ([317ae6b](https://github.com/sanity-io/sanity/commit/317ae6b492c0261fc02cda398455e9cecdb94488))

### Bug Fixes

* **ci:** handle commits without an associated PR ([#12750](https://github.com/sanity-io/sanity/issues/12750)) ([67682e5](https://github.com/sanity-io/sanity/commit/67682e55f6ff7c966d2c7fc8e2bdf74edb7f6448))
* **ci:** keep release-notes consistent for PR-less commits ([#12752](https://github.com/sanity-io/sanity/issues/12752)) ([21a31ef](https://github.com/sanity-io/sanity/commit/21a31ef82447139d95a25d4597a269ca537d4247))
* **ci:** pass --shard through pnpm without literal -- separators ([#12713](https://github.com/sanity-io/sanity/issues/12713)) ([ba7789b](https://github.com/sanity-io/sanity/commit/ba7789b929c72ec73945f35b375556beddaa50c2))
* **core:** show json diffs for missing fields, skip _system field ([#12744](https://github.com/sanity-io/sanity/issues/12744)) ([57ebcca](https://github.com/sanity-io/sanity/commit/57ebcca7be5578348a876dfa176a96b17e683f92))
* **core:** throw on missing projectId/dataset in getOperationStoreKey ([#12609](https://github.com/sanity-io/sanity/issues/12609)) ([583bcce](https://github.com/sanity-io/sanity/commit/583bccea9cb3c7e0d5a85feee9220e7030076705))
* **diff:** deduplicate repeated inline diff segments in Portable Text ([#12675](https://github.com/sanity-io/sanity/issues/12675)) ([26c140f](https://github.com/sanity-io/sanity/commit/26c140f22db79c3e0f23f8b56627123427658e38))
* **docs:** code of conduct path in contributing file ([#12740](https://github.com/sanity-io/sanity/issues/12740)) ([fc5f9fc](https://github.com/sanity-io/sanity/commit/fc5f9fc2a9431fc97522783381d00b31485cb986))
* **e2e:** bypass navbar pointer-event interception in reference autocomplete ([#12717](https://github.com/sanity-io/sanity/issues/12717)) ([e354416](https://github.com/sanity-io/sanity/commit/e354416bbeca16cf71ae866ba0ae1b5d2321abac))
* **e2e:** stabilize custom release actions E2E test ([#12694](https://github.com/sanity-io/sanity/issues/12694)) ([4f5ee31](https://github.com/sanity-io/sanity/commit/4f5ee31672234ac765ccd1987b931a56ef9af38d))
* **e2e:** stabilize page.goto wrapper for Firefox CI load ([#12712](https://github.com/sanity-io/sanity/issues/12712)) ([164332d](https://github.com/sanity-io/sanity/commit/164332d8ce8224ceb3c9a20284d06b6f077c0cc9))
* **feedback:** associate labels with HTML form fields ([#12746](https://github.com/sanity-io/sanity/issues/12746)) ([d08b8ee](https://github.com/sanity-io/sanity/commit/d08b8eea7ac0c2f068742bb95fa1037e23a45058))
* **form:** maintain select button position with disableNew on image fields ([#12683](https://github.com/sanity-io/sanity/issues/12683)) ([91ebac8](https://github.com/sanity-io/sanity/commit/91ebac8244cc0f92a36c32d3c7c046833da4d236))
* **form:** prevent scroll jump when opening field overflow menu ([#12629](https://github.com/sanity-io/sanity/issues/12629)) ([1ce6320](https://github.com/sanity-io/sanity/commit/1ce6320cbd124ca51d245e7739802f52db6db4fd))
* issue when reverting to revisions in live edits ([#12729](https://github.com/sanity-io/sanity/issues/12729)) ([e0c829f](https://github.com/sanity-io/sanity/commit/e0c829f35013ca75724234f01c2c5896b609b8c3))
* **releases:** add empty state for cardinality-one releases with no documents ([#12687](https://github.com/sanity-io/sanity/issues/12687)) ([379906f](https://github.com/sanity-io/sanity/commit/379906f8c4c82de161514af20006ef2413027900))
* **releases:** improve activity panel UX consistency ([#12686](https://github.com/sanity-io/sanity/issues/12686)) ([5b9cd5d](https://github.com/sanity-io/sanity/commit/5b9cd5d70726fb8e557609e8a67bea082f52374e))
* remove underline from openInNewTabIcon menu item for refs ([#12724](https://github.com/sanity-io/sanity/issues/12724)) ([eb3ca24](https://github.com/sanity-io/sanity/commit/eb3ca24f04062ffc09415ff1dc8ce307956c6077))
* **studio:** hide user menu on mobile in dashboard mode ([#12684](https://github.com/sanity-io/sanity/issues/12684)) ([e51fee8](https://github.com/sanity-io/sanity/commit/e51fee8a1ab7156ae8acdae168538d8d5462c441))
* **test:** disable console intercept to prevent worker teardown races ([#12716](https://github.com/sanity-io/sanity/issues/12716)) ([032532d](https://github.com/sanity-io/sanity/commit/032532d49baf19befc6bdaa810fd7ffcb1bc3517))
## [5.22.0](https://github.com/sanity-io/sanity/compare/v5.21.0...v5.22.0) (2026-04-22)

### Features

* **asset-sources:** add persistence key for Media Library plugin ([#12670](https://github.com/sanity-io/sanity/issues/12670)) ([311ac2d](https://github.com/sanity-io/sanity/commit/311ac2d6152be390a424c88860c9f9cb6647b9e3))
* **config:** add hidden property to workspace configuration ([#12599](https://github.com/sanity-io/sanity/issues/12599)) ([41c0f27](https://github.com/sanity-io/sanity/commit/41c0f2713367ee22181937cc9ff89d67b6473d3e))
* **telemetry:** add Studio Auth Ready + Studio Ready timing events ([#12707](https://github.com/sanity-io/sanity/issues/12707)) ([f3ba538](https://github.com/sanity-io/sanity/commit/f3ba53867293b091770f42487b6774721d0fc589))

### Bug Fixes

* **auth:** make logout method return promise in auth store types ([#12690](https://github.com/sanity-io/sanity/issues/12690)) ([a45e005](https://github.com/sanity-io/sanity/commit/a45e005a92f26631654de6d16c8ce1a3ff61ab5e))
* **ci:** add auth store e2e tests ([#12647](https://github.com/sanity-io/sanity/issues/12647)) ([9229abc](https://github.com/sanity-io/sanity/commit/9229abc562bd314d692e92b54f82f024d9e86026))
* **ci:** add auth store unit tests ([#12646](https://github.com/sanity-io/sanity/issues/12646)) ([0ab91e8](https://github.com/sanity-io/sanity/commit/0ab91e811ef4658da7d3c3a81b3b7030db258844))
* **ci:** exclude markdown files from v8 coverage ([#12680](https://github.com/sanity-io/sanity/issues/12680)) ([047297d](https://github.com/sanity-io/sanity/commit/047297dd60f7ff341a3f3aef198374a58577c443))
* **ci:** use default lint output format for reliable error visibility ([#12696](https://github.com/sanity-io/sanity/issues/12696)) ([e53903b](https://github.com/sanity-io/sanity/commit/e53903b7c8d0ab58207f3e3c72a3321a23d7319b))
* **deps:** update dependency @sanity/cli to ^6.4.0 ([#12727](https://github.com/sanity-io/sanity/issues/12727)) ([b7bd438](https://github.com/sanity-io/sanity/commit/b7bd438ababd6ef8936705bddc42b7441375894f))
* **e2e:** stabilize validation and vision test race conditions ([9060f82](https://github.com/sanity-io/sanity/commit/9060f828067d2d629fa6404b6190fd0d8cad286e))
* **form:** support programmatic focus with inline changes enabled ([#12673](https://github.com/sanity-io/sanity/issues/12673)) ([cf9ce7d](https://github.com/sanity-io/sanity/commit/cf9ce7dca68b7fbaa618e2397543a4c622f69a33))
* positioning of reference input lists in documents (and modals / dialogs / popovers) ([#12721](https://github.com/sanity-io/sanity/issues/12721)) ([14f7b82](https://github.com/sanity-io/sanity/commit/14f7b82b7c374013f6342867a52b9345b6ae856c))
* **preview:** reduce redundant fetches in document preview observers ([#12624](https://github.com/sanity-io/sanity/issues/12624)) ([dd438bd](https://github.com/sanity-io/sanity/commit/dd438bd63c3d3b1132d2c8c82e322923cc792855))
* **sanity:** cancel fetch response bodies to prevent connection blocking ([#12681](https://github.com/sanity-io/sanity/issues/12681)) ([af813e7](https://github.com/sanity-io/sanity/commit/af813e7d4253db21c65a573e4c4bd3bb870216bb))
* **sanity:** handle groq2024 searches that sort on child paths and complex GROQ expressions ([755a6a5](https://github.com/sanity-io/sanity/commit/755a6a5382b0d45009ae844b0a7427bbab251f8c))
* **sanity:** published id incorrectly supplied to `DivergencesProvider` as subject id ([8910e18](https://github.com/sanity-io/sanity/commit/8910e18661aa797a6a1c53f474c151aa6393907f))
* **sanity:** stale form context after switching document versions ([8b50bc8](https://github.com/sanity-io/sanity/commit/8b50bc82ced44552c7c8d061c41e1f6093a2fe13))
* **sanity:** use `@sanity/uuid` to produce feedback session id ([5c9a767](https://github.com/sanity-io/sanity/commit/5c9a767aff3efd65df2e73a069f98ad4c864ac83))
* **studio:** stop eagerly fetching auth for all workspaces at the start ([#12704](https://github.com/sanity-io/sanity/issues/12704)) ([f131c92](https://github.com/sanity-io/sanity/commit/f131c92b40fd35c1e77667eab7dadcdba1ec2671))
* **types:** correct BlockRule value type from any[] to PortableTextBlock ([#12509](https://github.com/sanity-io/sanity/issues/12509)) ([3ca5e31](https://github.com/sanity-io/sanity/commit/3ca5e310a3bb2b8d1a8c5f8e4680e2c7f9dd6e22))
## [5.21.0](https://github.com/sanity-io/sanity/compare/v5.20.0...v5.21.0) (2026-04-15)

### Features

* **sanity:** add `onActiveChanged` and `onTargetDocumentsChanged` hooks to diff view state ([a053bb4](https://github.com/sanity-io/sanity/commit/a053bb43432e601e37bafa77fa62d7652018d215))
* **sanity:** add mutation performance and document rebase telemetry ([#12634](https://github.com/sanity-io/sanity/issues/12634)) ([70bed9c](https://github.com/sanity-io/sanity/commit/70bed9c86204677e945d47e0a88b178b37b6e4a7))
* **sanity:** allow form gutter to be switched on or off for individual subtrees ([d4e97c1](https://github.com/sanity-io/sanity/commit/d4e97c1afe5e76dd035e81144812b484d9dedccf))
* **sanity:** do not override divergence enabled state in nested `DocumentPaneProvider` ([c3bdf2a](https://github.com/sanity-io/sanity/commit/c3bdf2a01055d9b189b772fb99a27024afca9e3e))
* **vision:** groq syntax highlighting ([#12594](https://github.com/sanity-io/sanity/issues/12594)) ([95a1dce](https://github.com/sanity-io/sanity/commit/95a1dcee4f388be8c5d6212d118986e1e1742abc))

### Bug Fixes

* **deps:** update dependency @sanity/cli to ^6.3.2 ([#12650](https://github.com/sanity-io/sanity/issues/12650)) ([6f31852](https://github.com/sanity-io/sanity/commit/6f318527caf37a722d0c936b5a3addc7953701dd))
* **deps:** update dependency @sanity/client to ^7.20.0 ([#12614](https://github.com/sanity-io/sanity/issues/12614)) ([578f305](https://github.com/sanity-io/sanity/commit/578f30555a589b38a555ef73310fff14590a36fb))
* **deps:** update dependency @sanity/client to ^7.21.0 ([#12631](https://github.com/sanity-io/sanity/issues/12631)) ([28033ef](https://github.com/sanity-io/sanity/commit/28033ef1e15b8ea37061023cc49301f1fd25bd40))
* **deps:** update dependency @sanity/preview-url-secret to ^4.0.5 ([#12648](https://github.com/sanity-io/sanity/issues/12648)) ([7e432c9](https://github.com/sanity-io/sanity/commit/7e432c9e5eab8dbc66345bfc19853275d94a4f74))
* **deps:** Update portabletext ([#12622](https://github.com/sanity-io/sanity/issues/12622)) ([e48cf96](https://github.com/sanity-io/sanity/commit/e48cf963fe142660a13c8846569dc6de00a6c412))
* **document:** resolving copying document id on live edit schema type ([#12604](https://github.com/sanity-io/sanity/issues/12604)) ([9b87ed1](https://github.com/sanity-io/sanity/commit/9b87ed11cdd70d88add0fcd4c5d6ec9d424ae3b4))
* **form:** handle periods in array item keys when parsing paths ([#12110](https://github.com/sanity-io/sanity/issues/12110)) ([f295c2c](https://github.com/sanity-io/sanity/commit/f295c2c362316fced7ac60065f23ca48e1109fa0))
* **form:** position reference autocomplete popovers in portaled dialogs ([#12633](https://github.com/sanity-io/sanity/issues/12633)) ([e835897](https://github.com/sanity-io/sanity/commit/e8358978231f9c6b53ce2ed1833f26ffc4f7a60d))
* **i18n:** graceful fallback for invalid locale component tags in Translate ([#12630](https://github.com/sanity-io/sanity/issues/12630)) ([c6fd864](https://github.com/sanity-io/sanity/commit/c6fd86491b485c6ea856a18b55c88a69933bf0d8))
* **releases:** preserve search input focus when filtering yields no results ([#12608](https://github.com/sanity-io/sanity/issues/12608)) ([a758cbe](https://github.com/sanity-io/sanity/commit/a758cbe6b9be0fd59ffb8780f69dd7699383466f))
* **releases:** resolving issues with navigation between scheduled drafts and releases ([#12602](https://github.com/sanity-io/sanity/issues/12602)) ([6d3855c](https://github.com/sanity-io/sanity/commit/6d3855c13f605358427ca7655f67221cf57bc543))
* **sanity:** scope popover modal focus trapping to owner pane ([c91a0e3](https://github.com/sanity-io/sanity/commit/c91a0e3569046c23853af328af28459e1d2efd2a))
* **sanity:** support runtime staging flag for auto-updating deploys ([#12563](https://github.com/sanity-io/sanity/issues/12563)) ([61cc6a1](https://github.com/sanity-io/sanity/commit/61cc6a162ab0b8ca23b2c60e34f5fc1a1a709230))
* **sanity:** switch off divergences for entire inspector subtree ([6105bbf](https://github.com/sanity-io/sanity/commit/6105bbf9e4597f14c132141e66729e7cdafe7f61))
* **sanity:** use "added" and "removed" diffs in divergence inspector ([58c0803](https://github.com/sanity-io/sanity/commit/58c0803d1af703f43324b04672223f6319d3bde0))
* **schema:** convert missing descriptor properties and expand test coverage ([#12607](https://github.com/sanity-io/sanity/issues/12607)) ([b89b88f](https://github.com/sanity-io/sanity/commit/b89b88f0a8e46914f967da43ae5d6ff7d8d91792))
* **schema:** support extracting object type without fields ([#12605](https://github.com/sanity-io/sanity/issues/12605)) ([ea79806](https://github.com/sanity-io/sanity/commit/ea7980663fcdb60b8457118bcb35486b60a7307e))
* **structure:** allow text selection in validation panel error cards ([#12611](https://github.com/sanity-io/sanity/issues/12611)) ([b572c65](https://github.com/sanity-io/sanity/commit/b572c65379f13863ca9b509af99e46fa2b190a54))
* **structure:** always show plus icon in pane header create button ([#12600](https://github.com/sanity-io/sanity/issues/12600)) ([8283f97](https://github.com/sanity-io/sanity/commit/8283f9702de36172d58a660728fea9080b15491a))
* **structure:** incoming references inspector show loading state ([#12596](https://github.com/sanity-io/sanity/issues/12596)) ([f4d13bb](https://github.com/sanity-io/sanity/commit/f4d13bbbb2c609911fe89ca09204019977070440))
* **structure:** support array index access in custom sort orderings ([#12591](https://github.com/sanity-io/sanity/issues/12591)) ([2aba601](https://github.com/sanity-io/sanity/commit/2aba6014362eb95598bdc5b129def58a375d90b6))
* **structure:** validate persisted sort order against schema before applying ([#12589](https://github.com/sanity-io/sanity/issues/12589)) ([8c0b013](https://github.com/sanity-io/sanity/commit/8c0b013d36b5cf4daad07a61db1ab667d31041d9))
## [5.20.0](https://github.com/sanity-io/sanity/compare/v5.19.0...v5.20.0) (2026-04-07)

### Features

* **core:** adds useProjectOrganizationData hook ([#12539](https://github.com/sanity-io/sanity/issues/12539)) ([f180ebf](https://github.com/sanity-io/sanity/commit/f180ebfc15cdfa4b582cd8a8a8ec1fd4c6d58942))
* **test-studio:** add example array with no `ArrayFunctions` ([4da66bc](https://github.com/sanity-io/sanity/commit/4da66bcb228c87961caf9097e660c44cd8dd7ca6))

### Bug Fixes

* **form:** add deeply nested array preview types and integrate into schema ([#12489](https://github.com/sanity-io/sanity/issues/12489)) ([35af7f5](https://github.com/sanity-io/sanity/commit/35af7f5669f3acd86360f99ca268046b2f82e1fd))
* **sanity:** add missing perspective when calling `observeDocumentTypeFromId` for references ([80e57e9](https://github.com/sanity-io/sanity/commit/80e57e96f82e6aea329785ca1749dfe0ee791a7f))
* **sanity:** array input with no `ArrayFunctions` vanishing after pane expansion ([d7c56cd](https://github.com/sanity-io/sanity/commit/d7c56cd693fcc72fe15ccd2ea0dc25b8273c8d3b))
* **sanity:** inline comment input re-animate on every value change ([fa34c76](https://github.com/sanity-io/sanity/commit/fa34c76df4342e5292799297c7debd66f3ab0f7a))
* **types:** preserve type autocomplete for defineField inside defineType ([#12576](https://github.com/sanity-io/sanity/issues/12576)) ([d566c31](https://github.com/sanity-io/sanity/commit/d566c31254a4d1d13d905eff0912be445ed69ac6))
## [5.19.0](https://github.com/sanity-io/sanity/compare/v5.18.0...v5.19.0) (2026-04-01)

### Features

* add feedbackDialog and sendFeedback methods  ([#12497](https://github.com/sanity-io/sanity/issues/12497)) ([0477e25](https://github.com/sanity-io/sanity/commit/0477e2527979552a7949d441ee95318b8e807e37))
* **sanity:** tag version creation request during release duplication ([5b90d9a](https://github.com/sanity-io/sanity/commit/5b90d9a72eda977f390002f8e64e65fdb73015fb))
* **telemetry:** track auth store timings ([#12529](https://github.com/sanity-io/sanity/issues/12529)) ([468ff0b](https://github.com/sanity-io/sanity/commit/468ff0bc547f5eab8e080f903e2f101c02f5ecac))

### Bug Fixes

* **auth:** return stats from handleCallbackResult ([#12522](https://github.com/sanity-io/sanity/issues/12522)) ([9d4bd08](https://github.com/sanity-io/sanity/commit/9d4bd08efc477db2b43ae88071ed3d23798574d7))
* **core:** prevent PointerOverlayDiv from blocking clicks on initial render in CommandList ([#12480](https://github.com/sanity-io/sanity/issues/12480)) ([9ca91b5](https://github.com/sanity-io/sanity/commit/9ca91b5e53c6f6d6716f2076fc18124460ed9faf))
* **core:** prevent task form operations from leaking into the main workspace store ([#12523](https://github.com/sanity-io/sanity/issues/12523)) ([5439954](https://github.com/sanity-io/sanity/commit/54399547923c650ee256a2c93fbaec029f39c25c))
* **core:** publishing anonymous versions  ([#12514](https://github.com/sanity-io/sanity/issues/12514)) ([a1c9e4b](https://github.com/sanity-io/sanity/commit/a1c9e4b8bd9cd93ab2b276f9a642aad31b65e92c))
* **deps:** bump misc sanity packages ([#12470](https://github.com/sanity-io/sanity/issues/12470)) ([5c56d11](https://github.com/sanity-io/sanity/commit/5c56d11297184275ebd874a47955c3a506d29602))
* **deps:** update [@portabletext](https://github.com/portabletext) packages to latest versions ([#12538](https://github.com/sanity-io/sanity/issues/12538)) ([6095f0d](https://github.com/sanity-io/sanity/commit/6095f0d2a05615e986c89914bef071bec1eda77f))
* **deps:** update @sanity/cli to v6.3.0 ([#12537](https://github.com/sanity-io/sanity/issues/12537)) ([1976167](https://github.com/sanity-io/sanity/commit/19761674059e9d977c8bc80f66aab26381c95fb9))
* **deps:** update @sanity/cli to v6.3.1 ([#12546](https://github.com/sanity-io/sanity/issues/12546)) ([27690b4](https://github.com/sanity-io/sanity/commit/27690b458c5dda5589d1b99a4e09e0631315a6e9))
* pasting a document into a schema with read-only fields will exclude those fields from paste ([#12488](https://github.com/sanity-io/sanity/issues/12488)) ([500e413](https://github.com/sanity-io/sanity/commit/500e41315c1c792c0235a3f12e6b4450bc504c83))
* **release-notes:** unset releaseAutomation before publishing content release ([#12505](https://github.com/sanity-io/sanity/issues/12505)) ([3643a20](https://github.com/sanity-io/sanity/commit/3643a207ca7eeae788c8d90d1ddf9dcbb377c94c))
* **sanity:** log deprecation warning once ([#12526](https://github.com/sanity-io/sanity/issues/12526)) ([abc296d](https://github.com/sanity-io/sanity/commit/abc296dc90d7ec7d9218248c70850eec0ec0ec4c))
* show initial value template icons in new document pickers ([#12508](https://github.com/sanity-io/sanity/issues/12508)) ([990a3c4](https://github.com/sanity-io/sanity/commit/990a3c4a90e99747c081af6f4689a035b7437e68))
* **structure:** add empty state to incoming refs inspector ([#12524](https://github.com/sanity-io/sanity/issues/12524)) ([0add49d](https://github.com/sanity-io/sanity/commit/0add49d8583112ae7b3c4bc28f9bd20fbff01e23))
* **validation:** allow relative URLs when scheme excludes http ([#12486](https://github.com/sanity-io/sanity/issues/12486)) ([d5c2b1c](https://github.com/sanity-io/sanity/commit/d5c2b1ca31014526cf1178c34443879131bd9452))

## [5.18.0](https://github.com/sanity-io/sanity/compare/v5.17.1...v5.18.0) (2026-03-24)

### Features

* **core:** add support for pre-auth telemetry event buffering ([#12469](https://github.com/sanity-io/sanity/issues/12469)) ([3e65551](https://github.com/sanity-io/sanity/commit/3e655518f4d17da8c6c9947673e526594c83528a)) by Bjørge Næss (bjoerge@gmail.com)

### Bug Fixes

* **auth:** workaround Next.js replaceState bug ([#12498](https://github.com/sanity-io/sanity/issues/12498)) ([00644f5](https://github.com/sanity-io/sanity/commit/00644f5a36b4b40acca63d1e42d4d19f39d932f4)) by Bjørge Næss (bjoerge@gmail.com)
* **core:** deprecate `useTimeLineStore`,  use events store to get deleted document ([#12481](https://github.com/sanity-io/sanity/issues/12481)) ([9e36cda](https://github.com/sanity-io/sanity/commit/9e36cda2a41944c198ada537378f8600149e2a18)) by Pedro Bonamin (46196328+pedrobonamin@users.noreply.github.com)
* **core:** fix false positive Node.js runtime detection in Next.js ([#12490](https://github.com/sanity-io/sanity/issues/12490)) ([29239c3](https://github.com/sanity-io/sanity/commit/29239c35943657761a58e9026692a2bc8ab59013)) by Bjørge Næss (bjoerge@gmail.com)
* **core:** getDocumentAtRevision prefer revision match ([#12495](https://github.com/sanity-io/sanity/issues/12495)) ([e65a28e](https://github.com/sanity-io/sanity/commit/e65a28e4f5043b73a970fec064ceead7c6c98d25)) by Pedro Bonamin (46196328+pedrobonamin@users.noreply.github.com)
* **core:** prevent crash when group.members is null ([#12463](https://github.com/sanity-io/sanity/issues/12463)) ([e2f5c21](https://github.com/sanity-io/sanity/commit/e2f5c2156e668c0b9553d09deffb96d3aaa41cf5)) by Lokesh Tiwari (120388284+TiwariLokesh@users.noreply.github.com)
* **deps:** update dependency @sanity/cli to ^6.1.8 ([#12457](https://github.com/sanity-io/sanity/issues/12457)) ([4cfc7ac](https://github.com/sanity-io/sanity/commit/4cfc7ac9beb52b762751cb04afa02d1e6fbc4830)) by renovate[bot] (29139614+renovate[bot]@users.noreply.github.com)
* **deps:** update dependency @sanity/cli to ^6.2.0 ([#12474](https://github.com/sanity-io/sanity/issues/12474)) ([3ef4201](https://github.com/sanity-io/sanity/commit/3ef420188e2b7cd8c1961a2fb6d0e8147b136e74)) by renovate[bot] (29139614+renovate[bot]@users.noreply.github.com)
* **deps:** update dependency @sanity/cli to ^6.2.1 ([#12503](https://github.com/sanity-io/sanity/issues/12503)) ([276b1d0](https://github.com/sanity-io/sanity/commit/276b1d08eb0b093ac9b2fbe3341ed4e6a2c6fed4)) by renovate[bot] (29139614+renovate[bot]@users.noreply.github.com)
* **form:** pass selectedAssets to asset sources ([#12479](https://github.com/sanity-io/sanity/issues/12479)) ([eb77f48](https://github.com/sanity-io/sanity/commit/eb77f48a9ce28a7146826b58ffec3c2699b716eb)) by Per-Kristian Nordnes (per.kristian.nordnes@gmail.com)
* **form:** unsubscribe dataset uploader streams on abort ([#12500](https://github.com/sanity-io/sanity/issues/12500)) ([c886920](https://github.com/sanity-io/sanity/commit/c886920863d10a57ef21846d36c4ea4177e9b88c)) by Per-Kristian Nordnes (per.kristian.nordnes@gmail.com)
* **sanity:** add missing `DivergencesProvider` to task form ([9695374](https://github.com/sanity-io/sanity/commit/96953742cf68c7d2aafcd70c32ef9c9dff209359)) by Ash (ash@sanity.io)
* virtualization issues using the dialog and renderDefaults ([#12398](https://github.com/sanity-io/sanity/issues/12398)) ([b5c0733](https://github.com/sanity-io/sanity/commit/b5c0733a01d9d1b115b0c0e659cda4efe11d2c47)) by RitaDias (rita@sanity.io)

## [5.17.1](https://github.com/sanity-io/sanity/compare/v5.17.0...v5.17.1) (2026-03-17)

### Bug Fixes

* incorrect lodash-es import ([#12444](https://github.com/sanity-io/sanity/issues/12444)) ([c89b7bf](https://github.com/sanity-io/sanity/commit/c89b7bfc5d703001acf447267e1be893ec7de6b0)) by Espen Hovlandsdal (espen@hovlandsdal.com)

## [5.17.0](https://github.com/sanity-io/sanity/compare/v5.16.0...v5.17.0) (2026-03-17)

### Features

* **sanity:** add `isArrayOfStringsSchemaType` type guard ([fd7e777](https://github.com/sanity-io/sanity/commit/fd7e777ee9ccb9ac3620e4e58b06c23ebbc5cc9f)) by Ash (ash@sanity.io)
* **sanity:** add `path` property to field members ([544500e](https://github.com/sanity-io/sanity/commit/544500ee19b64be96ea94d61ceef0fac1d1e5323)) by Ash (ash@sanity.io)
* **sanity:** add `readOnly` property to field members ([e84b477](https://github.com/sanity-io/sanity/commit/e84b477c82fa7c3239c8b9f3a353c1a597d62ca3)) by Ash (ash@sanity.io)
* **sanity:** add `schemaType` property to field members ([ab423ed](https://github.com/sanity-io/sanity/commit/ab423edf0e2fd39dc1f0e9bdd181c78b5955fab7)) by Ash (ash@sanity.io)
* **sanity:** add collated divergences exports ([2ea9d73](https://github.com/sanity-io/sanity/commit/2ea9d73136b4bd7c8e836550e658bcc91be999da)) by Ash (ash@sanity.io)
* **sanity:** add CSS anchor names to inputs ([05dc683](https://github.com/sanity-io/sanity/commit/05dc683c3b153326c92290e78c8fe163a21cc9cd)) by Ash (ash@sanity.io)
* **sanity:** divergence reporting, inspection, and resolution UI ([52895b3](https://github.com/sanity-io/sanity/commit/52895b364fabc1fdc049fa33e8e341c8049c5a79)) by Ash (ash@sanity.io)
* **sanity:** export divergence types ([f46aae6](https://github.com/sanity-io/sanity/commit/f46aae64e5a3fea557b48258e224470fe2fedf60)) by Ash (ash@sanity.io)
* **sanity:** functions for navigating divergences in the context of a schema type ([d42f2a6](https://github.com/sanity-io/sanity/commit/d42f2a652fb61e3f4466dabeb2bbc97ad1ce3ee8)) by Ash (ash@sanity.io)
* **sanity:** include document id in divergence resolution marker ([bb3d45a](https://github.com/sanity-io/sanity/commit/bb3d45aed75c988477f309b276f1046a2d9c8d30)) by Ash (ash@sanity.io)
* **sanity:** move `emptyValuesByType` and export it ([0a594e8](https://github.com/sanity-io/sanity/commit/0a594e85539caa14c744ed5c4ad8d0d66dbb4605)) by Ash (ash@sanity.io)
* **sanity:** move divergence metadata to `_systemDivergences` field ([3bdcf81](https://github.com/sanity-io/sanity/commit/3bdcf819b1c74c9ef39fb6d94448787afd472969)) by Ash (ash@sanity.io)
* **sanity:** omit divergences in unkeyed objects ([3fdbca8](https://github.com/sanity-io/sanity/commit/3fdbca81d61f061709e51f7f5fad5fa233d509c0)) by Ash (ash@sanity.io)
* **sanity:** patch creators for acting on divergences ([08a7c7b](https://github.com/sanity-io/sanity/commit/08a7c7b589df626c3039a0f99e6e11faa0e54bc5)) by Ash (ash@sanity.io)
* **sanity:** when collating divergences, accept `undefined` ids, and add `upstreamId` to result ([d3d178c](https://github.com/sanity-io/sanity/commit/d3d178c276c5b569354f2182b5273da199c0a669)) by Ash (ash@sanity.io)
* **schema:** add ability to control undefined/null sorting ([#12367](https://github.com/sanity-io/sanity/issues/12367)) ([d5f6875](https://github.com/sanity-io/sanity/commit/d5f6875ffdc01d146f4cb35142ea39c558d9fbf4)) by Bjørge Næss (bjoerge@gmail.com)
* **test-studio:** switch on Advanced Version Control ([042b8ee](https://github.com/sanity-io/sanity/commit/042b8ee3eb558eab6d35945f6b2127efd81ac9af)) by Ash (ash@sanity.io)

### Bug Fixes

* **core:** make tags input wider, fixes firefox crop issue ([#12438](https://github.com/sanity-io/sanity/issues/12438)) ([3acbd9a](https://github.com/sanity-io/sanity/commit/3acbd9a452c721c01a629f15eeb534696f2e6639)) by Pedro Bonamin (46196328+pedrobonamin@users.noreply.github.com)
* fix issue with Calendar on typing ([#12399](https://github.com/sanity-io/sanity/issues/12399)) ([b58159b](https://github.com/sanity-io/sanity/commit/b58159bb701d0a85f9bd2502257df1d5c49fc521)) by RitaDias (rita@sanity.io)
* **form:** filter asset sources by upload capability in file upload target ([#12434](https://github.com/sanity-io/sanity/issues/12434)) ([083bfc7](https://github.com/sanity-io/sanity/commit/083bfc7a5767eea8dbdebbf4d41ab09252bc6e39)) by Per-Kristian Nordnes (per.kristian.nordnes@gmail.com)
* **sanity:** do not emit divergence navigator context if not switched on ([3477476](https://github.com/sanity-io/sanity/commit/34774763252af93aa0090d885a0a652c9fcb1f6f)) by Ash (ash@sanity.io)
* **sanity:** excessive recomputing based on `formState` ([26cff4f](https://github.com/sanity-io/sanity/commit/26cff4f77a3ba9dd04deb3023439d85f91d56e0c)) by Ash (ash@sanity.io)
* **sanity:** expose object path segment directly ([2182019](https://github.com/sanity-io/sanity/commit/218201910eda6abeb9fe7a948f9bef394763e226)) by Ash (ash@sanity.io)
* **sanity:** loosen `@sanity/types` workspace version constraint ([3534755](https://github.com/sanity-io/sanity/commit/3534755c28fc94fdd944fde61acdf2c4c832b529)) by Ash (ash@sanity.io)
* **sanity:** remove `@sanity/types` workspace override ([c978cca](https://github.com/sanity-io/sanity/commit/c978cca75a4bb8fdae84ddcbdfd772be53fd817e)) by Ash (ash@sanity.io)
* **studio:** check whether inserted array item present in subject version ([1a73760](https://github.com/sanity-io/sanity/commit/1a73760a998fc8f09ced7b60fa4bf81e8297a9ef)) by Ash (ash@sanity.io)

## [5.16.0](https://github.com/sanity-io/sanity/compare/v5.15.0...v5.16.0) (2026-03-14)

### Features

* **sanity:** add `introspectSchema` ([92f7c72](https://github.com/sanity-io/sanity/commit/92f7c729f5fefb5386676ee8b2937839e002a1c9)) by Ash (ash@sanity.io)
* **sanity:** cache recent shared transactions ([c4f26d4](https://github.com/sanity-io/sanity/commit/c4f26d48ffb2bf58647bc42e81141be34bd7154b)) by Ash (ash@sanity.io)
* update telegram recipe function ([#10721](https://github.com/sanity-io/sanity/issues/10721)) ([2802934](https://github.com/sanity-io/sanity/commit/280293431b343a7c57222066d02444e79599c37b)) by Ken Jones (ken@sanity.io)

### Bug Fixes

* **core:** forward search & hash params when redirecting to a workspace ([#12378](https://github.com/sanity-io/sanity/issues/12378)) ([f409139](https://github.com/sanity-io/sanity/commit/f40913909976b93f35e288b1da16fefb7fa9da7a)) by Josh (37798644+joshuaellis@users.noreply.github.com)
* **deps:** update dependency @sanity/bifur-client to v1 ([#12386](https://github.com/sanity-io/sanity/issues/12386)) ([a2ebd5d](https://github.com/sanity-io/sanity/commit/a2ebd5d51900b3924e7bc73a87f35388101fc349)) by renovate[bot] (29139614+renovate[bot]@users.noreply.github.com)
* **deps:** update dependency @sanity/cli to ^6.1.3 ([#12405](https://github.com/sanity-io/sanity/issues/12405)) ([0a995b4](https://github.com/sanity-io/sanity/commit/0a995b41bcc1cd6f3243e90d24f1bc8a182cbcf0)) by renovate[bot] (29139614+renovate[bot]@users.noreply.github.com)
* **deps:** update dependency @sanity/cli to ^6.1.4 ([#12414](https://github.com/sanity-io/sanity/issues/12414)) ([b60724f](https://github.com/sanity-io/sanity/commit/b60724f257766cd1661f2d1501eb12605bf6462d)) by renovate[bot] (29139614+renovate[bot]@users.noreply.github.com)
* **deps:** update dependency @sanity/cli to ^6.1.5 ([#12417](https://github.com/sanity-io/sanity/issues/12417)) ([4a5f72a](https://github.com/sanity-io/sanity/commit/4a5f72a8c72f5acb465bfeee836c482d304e3921)) by Espen Hovlandsdal (espen@hovlandsdal.com)
* **deps:** update dependency @sanity/client to ^7.17.0 ([#12381](https://github.com/sanity-io/sanity/issues/12381)) ([cf3e972](https://github.com/sanity-io/sanity/commit/cf3e972d1dc0d12cc99cb665ee971675b691a3bf)) by renovate[bot] (29139614+renovate[bot]@users.noreply.github.com)
* **deps:** update dependency groq-js to ^1.29.0 ([#12384](https://github.com/sanity-io/sanity/issues/12384)) ([d230b6a](https://github.com/sanity-io/sanity/commit/d230b6aeaadccd58befd53d776ad2935d32f63f8)) by renovate[bot] (29139614+renovate[bot]@users.noreply.github.com)
* prevent bare imports from appearing in random chunks ([#12390](https://github.com/sanity-io/sanity/issues/12390)) ([4c51af4](https://github.com/sanity-io/sanity/commit/4c51af4e299196e70ff3d09fdc6233ded5e219d9)) by Espen Hovlandsdal (espen@hovlandsdal.com)
* **sanity:** use project hostname for agent bundles SSE endpoint ([#12400](https://github.com/sanity-io/sanity/issues/12400)) ([ba90d60](https://github.com/sanity-io/sanity/commit/ba90d60ece9b44f2cc0077291278b758bd0d8b83)) by Rostislav Melkumyan (hello@rosti.no)
* updated i18next dependency ([#12397](https://github.com/sanity-io/sanity/issues/12397)) ([914e9a4](https://github.com/sanity-io/sanity/commit/914e9a46b02682a82e3b722a51e654e7a6b61027)) by Christian Munk-Nissen (96743881+Chrilleweb@users.noreply.github.com)

## [5.15.0](https://github.com/sanity-io/sanity/compare/v5.14.1...v5.15.0) (2026-03-12)

### Features

* upgrade to new `@sanity/cli` ([#12200](https://github.com/sanity-io/sanity/issues/12200)) ([902075d](https://github.com/sanity-io/sanity/commit/902075d3a4567223745988ab706a6009a86419b7)) by Espen Hovlandsdal (espen@hovlandsdal.com)

### Bug Fixes

* **deps:** move dev-only packages from dependencies to devDependencies ([#12383](https://github.com/sanity-io/sanity/issues/12383)) ([50e35a5](https://github.com/sanity-io/sanity/commit/50e35a5b4577f5043d090cb5f6cc1ac0fbb4ddcb)) by Binoy Patel (me@binoy.io)
* make sure that columns in formFields are aligned to the top ([#12357](https://github.com/sanity-io/sanity/issues/12357)) ([8a06dc6](https://github.com/sanity-io/sanity/commit/8a06dc619c943b52525ea24055eac8dfcef08513)) by RitaDias (rita@sanity.io)
* navigation on releases menu when in the releases plugin ([#12354](https://github.com/sanity-io/sanity/issues/12354)) ([b004d82](https://github.com/sanity-io/sanity/commit/b004d821d643d7a202eb96d404ffa5036dd757b8)) by RitaDias (rita@sanity.io)
* **portable-text:** show annotation popover on first click ([08801fa](https://github.com/sanity-io/sanity/commit/08801fad3fae6cbccb5a2cc97145a0adeda9641d)) by Christian Hamburger Grøngaard (christian.groengaard@sanity.io)
* **releases:** releases overview on mobile ([#12343](https://github.com/sanity-io/sanity/issues/12343)) ([a925f7b](https://github.com/sanity-io/sanity/commit/a925f7bff6b2503af2fe8a305a8a59ddca060a95)) by Jordan Lawrence (jordanl17@me.com)
* update function examples ([#12382](https://github.com/sanity-io/sanity/issues/12382)) ([7ec6fb0](https://github.com/sanity-io/sanity/commit/7ec6fb0221b946e14b73a4a1fbf7909dfe9eacc4)) by Simon MacDonald (simon.macdonald@gmail.com)
* upgrade `@sanity/cli` to 6.1.0 ([#12387](https://github.com/sanity-io/sanity/issues/12387)) ([d9d2619](https://github.com/sanity-io/sanity/commit/d9d2619ec734ad49e2f07283d8a286289a652267)) by Espen Hovlandsdal (espen@hovlandsdal.com)

## [5.14.1](https://github.com/sanity-io/sanity/compare/v5.14.0...v5.14.1) (2026-03-10)

### Bug Fixes

* issue with icons not showing up in dashboard ([#12364](https://github.com/sanity-io/sanity/issues/12364)) ([834e6ca](https://github.com/sanity-io/sanity/commit/834e6cabb60096a231f73f71b44c407b06699916)) by Binoy Patel (me@binoy.io)
* update rendering logic to exclude "Estimated" for archived releases and improve readability ([#12359](https://github.com/sanity-io/sanity/issues/12359)) ([12d2107](https://github.com/sanity-io/sanity/commit/12d210738c6c7d204ac1bd4b6f482135afe67f61)) by Jordan Lawrence (jordanl17@me.com)

## [5.14.0](https://github.com/sanity-io/sanity/compare/v5.13.0...v5.14.0) (2026-03-10)

### Features

* add currentUser to validation context + fix hidden issue showing the wrong value on validation ([#12221](https://github.com/sanity-io/sanity/issues/12221)) ([9db645e](https://github.com/sanity-io/sanity/commit/9db645e03f859ad6b077f2c3e6d5e45a223b6628)) by RitaDias (rita@sanity.io)
* **imagetool:** display cropped image resolution in hotspot/crop modal ([#12325](https://github.com/sanity-io/sanity/issues/12325)) ([0147f18](https://github.com/sanity-io/sanity/commit/0147f183e24db290010cec5ae8b1c886803c3063)) by Bjørge Næss (bjoerge@gmail.com)
* **releases:** add copy actions for release link, ID, and title ([#12260](https://github.com/sanity-io/sanity/issues/12260)) ([df3acf1](https://github.com/sanity-io/sanity/commit/df3acf12ca428da33e968aca1ece1b68ad620b6f)) by Jordan Lawrence (jordanl17@me.com)
* **sanity:** document editor gutter layout ([5326f8a](https://github.com/sanity-io/sanity/commit/5326f8af86d8bf299c0fc52eccd1fcf08df1f84f)) by Ash (ash@sanity.io)
* **sanity:** show agent bundles as Proposed changes and hide others ([#12329](https://github.com/sanity-io/sanity/issues/12329)) ([a321edc](https://github.com/sanity-io/sanity/commit/a321edcce169b0434b22a6a07003edb6d1dbf054)) by Rostislav Melkumyan (hello@rosti.no)
* support resumability for document editing ([#11198](https://github.com/sanity-io/sanity/issues/11198)) ([879bab8](https://github.com/sanity-io/sanity/commit/879bab88e6afa6fa8e0bd162b91004ddfd3796f2)) by Bjørge Næss (bjoerge@gmail.com)

### Bug Fixes

* add warnings when element is not valid instead of crashing studio ([#12262](https://github.com/sanity-io/sanity/issues/12262)) ([1786aca](https://github.com/sanity-io/sanity/commit/1786aca228c6364c88a0ed76b7eaad8a943fe919)) by RitaDias (rita@sanity.io)
* **cli:** use yarn up for Yarn 2+ (Berry) when auto-upgrading ([#12301](https://github.com/sanity-io/sanity/issues/12301)) ([9a6046f](https://github.com/sanity-io/sanity/commit/9a6046f67e6e7afaaa4f56d72900e1373d73e5d1)) by Eivind Hyldmo (3465788+hyldmo@users.noreply.github.com)
* **core:** make tasks params sticky ([#12362](https://github.com/sanity-io/sanity/issues/12362)) ([1684787](https://github.com/sanity-io/sanity/commit/1684787d34c0018166dd3c9a5b1f8e15f3c24e56)) by Pedro Bonamin (46196328+pedrobonamin@users.noreply.github.com)
* **core:** remove noisy hotkeys stability warning ([b30439e](https://github.com/sanity-io/sanity/commit/b30439e8cdac2dc6ba1577b09cd96e8f712573a1)) by Christian Hamburger Grøngaard (christian.groengaard@sanity.io)
* coreUi intent links need to use exact full path ([#12279](https://github.com/sanity-io/sanity/issues/12279)) ([289119a](https://github.com/sanity-io/sanity/commit/289119aa88e570e204f79d2c31b5fafae062b78d)) by Jordan Lawrence (jordanl17@me.com)
* **core:** use @portabletext/html for HTML deserialization ([608d1d4](https://github.com/sanity-io/sanity/commit/608d1d40ebf7b139a3a2f2ae4e3df0ebe6f4e4b8)) by Christian Hamburger Grøngaard (christian.groengaard@sanity.io)
* **deps:** update dependency @sanity/export to ^6.1.0 ([#12299](https://github.com/sanity-io/sanity/issues/12299)) ([aed508a](https://github.com/sanity-io/sanity/commit/aed508a383cef378ba3cae7f03aae53bcdd90ad1)) by renovate[bot] (29139614+renovate[bot]@users.noreply.github.com)
* **deps:** update dependency @sanity/import to ^4.1.3 ([#12294](https://github.com/sanity-io/sanity/issues/12294)) ([3acb03d](https://github.com/sanity-io/sanity/commit/3acb03de0fe9aab96c369c40f83dd2bef74c0b2c)) by renovate[bot] (29139614+renovate[bot]@users.noreply.github.com)
* **deps:** Update portabletext ([#12295](https://github.com/sanity-io/sanity/issues/12295)) ([152a879](https://github.com/sanity-io/sanity/commit/152a8796a409f2dadef866d14c8af35f68111b7b)) by renovate[bot] (29139614+renovate[bot]@users.noreply.github.com)
* dont use localStorage in node.js ([#12350](https://github.com/sanity-io/sanity/issues/12350)) ([3065abf](https://github.com/sanity-io/sanity/commit/3065abf2923093cef84d13f9594022e6a663f692)) by Espen Hovlandsdal (espen@hovlandsdal.com)
* issue where cross dataset reference inputs in dialog were closing dialog ([#12304](https://github.com/sanity-io/sanity/issues/12304)) ([0e38d8e](https://github.com/sanity-io/sanity/commit/0e38d8e1e6b0fb72ecfa9fe2904df20b4cc5a42e)) by RitaDias (rita@sanity.io)
* make sure that inspectors stay atop enhancedobjectdialog ([#12275](https://github.com/sanity-io/sanity/issues/12275)) ([5d2caef](https://github.com/sanity-io/sanity/commit/5d2caef021d4adae2a9bf4c143860f248bc79534)) by RitaDias (rita@sanity.io)
* render group validation for nested fields ([#12309](https://github.com/sanity-io/sanity/issues/12309)) ([5791448](https://github.com/sanity-io/sanity/commit/5791448bbd3dc8cb1db9ccc916b9c1ad7de004f8)) by Pedro Bonamin (46196328+pedrobonamin@users.noreply.github.com)
* resolving issue where multiple scrollable containers show in the releases global nav menu ([#12341](https://github.com/sanity-io/sanity/issues/12341)) ([d0efa8e](https://github.com/sanity-io/sanity/commit/d0efa8e1aca183aee421b255e2f15e697e05b625)) by Jordan Lawrence (jordanl17@me.com)
* **sanity:** `FormRow` exports snapshots ([187ccf1](https://github.com/sanity-io/sanity/commit/187ccf19fb56d2dc4a9fa0507bc5540fcd5e22bb)) by Ash (ash@sanity.io)
* **sanity:** disable delete action for agent bundle versions ([#12334](https://github.com/sanity-io/sanity/issues/12334)) ([4460698](https://github.com/sanity-io/sanity/commit/446069880842f68fa0cabd47752920eff693a10b)) by Rostislav Melkumyan (hello@rosti.no)
* **sanity:** ensure dedicated `ReferenceFieldDiff` is used when diffing cross dataset references ([#12307](https://github.com/sanity-io/sanity/issues/12307)) ([cb30c21](https://github.com/sanity-io/sanity/commit/cb30c213171cb7c2ac883bc3cfe86a249f099414)) by Ash (ash@sanity.io)
* **sanity:** fix crash when calling `operation.delete.execute()` without versions argument ([#12321](https://github.com/sanity-io/sanity/issues/12321)) ([544be50](https://github.com/sanity-io/sanity/commit/544be5099b382320d032622f8771d3320e3cb735)) by Bjørge Næss (bjoerge@gmail.com)
* **sanity:** remove SANITY_STUDIO_AGENT_API_HOST env override ([#12361](https://github.com/sanity-io/sanity/issues/12361)) ([ec150bd](https://github.com/sanity-io/sanity/commit/ec150bd597b929b64994b471f15e5c1b2d3eb3ca)) by Rostislav Melkumyan (hello@rosti.no)
* **sanity:** restore ability for `prepare()` to fallback to schema icon ([#12352](https://github.com/sanity-io/sanity/issues/12352)) ([a70a385](https://github.com/sanity-io/sanity/commit/a70a385847d747d79531ec86c6858974dd793fb9)) by Bjørge Næss (bjoerge@gmail.com)
* **tasks:** remove task specific params when closing sidebar ([#12351](https://github.com/sanity-io/sanity/issues/12351)) ([9cb4e0f](https://github.com/sanity-io/sanity/commit/9cb4e0fd5504b1d72204b5b09a6c393492317163)) by Josh (37798644+joshuaellis@users.noreply.github.com)
* unique keys in nested structures when duplicating/copying ([#12264](https://github.com/sanity-io/sanity/issues/12264)) ([2bc4630](https://github.com/sanity-io/sanity/commit/2bc463013574a6de70cc9c620326cebcdf96225c)) by Jordan Lawrence (jordanl17@me.com)

### Performance Improvements

* improvements to document pane provider (presence + move contexts) ([#12335](https://github.com/sanity-io/sanity/issues/12335)) ([93f2a10](https://github.com/sanity-io/sanity/commit/93f2a107a6783b3b937234d0917f8fea6bfe0e86)) by RitaDias (rita@sanity.io)

## [5.13.0](https://github.com/sanity-io/sanity/compare/v5.12.0...v5.13.0) (2026-03-03)

### Features

* add references preview to unknown fields ([#12254](https://github.com/sanity-io/sanity/issues/12254)) ([a8d512d](https://github.com/sanity-io/sanity/commit/a8d512d727c2a207347e7c12a3380526241e0015)) by Pedro Bonamin (46196328+pedrobonamin@users.noreply.github.com)
* **arrays:** disability ability to add further items when at validation max limit ([#12127](https://github.com/sanity-io/sanity/issues/12127)) ([0e037a1](https://github.com/sanity-io/sanity/commit/0e037a16a03ae2fed904fcfdd032b2e66f52e8da)) by Jordan Lawrence (jordanl17@me.com)
* **cli:** upgrade blueprints doctor and plan ([#12258](https://github.com/sanity-io/sanity/issues/12258)) ([64d162e](https://github.com/sanity-io/sanity/commit/64d162ee2832b4ef2ee72779c8c390a44f9cfbde)) by Taylor Beseda (tbeseda@gmail.com)
* **presentation:** add icon and showHref to DocumentLocation ([#12048](https://github.com/sanity-io/sanity/issues/12048)) ([74bb885](https://github.com/sanity-io/sanity/commit/74bb8853b2f3c2bf6d61577235411dd0a26812f5)) by Sam Hemingway (65196819+SamHemingway@users.noreply.github.com)
* primitive types accept grid as options but didn't show the grid, now it does ([#12263](https://github.com/sanity-io/sanity/issues/12263)) ([383e06e](https://github.com/sanity-io/sanity/commit/383e06eb6074a30e06750e52abeb394b45fb224e)) by RitaDias (rita@sanity.io)
* **releases:** implement release not found handling and UI updates ([#12236](https://github.com/sanity-io/sanity/issues/12236)) ([633ca45](https://github.com/sanity-io/sanity/commit/633ca45e1385c2a56a2187cd5e726686f14f2722)) by Jordan Lawrence (jordanl17@me.com)
* **sanity:** add functions for unravelling document lineage and finding most recent transactions shared by two documents ([4d3f719](https://github.com/sanity-io/sanity/commit/4d3f71906db95dcd35b61f827c4c1384752b5b1e)) by Ash (ash@sanity.io)
* **sanity:** update transaction-fetching function types to indicate their response includes mutations ([b63a690](https://github.com/sanity-io/sanity/commit/b63a690df66f81a17fc0e3fe3ffbb1a475540779)) by Ash (ash@sanity.io)
* **studio:** clarify release validation phrasing ([#12284](https://github.com/sanity-io/sanity/issues/12284)) ([845875b](https://github.com/sanity-io/sanity/commit/845875b73d604c320e327f6437d647f9a20e7f88)) by Ash (ash@sanity.io)
* support for copying links to versions of documents; copying document ID from document pane actions ([#12238](https://github.com/sanity-io/sanity/issues/12238)) ([bc5a3b6](https://github.com/sanity-io/sanity/commit/bc5a3b6cc78977a43ac526bca10d98898edb3469)) by Jordan Lawrence (jordanl17@me.com)

### Bug Fixes

* defer import of `isomorphic-dompurify` ([#12274](https://github.com/sanity-io/sanity/issues/12274)) ([da8354c](https://github.com/sanity-io/sanity/commit/da8354c77287472f290c82a3af89e0fc4270c50a)) by Espen Hovlandsdal (espen@hovlandsdal.com)
* **deps:** upgrade @portabletext/* packages to v6 ([#12278](https://github.com/sanity-io/sanity/issues/12278)) ([501a6f3](https://github.com/sanity-io/sanity/commit/501a6f3f0f214997fbd16afef09ea5558863ad4f)) by Christian Grøngaard (christian.groengaard@sanity.io)
* **deps:** upgrade @sanity/pkg-utils to resolve groq type export issue ([#12277](https://github.com/sanity-io/sanity/issues/12277)) ([cfc9c83](https://github.com/sanity-io/sanity/commit/cfc9c83958870a9d373fae7436f335fca9ae2e01)) by Copilot (198982749+Copilot@users.noreply.github.com)
* **descriptors:** dedup claims ([0668c43](https://github.com/sanity-io/sanity/commit/0668c43a7a586339da7a54fdc07ddae5f39926bc)) by Dain Cilke (dain.cilke@gmail.com)
* **groq:** resolve CJS type export issue by removing groq.d.cts ([#12293](https://github.com/sanity-io/sanity/issues/12293)) ([9485b3c](https://github.com/sanity-io/sanity/commit/9485b3c0f8fd7747b5645c504c0291586318f014)) by Copilot (198982749+Copilot@users.noreply.github.com)
* Improve visual distinction between release types in the Studio ([#12239](https://github.com/sanity-io/sanity/issues/12239)) ([526ebf5](https://github.com/sanity-io/sanity/commit/526ebf544f193248de43b5c2cc6060886d9f1400)) by Pedro Bonamin (46196328+pedrobonamin@users.noreply.github.com)
* **media-library:** fix VideoInput loading bugs and layout shift ([#12155](https://github.com/sanity-io/sanity/issues/12155)) ([c6b745d](https://github.com/sanity-io/sanity/commit/c6b745db582d8cf4aab35ff794ba9f407db67cfa)) by Fred Carlsen (fred@sjelfull.no)
* ordering by multiple object fields ([#12265](https://github.com/sanity-io/sanity/issues/12265)) ([49a7a55](https://github.com/sanity-io/sanity/commit/49a7a555e03215b795e3ea55600684642b54d2af)) by Pedro Bonamin (46196328+pedrobonamin@users.noreply.github.com)
* schedules tool title ([#12280](https://github.com/sanity-io/sanity/issues/12280)) ([a058425](https://github.com/sanity-io/sanity/commit/a0584254239596714daf1147bce28d92997f90a5)) by Pedro Bonamin (46196328+pedrobonamin@users.noreply.github.com)
* update fileAsset and imageAsset required fields ([#12261](https://github.com/sanity-io/sanity/issues/12261)) ([2de42c8](https://github.com/sanity-io/sanity/commit/2de42c82d6a0e328e995fa20a07e980028e4e070)) by Pedro Bonamin (46196328+pedrobonamin@users.noreply.github.com)
* update revert dialog position ([#12255](https://github.com/sanity-io/sanity/issues/12255)) ([eb87d78](https://github.com/sanity-io/sanity/commit/eb87d78c428d7d75c113714a63356523eda47b5b)) by Pedro Bonamin (46196328+pedrobonamin@users.noreply.github.com)
* upgrade `@portabletext/block-tools` to 5.0.5 ([#12287](https://github.com/sanity-io/sanity/issues/12287)) ([773ee46](https://github.com/sanity-io/sanity/commit/773ee466ca7c48a77bc7a8bf6820d58316321604)) by Christian Grøngaard (christian.groengaard@sanity.io)

### Performance Improvements

* defer refractor language registration to first render ([#12246](https://github.com/sanity-io/sanity/issues/12246)) ([9430166](https://github.com/sanity-io/sanity/commit/94301663ea8256cb9b15498df16f68b0893f18c5)) by Espen Hovlandsdal (espen@hovlandsdal.com)
* lazily build ui theme ([#12241](https://github.com/sanity-io/sanity/issues/12241)) ([b5a2abe](https://github.com/sanity-io/sanity/commit/b5a2abe6dc91cd924830ae2cd3de3efe00f3deff)) by Espen Hovlandsdal (espen@hovlandsdal.com)

## [5.12.0](https://github.com/sanity-io/sanity/compare/v5.11.0...v5.12.0) (2026-02-24)

### Features

* add telemetry around the publish button state and time ([#12189](https://github.com/sanity-io/sanity/issues/12189)) ([50a46ed](https://github.com/sanity-io/sanity/commit/50a46ed8c71950310a3c7afcad4e7f7e49268eda)) by RitaDias (rita@sanity.io)
* **cli:** add Gemini, Codex and Copilot CLIs to MCP configure ([#12194](https://github.com/sanity-io/sanity/issues/12194)) ([093e716](https://github.com/sanity-io/sanity/commit/093e7165e77bce80e11e59e7a98f58524d363e43)) by James Woods (jwwoods01@gmail.com)
* **cli:** upgrade blueprints commands ([#12226](https://github.com/sanity-io/sanity/issues/12226)) ([245a07f](https://github.com/sanity-io/sanity/commit/245a07ff585caf4c63536c47f7dd468c5c01205a)) by Taylor Beseda (tbeseda@gmail.com)
* **dataset:** add commands for managing embeddings ([759d47e](https://github.com/sanity-io/sanity/commit/759d47e7bf219eca7e0fb09b824ad1aadbc9a3bc)) by Alex Doroshenko (adoprog@users.noreply.github.com)
* remove enhancedObjectDialog from config ([#12231](https://github.com/sanity-io/sanity/issues/12231)) ([5444de8](https://github.com/sanity-io/sanity/commit/5444de827663e1b00a3ccc7a93abe05c99fe0c0c)) by RitaDias (rita@sanity.io)

### Bug Fixes

* **cli:** restore missing version mismatch warning ([#12223](https://github.com/sanity-io/sanity/issues/12223)) ([320b4ee](https://github.com/sanity-io/sanity/commit/320b4ee691caf6c859e0056c40665d7b79b37441)) by Bjørge Næss (bjoerge@gmail.com)
* **core:** move EditorChange type ownership from PTE to Studio ([1990fdf](https://github.com/sanity-io/sanity/commit/1990fdfa5015e0d0bf230fa66c6ab6728704a5f5)) by Christian Hamburger Grøngaard (christian.groengaard@sanity.io)
* **core:** prepare for PTE v6 EditorConfig and paste type changes ([e131d6a](https://github.com/sanity-io/sanity/commit/e131d6a52b26a0a6cc4566803bbdd959aabc5999)), closes [#2136](https://github.com/sanity-io/sanity/issues/2136) by Christian Grøngaard (christian.groengaard@sanity.io)
* **core:** prepare for PTE v6 render component types ([8b22885](https://github.com/sanity-io/sanity/commit/8b228852b74a31fdf27e5ea0ad68fc90310ca9d0)), closes [#11920](https://github.com/sanity-io/sanity/issues/11920) [#11920](https://github.com/sanity-io/sanity/issues/11920) by plinth (plinth@noreply.miriad.ai)
* **deps:** update dependency @sanity/import to ^4.1.2 ([#12208](https://github.com/sanity-io/sanity/issues/12208)) ([2c7841d](https://github.com/sanity-io/sanity/commit/2c7841db8e3a583832dcf49b0af9087a71eb236c)) by renovate[bot] (29139614+renovate[bot]@users.noreply.github.com)
* **deps:** Update portabletext ([#12210](https://github.com/sanity-io/sanity/issues/12210)) ([d7294b9](https://github.com/sanity-io/sanity/commit/d7294b9a1e3d51f37a4e7bd8a1121863ae81a13a)) by renovate[bot] (29139614+renovate[bot]@users.noreply.github.com)
* navigation to root element having issues navigating completely out ([#12204](https://github.com/sanity-io/sanity/issues/12204)) ([15fb1a4](https://github.com/sanity-io/sanity/commit/15fb1a4b70fa6126979f36aab869601716244cf7)) by RitaDias (rita@sanity.io)

## [5.11.0](https://github.com/sanity-io/sanity/compare/v5.10.0...v5.11.0) (2026-02-19)

### Features

* **ci:** mark linear issues as done on release ([#12060](https://github.com/sanity-io/sanity/issues/12060)) ([127726f](https://github.com/sanity-io/sanity/commit/127726fd984dfb2c4b6ed59ab566b0e7856807f5)) by Drew Lyton (31733517+drewlyton@users.noreply.github.com)
* conditional multi schema references ([#12066](https://github.com/sanity-io/sanity/issues/12066)) ([7e7ea6d](https://github.com/sanity-io/sanity/commit/7e7ea6d9520e9841ab2dd96e7d2cfe433b71ae5e)) by Jordan Lawrence (jordanl17@me.com)
* **test-studio:** add demonstration of stega overlays failing to expand group inside object array member ([f2bbdf0](https://github.com/sanity-io/sanity/commit/f2bbdf038074d5ee5d612f616f43a8d39a7a9e6e)) by Ash (ash@sanity.io)

### Bug Fixes

* add content to the breadcrumb instead of 'mark definitions' ([#12175](https://github.com/sanity-io/sanity/issues/12175)) ([85ccfb4](https://github.com/sanity-io/sanity/commit/85ccfb4108c6251e698aad644c4560bc62d76e57)) by RitaDias (rita@sanity.io)
* **deps:** update dependency groq-js to ^1.27.1 ([#12180](https://github.com/sanity-io/sanity/issues/12180)) ([c8c7dea](https://github.com/sanity-io/sanity/commit/c8c7dea5a94a691dabb2f1549a2d494432d494f0)) by renovate[bot] (29139614+renovate[bot]@users.noreply.github.com)
* **deps:** Update portabletext ([#12199](https://github.com/sanity-io/sanity/issues/12199)) ([d504974](https://github.com/sanity-io/sanity/commit/d5049742aea7ea4c313dbf1e28e9fe4a63a2b911)) by renovate[bot] (29139614+renovate[bot]@users.noreply.github.com)
* **docs:** export IncomingReferenceOptions ([#12177](https://github.com/sanity-io/sanity/issues/12177)) ([d75c1f6](https://github.com/sanity-io/sanity/commit/d75c1f6ba53452401812165e7bced74ce687cc71)) by Mark Michon (mark.michon@sanity.io)
* hiding publish action always on the published document ([#12176](https://github.com/sanity-io/sanity/issues/12176)) ([68d74df](https://github.com/sanity-io/sanity/commit/68d74dfbfcb85e6f82f070071b8d375d9c7fb74f)) by Jordan Lawrence (jordanl17@me.com)
* **sanity:** publishing versions using `PublishAction` ([3a06898](https://github.com/sanity-io/sanity/commit/3a068987ff5794d5f9a0bd402c927d38b56775fe)) by Ash (ash@sanity.io)
* **sanity:** set nested group correctly when expanding paths touching object array members ([63233a2](https://github.com/sanity-io/sanity/commit/63233a268f044ea2220486fdf50ba4a1dcc3ab0e)) by Ash (ash@sanity.io)
* truncating long release titles ([#12148](https://github.com/sanity-io/sanity/issues/12148)) ([b2f4127](https://github.com/sanity-io/sanity/commit/b2f4127dd6085843f260d04565f2a51cf494aec6)) by Jordan Lawrence (jordanl17@me.com)

## [5.10.0](https://github.com/sanity-io/sanity/compare/v5.9.0...v5.10.0) (2026-02-17)

### Features

* add warning when a document type is used for a field ([#12151](https://github.com/sanity-io/sanity/issues/12151)) ([8519d02](https://github.com/sanity-io/sanity/commit/8519d029c35a7419e944bfa61180de6a15e9a057)) by Kristoffer Brabrand (kristoffer@brabrand.no)
* change on pte block ([#12149](https://github.com/sanity-io/sanity/issues/12149)) ([bdad5d3](https://github.com/sanity-io/sanity/commit/bdad5d31df70332f39d15c45ea43c4b746f265bd)) by Jordan Lawrence (jordanl17@me.com)
* **sanity:** add `isArrayOfPrimitivesFormNode` ([3ce4c46](https://github.com/sanity-io/sanity/commit/3ce4c46a5dd10067b2a8b65b5bc527c46bc16c2d)) by Ash (ash@sanity.io)
* **sanity:** add `readOrderedFormMembers` ([a3969fc](https://github.com/sanity-io/sanity/commit/a3969fc355fca6171618cc6440eded0ea9165161)) by Ash (ash@sanity.io)
* **sanity:** add missing `_allMembers` type ([fd4df92](https://github.com/sanity-io/sanity/commit/fd4df92f55bca0b6ca9a0a4d04de36cbaa2bc289)) by Ash (ash@sanity.io)

### Bug Fixes

* **comments:** route scheduledDraft as pane param in comment links ([#12156](https://github.com/sanity-io/sanity/issues/12156)) ([4712d1e](https://github.com/sanity-io/sanity/commit/4712d1eb69761ca4d9905eb00c443ce0d739ab22)) by Jordan Lawrence (jordanl17@me.com)
* **comments:** scroll to field when navigating to a comment deeplink ([#12144](https://github.com/sanity-io/sanity/issues/12144)) ([a3c282a](https://github.com/sanity-io/sanity/commit/a3c282a4c92212ebbedd3111444bdccdda34a2c5)) by Jordan Lawrence (jordanl17@me.com)
* **deps:** update dependency @portabletext/plugin-paste-link to v2 ([#12161](https://github.com/sanity-io/sanity/issues/12161)) ([f396bac](https://github.com/sanity-io/sanity/commit/f396bacfedfcd714e49adee30545173708401176)) by renovate[bot] (29139614+renovate[bot]@users.noreply.github.com)
* **deps:** update dependency @sanity/client to ^7.15.0 ([#12167](https://github.com/sanity-io/sanity/issues/12167)) ([fe75d84](https://github.com/sanity-io/sanity/commit/fe75d8437e83169e347551dcc30853698d44841e)) by renovate[bot] (29139614+renovate[bot]@users.noreply.github.com)
* **deps:** update dependency groq-js to ^1.27.0 ([#12160](https://github.com/sanity-io/sanity/issues/12160)) ([ff50a1c](https://github.com/sanity-io/sanity/commit/ff50a1c1378bef2b8f8b92bfaa15fcc7cd17787d)) by renovate[bot] (29139614+renovate[bot]@users.noreply.github.com)
* **deps:** Update portabletext to v5 (major) ([#12162](https://github.com/sanity-io/sanity/issues/12162)) ([5b9ba17](https://github.com/sanity-io/sanity/commit/5b9ba176818c4ec42ac21de306b2e4e0f011d22a)) by renovate[bot] (29139614+renovate[bot]@users.noreply.github.com)
* **deps:** Update portabletext to v6 (major) ([#12164](https://github.com/sanity-io/sanity/issues/12164)) ([225b965](https://github.com/sanity-io/sanity/commit/225b965bfd2535a5d7cedc73269cb3beca3fc6b4)) by renovate[bot] (29139614+renovate[bot]@users.noreply.github.com)
* don't make inline refs for references to top level doc types ([#12168](https://github.com/sanity-io/sanity/issues/12168)) ([7e490d9](https://github.com/sanity-io/sanity/commit/7e490d905a01beb5c65319edfdb3a0a4eaa86068)) by Kristoffer Brabrand (kristoffer@brabrand.no)
* **form:** prevent erroneous upload warning when pasting plain text into PTE ([#12109](https://github.com/sanity-io/sanity/issues/12109)) ([c76fcf1](https://github.com/sanity-io/sanity/commit/c76fcf10f3d345f69725b92288fbbde43063cb44)) by Eoin Falconer (eoin.falc@gmail.com)
* **form:** reset asset source state after upload completes ([#12111](https://github.com/sanity-io/sanity/issues/12111)) ([db94da8](https://github.com/sanity-io/sanity/commit/db94da8974a49ae5bb5937c1fe4991ffa23ee187)) by Eoin Falconer (eoin.falc@gmail.com)
* implement fallback for asset sources without uploaders ([#11907](https://github.com/sanity-io/sanity/issues/11907)) ([ec5de61](https://github.com/sanity-io/sanity/commit/ec5de61c20a2332ec71399b797f3734770cda17b)) by Jordan Lawrence (jordanl17@me.com)
* issue where clicking the "x" to close dialog or the breadcrumb to navigate would have issues when reopening Item ([#12147](https://github.com/sanity-io/sanity/issues/12147)) ([d078259](https://github.com/sanity-io/sanity/commit/d078259cc07c55754704b2418fe2f76546cf8045)) by RitaDias (rita@sanity.io)
* media library plugin upload existing asset issue ([#12173](https://github.com/sanity-io/sanity/issues/12173)) ([970f5c8](https://github.com/sanity-io/sanity/commit/970f5c89a6fa6372f6395d3e426977e68e100999)) by Per-Kristian Nordnes (per.kristian.nordnes@gmail.com)
* **mutator:** include more details with error message ([#12150](https://github.com/sanity-io/sanity/issues/12150)) ([b132a1e](https://github.com/sanity-io/sanity/commit/b132a1e47016d2876dd0d87509b0353f8fb19ea2)) by Bjørge Næss (bjoerge@gmail.com)
* **presentation:** fix root cause of undefined in perspective array ([#12142](https://github.com/sanity-io/sanity/issues/12142)) ([ff4bcea](https://github.com/sanity-io/sanity/commit/ff4bcea247e2d92abc355982127e71cc48867fe6)) by Noah Gentile (nkgentile@users.noreply.github.com)
* reduce LISTENER_RESET_DELAY from 10s to 5s ([#12118](https://github.com/sanity-io/sanity/issues/12118)) ([715d036](https://github.com/sanity-io/sanity/commit/715d03649c4eff62af735f48d9eec3f4533b97d2)) by RitaDias (rita@sanity.io)
* **sanity:** migrate deprecated `motion` call to `motion.create` ([abbdf73](https://github.com/sanity-io/sanity/commit/abbdf73a9b9d48ad1aa899cbf63581dd65bf6ea7)) by Ash (ash@sanity.io)
* tz dropdown opens as expected even if an existing selection is made ([#12152](https://github.com/sanity-io/sanity/issues/12152)) ([46dcb62](https://github.com/sanity-io/sanity/commit/46dcb6232351f2fef3120f18e45464ae67d49af3)) by Jordan Lawrence (jordanl17@me.com)
* warn on doc type used as field type in array member too ([#12165](https://github.com/sanity-io/sanity/issues/12165)) ([94fa583](https://github.com/sanity-io/sanity/commit/94fa58373887b5ca49f376763b7432391579b641)) by Kristoffer Brabrand (kristoffer@brabrand.no)

## [5.9.0](https://github.com/sanity-io/sanity/compare/v5.8.1...v5.9.0) (2026-02-10)

### Features

* add hidden to validation context ([#12050](https://github.com/sanity-io/sanity/issues/12050)) ([26b665b](https://github.com/sanity-io/sanity/commit/26b665b540269d63a446bcfa361db5ddf0d561df)) by RitaDias (rita@sanity.io)
* **cli:** add schema extraction to dev and build commands ([#11761](https://github.com/sanity-io/sanity/issues/11761)) ([c3a4cb1](https://github.com/sanity-io/sanity/commit/c3a4cb19e11147ba91a832420fed13504e8b58a4)) by Kristoffer Brabrand (kristoffer@brabrand.no)
* **structure:** add `defaultPanes` option to documents ([#12039](https://github.com/sanity-io/sanity/issues/12039)) ([c670cbb](https://github.com/sanity-io/sanity/commit/c670cbb372650768da6bc7324464f3af01e08e15)) by Pedro Bonamin (46196328+pedrobonamin@users.noreply.github.com)

### Bug Fixes

* add warning for schema validation when an array contains multiple primitive types that resolve to same json type ([#12095](https://github.com/sanity-io/sanity/issues/12095)) ([31155be](https://github.com/sanity-io/sanity/commit/31155be6dbf86faeb41b77cea27cf9c765961234)) by RitaDias (rita@sanity.io)
* **deps:** update dependency @sanity/import to ^4.1.1 ([#12130](https://github.com/sanity-io/sanity/issues/12130)) ([6843d2b](https://github.com/sanity-io/sanity/commit/6843d2b2d04b09ae27604912692ef3f96f15b5f4)) by renovate[bot] (29139614+renovate[bot]@users.noreply.github.com)
* **deps:** Update portabletext ([#12115](https://github.com/sanity-io/sanity/issues/12115)) ([757aa34](https://github.com/sanity-io/sanity/commit/757aa3418d9c10b187d969b55308a44f1d17a454)) by renovate[bot] (29139614+renovate[bot]@users.noreply.github.com)
* **deps:** Update portabletext ([#12122](https://github.com/sanity-io/sanity/issues/12122)) ([4a36591](https://github.com/sanity-io/sanity/commit/4a36591b187d554148ea811abcd141f150640808)) by renovate[bot] (29139614+renovate[bot]@users.noreply.github.com)
* **presentation:** crash when switching to a perspective stack ([#12102](https://github.com/sanity-io/sanity/issues/12102)) ([77f86f0](https://github.com/sanity-io/sanity/commit/77f86f0dc5eb8588482efea5466574128576afa7)) by Cody Olsen (81981+stipsan@users.noreply.github.com)
* **releases:** hide publish option for already-published scheduled drafts ([#12113](https://github.com/sanity-io/sanity/issues/12113)) ([d3374ad](https://github.com/sanity-io/sanity/commit/d3374ad116fa176c51addf91183f291226e9ad8e)) by Eoin Falconer (eoin.falc@gmail.com)
* resolving re-render loop when collapsing comments ([#12135](https://github.com/sanity-io/sanity/issues/12135)) ([81a5cf8](https://github.com/sanity-io/sanity/commit/81a5cf87fbf55ef26ae12bc6d8f46b66fac43816)) by Jordan Lawrence (jordanl17@me.com)
* **structure:** stale publish actions ([#12132](https://github.com/sanity-io/sanity/issues/12132)) ([b3b2818](https://github.com/sanity-io/sanity/commit/b3b28182100f0cd32787425fc07618460fbb5bfb)) by Pedro Bonamin (46196328+pedrobonamin@users.noreply.github.com)
* **studio:** show toast when clipboard access is denied on copy ([#12107](https://github.com/sanity-io/sanity/issues/12107)) ([3aff990](https://github.com/sanity-io/sanity/commit/3aff99079fb57fdb9f8f7aed77a3f185106fe5d0)) by Eoin Falconer (eoin.falc@gmail.com)
* timezone cannot be changed when scheduling release of draft ([#12124](https://github.com/sanity-io/sanity/issues/12124)) ([e0033fe](https://github.com/sanity-io/sanity/commit/e0033fe32bc6d41566f179916d0e89a2d9076f54)) by Jordan Lawrence (jordanl17@me.com)
* update permissions for pull requests in release-latest.yml ([#12137](https://github.com/sanity-io/sanity/issues/12137)) ([bbadd3b](https://github.com/sanity-io/sanity/commit/bbadd3b5346890a43aa88ac6fe32735c9afaa9d3)) by Jordan Lawrence (jordanl17@me.com)
* update readLocalBlueprint signature ([#12097](https://github.com/sanity-io/sanity/issues/12097)) ([7a16694](https://github.com/sanity-io/sanity/commit/7a166946ce61e278eff9e83328a98aaf74b249b9)) by Simon MacDonald (simon.macdonald@gmail.com)

### Reverts

* rollback v5.9.0 version bump ([#12139](https://github.com/sanity-io/sanity/issues/12139)) ([4195d26](https://github.com/sanity-io/sanity/commit/4195d269f400347fb16765400842f765eb1625ec)) by Bjørge Næss (bjoerge@gmail.com)

## [5.8.1](https://github.com/sanity-io/sanity/compare/v5.8.0...v5.8.1) (2026-02-05)

### Bug Fixes

* **deps:** update dependency @sanity/template-validator to ^2.4.5 ([#12076](https://github.com/sanity-io/sanity/issues/12076)) ([6da793e](https://github.com/sanity-io/sanity/commit/6da793e90e421abeea39533dde344295c8b52ebf)) by renovate[bot] (29139614+renovate[bot]@users.noreply.github.com)
* **deps:** update dependency @sanity/template-validator to v3 ([#12092](https://github.com/sanity-io/sanity/issues/12092)) ([d889072](https://github.com/sanity-io/sanity/commit/d88907264bf0ac667a89097299c41c83a257b12e)) by renovate[bot] (29139614+renovate[bot]@users.noreply.github.com)
* enforce explicit loginMethod configuration ([#12077](https://github.com/sanity-io/sanity/issues/12077)) ([8c4206d](https://github.com/sanity-io/sanity/commit/8c4206d920df8ef785fcfff07621399936251864)) by Rupert Dunk (rupert@rupertdunk.com)
* missing types in `sanity/structure` and `sanity/presentation` ([#12083](https://github.com/sanity-io/sanity/issues/12083)) ([cef5812](https://github.com/sanity-io/sanity/commit/cef58129bb58119a3a6cde38f8da1d6e03ecdf76)) by Cody Olsen (81981+stipsan@users.noreply.github.com)
* **sanity:** prevent input element ids from adding unsafe global variables ([#12085](https://github.com/sanity-io/sanity/issues/12085)) ([7a4041c](https://github.com/sanity-io/sanity/commit/7a4041cd60808623ce13111699997ec9c0351e58)) by Bjørge Næss (bjoerge@gmail.com)

## [5.8.0](https://github.com/sanity-io/sanity/compare/v5.7.0...v5.8.0) (2026-02-03)

### Features

* add close outside of dialog to close all dialogs ([#12044](https://github.com/sanity-io/sanity/issues/12044)) ([75a7b00](https://github.com/sanity-io/sanity/commit/75a7b005c5875135ce2273e160b29c4c8b1aebef)) by RitaDias (rita@sanity.io)
* add selection state (indicators) to all menu items (actions etc.) ([#12003](https://github.com/sanity-io/sanity/issues/12003)) ([81ede79](https://github.com/sanity-io/sanity/commit/81ede798df314f160156da46e514f2e4e60e8c32)) by RitaDias (rita@sanity.io)
* built-in PTE `pasteLink` plugin enabled by default ([72a53b7](https://github.com/sanity-io/sanity/commit/72a53b72be1b92feeb733adbe366d7c6d9285334)) by Christian Hamburger Grøngaard (christian.groengaard@sanity.io)
* **cli:** add typegen to dev and build commands ([#11957](https://github.com/sanity-io/sanity/issues/11957)) ([dc6baae](https://github.com/sanity-io/sanity/commit/dc6baaed2d132e3d1fd020f0871d929fb9a34a5c)) by Kristoffer Brabrand (kristoffer@brabrand.no)
* **cli:** add watch mode for typegen generate command ([#11867](https://github.com/sanity-io/sanity/issues/11867)) ([c22e65e](https://github.com/sanity-io/sanity/commit/c22e65eb958f98c47e2cdfc028618aa2fe512760)) by Kristoffer Brabrand (kristoffer@brabrand.no)
* **cli:** allow external studio deployments ([ce738b8](https://github.com/sanity-io/sanity/commit/ce738b8ce60949b82aa02144293c7ea46bd1db78)) by Dain Cilke (dain.cilke@gmail.com)
* **cli:** integrate manifest generation into deploy action ([8081071](https://github.com/sanity-io/sanity/commit/8081071e54f9dac24d7d827f89148d9bf6c69f8c)) by Dain Cilke (dain.cilke@gmail.com)
* **cli:** support external studio undeploy ([079e502](https://github.com/sanity-io/sanity/commit/079e50238fe891cc7a09f283d35d9c4160587c1d)) by Dain Cilke (dain.cilke@gmail.com)
* **core:** add media library internal config ([#12009](https://github.com/sanity-io/sanity/issues/12009)) ([394e246](https://github.com/sanity-io/sanity/commit/394e2468154625a84914e66bf453a209f607fcd4)) by James Warner (jmswrnr@users.noreply.github.com)
* **core:** adds `path` to `ConditionalPropertyCallbackContext` ([#11947](https://github.com/sanity-io/sanity/issues/11947)) ([f16a4aa](https://github.com/sanity-io/sanity/commit/f16a4aa9b83365119fc881a4e00eb16e5b2c9f66)) by Pedro Bonamin (46196328+pedrobonamin@users.noreply.github.com)
* **core:** display validation icon for groups ([#11995](https://github.com/sanity-io/sanity/issues/11995)) ([7916f6e](https://github.com/sanity-io/sanity/commit/7916f6efbee5c4107b1c0d02a9281037108779e3)) by Pedro Bonamin (46196328+pedrobonamin@users.noreply.github.com)
* display incoming references  ([#10761](https://github.com/sanity-io/sanity/issues/10761)) ([e5a945b](https://github.com/sanity-io/sanity/commit/e5a945bab4444077ef6e71a4b98b59f7250e6a02)) by Pedro Bonamin (46196328+pedrobonamin@users.noreply.github.com)
* Filter release documents by action and validity ([#11980](https://github.com/sanity-io/sanity/issues/11980)) ([0863e2f](https://github.com/sanity-io/sanity/commit/0863e2fe2afd65b7599bcf4f10bd9a07547590be)) by Jordan Lawrence (jordanl17@me.com)
* **form:** add disableNew option for image fields ([#12004](https://github.com/sanity-io/sanity/issues/12004)) ([0e650d3](https://github.com/sanity-io/sanity/commit/0e650d31b55d4a61bb02511626667b28f7497e47)) by Pedro Bonamin (46196328+pedrobonamin@users.noreply.github.com)
* **release-notes:** import images from release notes section ([#12001](https://github.com/sanity-io/sanity/issues/12001)) ([4684114](https://github.com/sanity-io/sanity/commit/46841149812fec7aede45873d696d37ef9d53e25)) by Bjørge Næss (bjoerge@gmail.com)

### Bug Fixes

* add chunking for observeFields (previews) as to avoid very large requests that hang requests ([#11974](https://github.com/sanity-io/sanity/issues/11974)) ([e887b6b](https://github.com/sanity-io/sanity/commit/e887b6b30428ba361f64f46fd5989bfd0634ec26)) by RitaDias (rita@sanity.io)
* **ci:** automate release notes publishing ([#11998](https://github.com/sanity-io/sanity/issues/11998)) ([7bb598c](https://github.com/sanity-io/sanity/commit/7bb598cbe68e1ac0166c6cfa5a4d694e955452c8)) by Bjørge Næss (bjoerge@gmail.com)
* **ci:** report inflight-release-check as passed on release PR ([#12073](https://github.com/sanity-io/sanity/issues/12073)) ([5185f79](https://github.com/sanity-io/sanity/commit/5185f79feca00ded47f60182d4f876836981df89)) by Bjørge Næss (bjoerge@gmail.com)
* **core:** live editable document creation issue ([#12034](https://github.com/sanity-io/sanity/issues/12034)) ([7527a59](https://github.com/sanity-io/sanity/commit/7527a59050d877a040905127183026b2e8b76f36)) by Pedro Bonamin (46196328+pedrobonamin@users.noreply.github.com)
* **deps:** update dependency @sanity/insert-menu to v3.0.4 ([#12068](https://github.com/sanity-io/sanity/issues/12068)) ([7cee117](https://github.com/sanity-io/sanity/commit/7cee117d789b301c30d5659707079fd5ffca6f23)) by renovate[bot] (29139614+renovate[bot]@users.noreply.github.com)
* **deps:** update dependency @sanity/preview-url-secret to ^4.0.3 ([#12069](https://github.com/sanity-io/sanity/issues/12069)) ([2f0fef8](https://github.com/sanity-io/sanity/commit/2f0fef894499a80b8317b372ac333cddc329016f)) by renovate[bot] (29139614+renovate[bot]@users.noreply.github.com)
* **deps:** update dependency @sanity/ui to ^3.1.11 ([#12023](https://github.com/sanity-io/sanity/issues/12023)) ([d8dfb8a](https://github.com/sanity-io/sanity/commit/d8dfb8ac7ea3561cbd46698e97ab100aa8b31e50)) by renovate[bot] (29139614+renovate[bot]@users.noreply.github.com)
* **deps:** update dependency groq-js to ^1.26.0 ([#11983](https://github.com/sanity-io/sanity/issues/11983)) ([052b6a2](https://github.com/sanity-io/sanity/commit/052b6a23074c4b3541665dd21b0680ef29626a1e)) by renovate[bot] (29139614+renovate[bot]@users.noreply.github.com)
* **deps:** Update portabletext ([#11994](https://github.com/sanity-io/sanity/issues/11994)) ([6aaca20](https://github.com/sanity-io/sanity/commit/6aaca20134277be6d497ce99d41b428c23a655bf)) by renovate[bot] (29139614+renovate[bot]@users.noreply.github.com)
* **deps:** Update portabletext ([#12032](https://github.com/sanity-io/sanity/issues/12032)) ([0a871ec](https://github.com/sanity-io/sanity/commit/0a871eccac41eecbd4e09a6e099e89622f052cab)) by renovate[bot] (29139614+renovate[bot]@users.noreply.github.com)
* discard dialog show the correct document preview ([#11992](https://github.com/sanity-io/sanity/issues/11992)) ([76d2f0f](https://github.com/sanity-io/sanity/commit/76d2f0ffd6d7b08dab9db050612f64b8aa9b3df7)) by RitaDias (rita@sanity.io)
* **gdr:** use resource-config param to resolve GDRs+ML ([#12075](https://github.com/sanity-io/sanity/issues/12075)) ([9f35ba7](https://github.com/sanity-io/sanity/commit/9f35ba7c192f3e64a7d1b750f8d4ee5b17ec84b8)) by Sindre Gulseth (sgulseth@gmail.com)
* optimize styled components when publishing to npm ([#12047](https://github.com/sanity-io/sanity/issues/12047)) ([550d11e](https://github.com/sanity-io/sanity/commit/550d11e8fec21a0fb950e0830ea95678dec38c20)) by Cody Olsen (81981+stipsan@users.noreply.github.com)
* resolve lint errors and update exports snapshot ([9326b6a](https://github.com/sanity-io/sanity/commit/9326b6adb5327e0292b7d36651877df7587bac76)) by Dain Cilke (dain.cilke@gmail.com)
* safari was requiring two clicks to be done on an array item before dialog would open ([#11981](https://github.com/sanity-io/sanity/issues/11981)) ([2060158](https://github.com/sanity-io/sanity/commit/2060158cdd9985025aca17faf1ded551e34ef4e5)) by RitaDias (rita@sanity.io)
* **sanity:** `getDocumentAtRevision` error when no document found ([#12042](https://github.com/sanity-io/sanity/issues/12042)) ([4b8ca5d](https://github.com/sanity-io/sanity/commit/4b8ca5d5d0c353d95785818eea3ec9a49283c2cf)) by Ash (ash@sanity.io)
* **structure:** hide documents to be unpublished from link document list ([#12055](https://github.com/sanity-io/sanity/issues/12055)) ([c0a5f50](https://github.com/sanity-io/sanity/commit/c0a5f506d58862417e8439405b321ce43508504f)) by Pedro Bonamin (46196328+pedrobonamin@users.noreply.github.com)
* **studio:** cache KeyValueStore by client instead of workspace ([#11801](https://github.com/sanity-io/sanity/issues/11801)) ([ec70fa6](https://github.com/sanity-io/sanity/commit/ec70fa614451e2f11931ea43a40f8aff7be96215)) by David Annez (david.annez@gmail.com)

## [5.7.0](https://github.com/sanity-io/sanity/compare/v5.6.0...v5.7.0) (2026-01-27)

### Features

* **form:** add clear button to radio select inputs ([#11936](https://github.com/sanity-io/sanity/issues/11936)) ([c596726](https://github.com/sanity-io/sanity/commit/c59672612e25b557677dbc62989bc9874e0c928e)) by Pedro Bonamin (46196328+pedrobonamin@users.noreply.github.com)
* **sanity:** add `time` param support to `getDocumentAtRevision` ([#11969](https://github.com/sanity-io/sanity/issues/11969)) ([d517d2a](https://github.com/sanity-io/sanity/commit/d517d2afdc8bedc76dc84f3ffe048923bf87ee14)) by Ash (ash@sanity.io)
* **sanity:** add utilities for flattening Sanity data ([e3a39ba](https://github.com/sanity-io/sanity/commit/e3a39ba9f065cb013bac2f9613488be27204c7c1)) by Ash (ash@sanity.io)
* **sanity:** collator for all divergences in a subject-upstream pair ([#11953](https://github.com/sanity-io/sanity/issues/11953)) ([dc2bd87](https://github.com/sanity-io/sanity/commit/dc2bd872b2ab8c9cf74e3d6c487dae5d28f935ab)) by Ash (ash@sanity.io)
* **sanity:** tooling to find divergences between versions of a document ([4f55661](https://github.com/sanity-io/sanity/commit/4f5566181ee1248614b3d64b2b7e08f1bc7d5abe)) by Ash (ash@sanity.io)

### Bug Fixes

* build range decorations when comments changes ([bd54cbc](https://github.com/sanity-io/sanity/commit/bd54cbcfa6b1b5c6f1102eaa6498f3713d57e753)) by Christian Hamburger Grøngaard (christian.groengaard@sanity.io)
* **cli:** add early validation for missing dataset in migration command ([#11914](https://github.com/sanity-io/sanity/issues/11914)) ([34215df](https://github.com/sanity-io/sanity/commit/34215dfc3a4cb2100276aa03e526292ea73302ec)) by Pedro Bonamin (46196328+pedrobonamin@users.noreply.github.com)
* **cli:** pass CLI project ID to runtime-cli if set, upgrade runtime-cli ([#11971](https://github.com/sanity-io/sanity/issues/11971)) ([539bf4a](https://github.com/sanity-io/sanity/commit/539bf4aca764cab92e0a0241a78eb599844f7d26)) by Espen Hovlandsdal (espen@hovlandsdal.com)
* **core:** preserve marks and markdefs when pasting pte fields ([#11967](https://github.com/sanity-io/sanity/issues/11967)) ([4f6b9ad](https://github.com/sanity-io/sanity/commit/4f6b9ad18d0f6fd3bd98ab61282315f74fdbf626)) by Pedro Bonamin (46196328+pedrobonamin@users.noreply.github.com)
* **core:** support copy pasting anonymous objects ([#11961](https://github.com/sanity-io/sanity/issues/11961)) ([9d76742](https://github.com/sanity-io/sanity/commit/9d76742237e55595e6f40b00f160d79589ab07ae)) by Pedro Bonamin (46196328+pedrobonamin@users.noreply.github.com)
* **core:** use `EditorProvider` in comment input ([4a95498](https://github.com/sanity-io/sanity/commit/4a9549804b95acc3f9303adf55fe9a4c3528fee5)) by Christian Hamburger Grøngaard (christian.groengaard@sanity.io)
* **deps:** update dependency @sanity/client to ^7.14.1 ([#11954](https://github.com/sanity-io/sanity/issues/11954)) ([41911d5](https://github.com/sanity-io/sanity/commit/41911d590008a008244586372465ea2cf903045c)) by renovate[bot] (29139614+renovate[bot]@users.noreply.github.com)
* **deps:** update dependency motion to ^12.27.1 ([#11932](https://github.com/sanity-io/sanity/issues/11932)) ([eb8b2a9](https://github.com/sanity-io/sanity/commit/eb8b2a98877069fca7b0a52fc7da613c290cc2e6)) by renovate[bot] (29139614+renovate[bot]@users.noreply.github.com)
* **deps:** Update portabletext ([#11955](https://github.com/sanity-io/sanity/issues/11955)) ([70d4df1](https://github.com/sanity-io/sanity/commit/70d4df195e7f2e719e99147c6f9fef9697465881)) by renovate[bot] (29139614+renovate[bot]@users.noreply.github.com)
* **deps:** Update portabletext ([#11960](https://github.com/sanity-io/sanity/issues/11960)) ([a85174d](https://github.com/sanity-io/sanity/commit/a85174dcdcd3c275fd15e956ad1ebe9f0c236675)) by renovate[bot] (29139614+renovate[bot]@users.noreply.github.com)
* **deps:** Update portabletext ([#11973](https://github.com/sanity-io/sanity/issues/11973)) ([96a4200](https://github.com/sanity-io/sanity/commit/96a420065fc18d70e4b17a5b0eb150007554cbce)) by renovate[bot] (29139614+renovate[bot]@users.noreply.github.com)
* **portable-text:** combine multiple annotation popovers into single popover ([#11923](https://github.com/sanity-io/sanity/issues/11923)) ([b470e3b](https://github.com/sanity-io/sanity/commit/b470e3b5a96cd8d0eab8c3311fed09816fad30ef)) by RitaDias (rita@sanity.io)
* **sanity:** ensure dedicated `SlugFieldDiff` is used when diffing slugs ([4cbc5e6](https://github.com/sanity-io/sanity/commit/4cbc5e677e6fa0b1f08104861bbf31967a615b4f)) by Ash (ash@sanity.io)
* **structure:** validation inspector displays path titles for anonymous objects ([#11968](https://github.com/sanity-io/sanity/issues/11968)) ([1af0e35](https://github.com/sanity-io/sanity/commit/1af0e35075376ec57432ce470a10e3a22b6622aa)) by Pedro Bonamin (46196328+pedrobonamin@users.noreply.github.com)
* **studio:** improve PTE copy/paste clipboard formats ([#11762](https://github.com/sanity-io/sanity/issues/11762)) ([a37c717](https://github.com/sanity-io/sanity/commit/a37c71727dedc0ca29acce33b0d4ae663719a8c2)) by David Annez (david.annez@gmail.com)
* update response handling to return latest package version ([#11910](https://github.com/sanity-io/sanity/issues/11910)) ([a4d65c4](https://github.com/sanity-io/sanity/commit/a4d65c46946fb1d77fa1c99d82c2037e69ae2540)) by Jordan Lawrence (jordanl17@me.com)

## [5.6.0](https://github.com/sanity-io/sanity/compare/v5.5.0...v5.6.0) (2026-01-22)

### Features

* add "Open in Source" functionality for assets ([#11826](https://github.com/sanity-io/sanity/issues/11826)) ([eaa8f24](https://github.com/sanity-io/sanity/commit/eaa8f24571dfb2ed9b5f8a402e019c3225df1510)) by Per-Kristian Nordnes (per.kristian.nordnes@gmail.com)
* add private asset indicator and improve access policy error handling ([#11898](https://github.com/sanity-io/sanity/issues/11898)) ([e07b43c](https://github.com/sanity-io/sanity/commit/e07b43c679695438dd814fda64e286bde9dabbb8)) by Rupert Dunk (rupert@rupertdunk.com)
* **codegen:** type utilities for generated types ([#11733](https://github.com/sanity-io/sanity/issues/11733)) ([682b253](https://github.com/sanity-io/sanity/commit/682b253b5bdb4656ae72ade9e97e3be0d7b2bd15)) by Kristoffer Brabrand (kristoffer@brabrand.no)
* **core:** add `renderMembers` function to objects and fieldsets ([#11205](https://github.com/sanity-io/sanity/issues/11205)) ([452d356](https://github.com/sanity-io/sanity/commit/452d3560c978ac8566848bbc2ce09a5c2cb0e383)) by Pedro Bonamin (46196328+pedrobonamin@users.noreply.github.com)
* **schema:** export DEFAULT_ANNOTATIONS and DEFAULT_DECORATORS ([#11916](https://github.com/sanity-io/sanity/issues/11916)) ([55cdb56](https://github.com/sanity-io/sanity/commit/55cdb56d5f55a6c21a38bd44ec45e69637bbffc6)) by Pedro Bonamin (46196328+pedrobonamin@users.noreply.github.com)

### Bug Fixes

* allow custom object types as portable text annotations ([#11893](https://github.com/sanity-io/sanity/issues/11893)) ([968005f](https://github.com/sanity-io/sanity/commit/968005f6f1fad512269c3b18787a9e0f25d76ea7)) by RitaDias (rita@sanity.io)
* **cli:** normalize path separators for cross-platform compatibility ([#11874](https://github.com/sanity-io/sanity/issues/11874)) ([4af3ead](https://github.com/sanity-io/sanity/commit/4af3ead9281096ec32a6f9b03f88769eb58e9fcf)) by Jordan Lawrence (jordanl17@me.com)
* **comments:** store fragment selection when user opens comment input popover ([#11873](https://github.com/sanity-io/sanity/issues/11873)) ([bee339e](https://github.com/sanity-io/sanity/commit/bee339e296824539eabd018ee25511fcfc0ad313)) by Pedro Bonamin (46196328+pedrobonamin@users.noreply.github.com)
* **core:** allows setting timezone to dates arrays ([#11866](https://github.com/sanity-io/sanity/issues/11866)) ([85bd87b](https://github.com/sanity-io/sanity/commit/85bd87b36f68b125a5fd6cbe1181f257318a4af8)) by Pedro Bonamin (46196328+pedrobonamin@users.noreply.github.com)
* **core:** deprecated label and validation icons overlap ([#11887](https://github.com/sanity-io/sanity/issues/11887)) ([b172d83](https://github.com/sanity-io/sanity/commit/b172d832c7dc01f2fa94a2dd60696ff0b98a9abb)) by Pedro Bonamin (46196328+pedrobonamin@users.noreply.github.com)
* **core:** ensure PTE custom toolbar icons use correct color token ([#11899](https://github.com/sanity-io/sanity/issues/11899)) ([c46592c](https://github.com/sanity-io/sanity/commit/c46592cbd4db3ab1a9e3b8d1e8964ed76ce9744e)) by Pedro Bonamin (46196328+pedrobonamin@users.noreply.github.com)
* **core:** handle null token in auth store ([#11888](https://github.com/sanity-io/sanity/issues/11888)) ([4a1b7fb](https://github.com/sanity-io/sanity/commit/4a1b7fbf278b6ac4762be989066b9295d434d252)) by Pedro Bonamin (46196328+pedrobonamin@users.noreply.github.com)
* **core:** infinite redirects when trying to log in via SSO ([#11825](https://github.com/sanity-io/sanity/issues/11825)) ([ccbf72c](https://github.com/sanity-io/sanity/commit/ccbf72c79bc6cf13b708c3b3965a95540b5473c7)) by Pedro Bonamin (46196328+pedrobonamin@users.noreply.github.com)
* **core:** remove dependency on PTE-exported Sanity types ([#11920](https://github.com/sanity-io/sanity/issues/11920)) ([7a74337](https://github.com/sanity-io/sanity/commit/7a74337c9dcefa57023777cff13570c81330c991)) by Christian Grøngaard (christian.groengaard@sanity.io)
* **core:** show timezone button when `allowTimeZoneSwitch` is true ([#11861](https://github.com/sanity-io/sanity/issues/11861)) ([25ee194](https://github.com/sanity-io/sanity/commit/25ee19461bb5c43ce9970ac5d34cd197ceb7e259)) by Pedro Bonamin (46196328+pedrobonamin@users.noreply.github.com)
* **core:** split creation event from mutation when editing drafts ([#11379](https://github.com/sanity-io/sanity/issues/11379)) ([bd3ebc3](https://github.com/sanity-io/sanity/commit/bd3ebc3bb27a59062576a8350b88d968f8bab177)) by Pedro Bonamin (46196328+pedrobonamin@users.noreply.github.com)
* **deps:** Update babel monorepo to ^7.28.6 ([#11876](https://github.com/sanity-io/sanity/issues/11876)) ([c86d4fb](https://github.com/sanity-io/sanity/commit/c86d4fb25421e864811dd09eae520d7d7d54a50f)) by renovate[bot] (29139614+renovate[bot]@users.noreply.github.com)
* **deps:** Update CodeMirror ([#11881](https://github.com/sanity-io/sanity/issues/11881)) ([ac97e5c](https://github.com/sanity-io/sanity/commit/ac97e5c98d45111af3d61155cf185e003c7a179a)) by renovate[bot] (29139614+renovate[bot]@users.noreply.github.com)
* **deps:** update dependency @sanity/client to ^7.14.0 ([#11908](https://github.com/sanity-io/sanity/issues/11908)) ([d4f6c5b](https://github.com/sanity-io/sanity/commit/d4f6c5be18e2f59130591156adea0e5ef0e28d43)) by renovate[bot] (29139614+renovate[bot]@users.noreply.github.com)
* **deps:** update dependency motion to ^12.26.2 ([#11882](https://github.com/sanity-io/sanity/issues/11882)) ([8ee723c](https://github.com/sanity-io/sanity/commit/8ee723cc1f3c470cad143f441342c01a4c49ddbd)) by renovate[bot] (29139614+renovate[bot]@users.noreply.github.com)
* **deps:** update dependency xstate to ^5.25.1 ([#11877](https://github.com/sanity-io/sanity/issues/11877)) ([977742e](https://github.com/sanity-io/sanity/commit/977742eba84c7beeecfa2c89fcf0c06c3d59aa08)) by renovate[bot] (29139614+renovate[bot]@users.noreply.github.com)
* **deps:** Update portabletext ([#11868](https://github.com/sanity-io/sanity/issues/11868)) ([c95b22a](https://github.com/sanity-io/sanity/commit/c95b22a25b97b8e28af8caa378113873dae92042)) by renovate[bot] (29139614+renovate[bot]@users.noreply.github.com)
* **deps:** Update portabletext ([#11912](https://github.com/sanity-io/sanity/issues/11912)) ([9c14402](https://github.com/sanity-io/sanity/commit/9c14402a54b45d51cfe016654a3f67d2adb9440a)) by renovate[bot] (29139614+renovate[bot]@users.noreply.github.com)
* fixes issue with loading esm cli bin ([#11919](https://github.com/sanity-io/sanity/issues/11919)) ([ed4bb07](https://github.com/sanity-io/sanity/commit/ed4bb078514ff915ff23724e90d47d9a3e9efe65)) by Binoy Patel (me@binoy.io)
* prevent published from being treated as a release ([#11871](https://github.com/sanity-io/sanity/issues/11871)) ([536f75b](https://github.com/sanity-io/sanity/commit/536f75bcc128b1f950c97e96408e0bfdb52d30af)) by Jordan Lawrence (jordanl17@me.com)
* **pte:** widen annotation popover default width ([#11807](https://github.com/sanity-io/sanity/issues/11807)) ([e8c84fa](https://github.com/sanity-io/sanity/commit/e8c84faad9bed0fc0afdc8627807be393db10970)) by Eoin Falconer (eoin.falc@gmail.com)
* resolve private asset cors issues, skip access policy checks for unsupported auth modes ([#11901](https://github.com/sanity-io/sanity/issues/11901)) ([e60346d](https://github.com/sanity-io/sanity/commit/e60346d9681840081b68a03fe18ce34d8e3a737a)) by Rupert Dunk (rupert@rupertdunk.com)
* **structure:** omit system bundles from versions in reference banner ([#11911](https://github.com/sanity-io/sanity/issues/11911)) ([a71e88e](https://github.com/sanity-io/sanity/commit/a71e88e4cad2ff43eb5acb40ab5bf68972b193ba)) by Pedro Bonamin (46196328+pedrobonamin@users.noreply.github.com)
* **studio:** handle emoji characters in workspace icon generation ([a6077fa](https://github.com/sanity-io/sanity/commit/a6077fab4288181d84cecbe6a83e996cc34c7ed4)) by Dain Cilke (dain.cilke@gmail.com)
* **test:** symlink in monorepo deps after installing ([#11905](https://github.com/sanity-io/sanity/issues/11905)) ([2b9d06b](https://github.com/sanity-io/sanity/commit/2b9d06bb967b1250a7ed6dab6a81a02c1f713c84)) by Kristoffer Brabrand (kristoffer@brabrand.no)

## [5.5.0](https://github.com/sanity-io/sanity/compare/v5.4.0...v5.5.0) (2026-01-19)

### Features

* **cli:** allow configuring schemaExtraction in sanity.cli.ts ([#11824](https://github.com/sanity-io/sanity/issues/11824)) ([6fd624b](https://github.com/sanity-io/sanity/commit/6fd624bc580db4886fa23a087774034fc8f49bd5)) by Kristoffer Brabrand (kristoffer@brabrand.no)
* **cli:** watch mode for schema extraction ([#11748](https://github.com/sanity-io/sanity/issues/11748)) ([459e8ca](https://github.com/sanity-io/sanity/commit/459e8ca4ec3b1814a897bd2092273d9f3ef0db6a)) by Kristoffer Brabrand (kristoffer@brabrand.no)
* **sanity:** add Vite plugin for automatic schema extraction ([#11760](https://github.com/sanity-io/sanity/issues/11760)) ([e0f78da](https://github.com/sanity-io/sanity/commit/e0f78dacbbaf9a6df10941ae821ef1ebe84e56f4)) by Kristoffer Brabrand (kristoffer@brabrand.no)

### Bug Fixes

* **cli:** upgrade `@sanity/export` to v6.0.3 ([#11862](https://github.com/sanity-io/sanity/issues/11862)) ([85b2f91](https://github.com/sanity-io/sanity/commit/85b2f91b6a39fe621ded3ec1b17a1fa41a7e40a0)) by Espen Hovlandsdal (espen@hovlandsdal.com)
* **core:** enable autofocus on reference input ([#11853](https://github.com/sanity-io/sanity/issues/11853)) ([753fce6](https://github.com/sanity-io/sanity/commit/753fce6e04796b80adc85fdeb7ca4ddc50ab51a6)) by Pedro Bonamin (46196328+pedrobonamin@users.noreply.github.com)
* **core:** reverts use `<Link>` for workspace switching ([#11844](https://github.com/sanity-io/sanity/issues/11844)) ([#11859](https://github.com/sanity-io/sanity/issues/11859)) ([f87a5eb](https://github.com/sanity-io/sanity/commit/f87a5ebc4d01f6e934dbbee8895079768359e74f)) by Pedro Bonamin (46196328+pedrobonamin@users.noreply.github.com)
* **core:** use `<Link>` for workspace switching ([#11844](https://github.com/sanity-io/sanity/issues/11844)) ([c89364c](https://github.com/sanity-io/sanity/commit/c89364ca06fe84eba1134043cf27bbcfc410ec16)) by Pedro Bonamin (46196328+pedrobonamin@users.noreply.github.com)
* **deps:** update dependency @sanity/export to ^6.0.5 ([#11863](https://github.com/sanity-io/sanity/issues/11863)) ([489ff2b](https://github.com/sanity-io/sanity/commit/489ff2b21b6031b0daa71aad94989beb4ed1f2bb)) by renovate[bot] (29139614+renovate[bot]@users.noreply.github.com)
* **deps:** update dependency @sanity/import to ^4.1.0 ([#11865](https://github.com/sanity-io/sanity/issues/11865)) ([c59cb53](https://github.com/sanity-io/sanity/commit/c59cb53a9a65878b4f2d22671086e4037296b6d3)) by renovate[bot] (29139614+renovate[bot]@users.noreply.github.com)
* **deps:** Update linters ([#11836](https://github.com/sanity-io/sanity/issues/11836)) ([1291698](https://github.com/sanity-io/sanity/commit/129169868d55217252c047fbe6b09dfda9d116ff)) by renovate[bot] (29139614+renovate[bot]@users.noreply.github.com)
* **docs:** Fix add function --example handling for media library function ([#11847](https://github.com/sanity-io/sanity/issues/11847)) ([14a2811](https://github.com/sanity-io/sanity/commit/14a281125411aa977224e62ee0543ad302a33112)) by Bram Doppen (bramdoppen@gmail.com)
* issue where padding bottom was too close to dialog, fixes [#11849](https://github.com/sanity-io/sanity/issues/11849) ([#11852](https://github.com/sanity-io/sanity/issues/11852)) ([e4e9c54](https://github.com/sanity-io/sanity/commit/e4e9c54721dcfcd1768ab3f3a55b9d8cf6a4402e)) by RitaDias (rita@sanity.io)
* missed scheduled draft ([#11860](https://github.com/sanity-io/sanity/issues/11860)) ([56c9ab0](https://github.com/sanity-io/sanity/commit/56c9ab039db83a55a177877f13b531e8c1314dd3)) by Jordan Lawrence (jordanl17@me.com)
* prevent disableTransition prop from leaking to DOM ([#11775](https://github.com/sanity-io/sanity/issues/11775)) ([bd6774b](https://github.com/sanity-io/sanity/commit/bd6774b4198f3450c2fb54ee4355619ee8dd43b1)) by Eoin Falconer (eoin.falc@gmail.com)

## [5.4.0](https://github.com/sanity-io/sanity/compare/v5.3.1...v5.4.0) (2026-01-15)

### Features

* add media-library-auto-alt-text function example ([#11337](https://github.com/sanity-io/sanity/issues/11337)) ([85d983d](https://github.com/sanity-io/sanity/commit/85d983d3e8752502dfda6253df5b2e176d92392a)) by Bram Doppen (bramdoppen@gmail.com)
* edit content of scheduled drafts ([#11692](https://github.com/sanity-io/sanity/issues/11692)) ([8862905](https://github.com/sanity-io/sanity/commit/8862905e93f3af7779f792b9c3d455573c5a88d7)) by Jordan Lawrence (jordanl17@me.com)

### Bug Fixes

* **core:** dont crash when image url string is passed to preview ([#6727](https://github.com/sanity-io/sanity/issues/6727)) ([98f37b8](https://github.com/sanity-io/sanity/commit/98f37b8b6656757d8babdb6fe0368c477cd33ba5)) by Fred Carlsen (fred@sjelfull.no)
* correct navigation function call for confirming drafts ([#11842](https://github.com/sanity-io/sanity/issues/11842)) ([d0c01bd](https://github.com/sanity-io/sanity/commit/d0c01bd2382cee42af4033ed2660639b4b9d37b0)) by Jordan Lawrence (jordanl17@me.com)
* correcting mismatch with filtering of CI for examples only changes ([#11831](https://github.com/sanity-io/sanity/issues/11831)) ([5cdb49d](https://github.com/sanity-io/sanity/commit/5cdb49da73f4ff1dd1155f276de3ee884875df77)) by Jordan Lawrence (jordanl17@me.com)
* **deps:** update dependency @sanity/import to ^4.0.4 ([#11832](https://github.com/sanity-io/sanity/issues/11832)) ([8bea477](https://github.com/sanity-io/sanity/commit/8bea477b3787d29c03fcd79dc9b7d1c22de6bdaa)) by renovate[bot] (29139614+renovate[bot]@users.noreply.github.com)
* **deps:** Update dev-non-major ([#11837](https://github.com/sanity-io/sanity/issues/11837)) ([6444584](https://github.com/sanity-io/sanity/commit/64445845eb189a8989e77b9110bbde3817e635db)) by renovate[bot] (29139614+renovate[bot]@users.noreply.github.com)
* **structure:** ensure close button is rightmost in split pane toolbar ([#11817](https://github.com/sanity-io/sanity/issues/11817)) ([2e8e974](https://github.com/sanity-io/sanity/commit/2e8e9740a0cf1b06faf96090c4fb46711fb530bc)) by Eoin Falconer (eoin.falc@gmail.com)
* **vision:** allow custom domains for saved query recall ([#11821](https://github.com/sanity-io/sanity/issues/11821)) ([dbf74ce](https://github.com/sanity-io/sanity/commit/dbf74ce69a60343f1cbae8217dbde75be21bd5f3)) by Eoin Falconer (eoin.falc@gmail.com)

## [5.3.1](https://github.com/sanity-io/sanity/compare/v5.3.0...v5.3.1) (2026-01-14)

### Bug Fixes

* **core:** use intent links for content releases navigation ([#11828](https://github.com/sanity-io/sanity/issues/11828)) ([79afdaa](https://github.com/sanity-io/sanity/commit/79afdaa626b6461db733ad5c1878ee91eba5f883)) by Pedro Bonamin (46196328+pedrobonamin@users.noreply.github.com)

## [5.3.0](https://github.com/sanity-io/sanity/compare/v5.2.0...v5.3.0) (2026-01-13)

### Features

* add thumbhash supoort for media-library ([76cda08](https://github.com/sanity-io/sanity/commit/76cda086e3138af4a28cda127260f0b530d9c3dc)) by Dan Groves (dan.groves@sanity.io)
* **cli:** add mcp configuration support for zed and opencode ([#11747](https://github.com/sanity-io/sanity/issues/11747)) ([30121a5](https://github.com/sanity-io/sanity/commit/30121a5fe05f02f7588932a0327dfc848d7c0c1e)) by James Woods (jwwoods01@gmail.com)
* enable private asset selection from media library ([#11756](https://github.com/sanity-io/sanity/issues/11756)) ([38a9241](https://github.com/sanity-io/sanity/commit/38a92411651da35566021383b48345479fc62051)) by Rupert Dunk (rupert@rupertdunk.com)
* GRO-4157 dynamic mcp init prompt ([#11555](https://github.com/sanity-io/sanity/issues/11555)) ([e6f4485](https://github.com/sanity-io/sanity/commit/e6f4485432679942aa53155363c97b73d77aceda)) by Matthew Ritter (matthew.ritter@sanity.io)
* log schema errors on extraction failure ([#10573](https://github.com/sanity-io/sanity/issues/10573)) ([321e16b](https://github.com/sanity-io/sanity/commit/321e16bb627ec55d82880a0bcb39ce686cac4309)) by Simeon Griggs (simeon@hey.com)
* make enhancedObjectDialog opt out ([#11802](https://github.com/sanity-io/sanity/issues/11802)) ([66ca5b8](https://github.com/sanity-io/sanity/commit/66ca5b8ef6ba0959a605665e553e28b6db0dafa8)) by RitaDias (rita@sanity.io)
* **sanity:** omit search weights when possible ([#7751](https://github.com/sanity-io/sanity/issues/7751)) ([921efbb](https://github.com/sanity-io/sanity/commit/921efbbd4d90fdbdae94cc2a3e31771134f94e11)) by Ash (ash@sanity.io)
* **telemetry:** add Core Web Vitals tracking via web-vitals library ([#11765](https://github.com/sanity-io/sanity/issues/11765)) ([39d0134](https://github.com/sanity-io/sanity/commit/39d01342e22e750ed78b8593a48379478fa5ef21)) by David Annez (david.annez@gmail.com)
* **telemetry:** enrich events with Studio context ([#11764](https://github.com/sanity-io/sanity/issues/11764)) ([e6011be](https://github.com/sanity-io/sanity/commit/e6011be4ca845fa247364d4be338f5bad0f3c957)) by David Annez (david.annez@gmail.com)
* **typegen:** add ArrayOf utility type for inline object array members ([#11698](https://github.com/sanity-io/sanity/issues/11698)) ([895b404](https://github.com/sanity-io/sanity/commit/895b404899446c0dec5c5e130cefaa645fccde3e)) by Kristoffer Brabrand (kristoffer@brabrand.no)
* warning on releases overview when release has missed intended publish date ([#11631](https://github.com/sanity-io/sanity/issues/11631)) ([128296c](https://github.com/sanity-io/sanity/commit/128296cc04fff5fccc83ccc94fc18e54b4cd21f7)) by Jordan Lawrence (jordanl17@me.com)

### Bug Fixes

* **cli:** improve autoUpdates config upgrade message ([#10778](https://github.com/sanity-io/sanity/issues/10778)) ([5e9770d](https://github.com/sanity-io/sanity/commit/5e9770d0324b351fdefe5a3100c3042dce144abe)) by Filips Alpe (filips.alpe@gmail.com)
* **cli:** prevent file descriptor leak in dataset import ([#11687](https://github.com/sanity-io/sanity/issues/11687)) ([fd350a7](https://github.com/sanity-io/sanity/commit/fd350a7a7120066ba5f1f28b55ba2e7e7d50c6c1)) by Ryan Bonial (4294665+ryanbonial@users.noreply.github.com)
* **deps:** update dependency @sanity/import to ^4.0.3 ([#11735](https://github.com/sanity-io/sanity/issues/11735)) ([679e81d](https://github.com/sanity-io/sanity/commit/679e81db41de790edfe0f23ab2a4d0a00898b838)) by renovate[bot] (29139614+renovate[bot]@users.noreply.github.com)
* **deps:** update dependency motion to ^12.25.0 ([#11791](https://github.com/sanity-io/sanity/issues/11791)) ([daa18a1](https://github.com/sanity-io/sanity/commit/daa18a10b4f7553067848818bb8f6ea489a9385b)) by renovate[bot] (29139614+renovate[bot]@users.noreply.github.com)
* **deps:** Update linters ([#11769](https://github.com/sanity-io/sanity/issues/11769)) ([c9adfbc](https://github.com/sanity-io/sanity/commit/c9adfbc259d22a42743638dcfa2dec0be8fa8a49)) by renovate[bot] (29139614+renovate[bot]@users.noreply.github.com)
* **deps:** Update portabletext ([#11740](https://github.com/sanity-io/sanity/issues/11740)) ([62a63ce](https://github.com/sanity-io/sanity/commit/62a63ce9a2dcfcc88d899506bb4532b92e7d3c42)) by renovate[bot] (29139614+renovate[bot]@users.noreply.github.com)
* **deps:** Update portabletext ([#11797](https://github.com/sanity-io/sanity/issues/11797)) ([7b25305](https://github.com/sanity-io/sanity/commit/7b25305a78cd93a4bbe1c2cecbcfad5161492349)) by renovate[bot] (29139614+renovate[bot]@users.noreply.github.com)
* **form:** sanitize timezone storage keys for datetime fields in arrays ([#11683](https://github.com/sanity-io/sanity/issues/11683)) ([0e6cb20](https://github.com/sanity-io/sanity/commit/0e6cb2006df29cf52a855417b8b3bbc408b28cdb)) by David Annez (david.annez@gmail.com)
* **linter:** enforce no unnecessary boolean literal comparisons ([#11734](https://github.com/sanity-io/sanity/issues/11734)) ([94462ad](https://github.com/sanity-io/sanity/commit/94462ad1f55c5a809f030ab21db5148bf921726b)) by Cody Olsen (81981+stipsan@users.noreply.github.com)
* **presentation:** render "Presentation" in page title when `options.title` is not passed ([#11784](https://github.com/sanity-io/sanity/issues/11784)) ([d3adc83](https://github.com/sanity-io/sanity/commit/d3adc837a12cf95166b4a24702e013492c482dc5)) by Adam Söderström (adam.soderstrom@noaignite.com)
* removing the deletion of drafts when creating scheduled drafts ([#11744](https://github.com/sanity-io/sanity/issues/11744)) ([c54a29e](https://github.com/sanity-io/sanity/commit/c54a29e8a10dd4f3f063b5a58cca00d9057c5000)) by Jordan Lawrence (jordanl17@me.com)
* **sanity:** add support for anonymous versions in `useDocumentIdStack` ([a56390d](https://github.com/sanity-io/sanity/commit/a56390dcaa0a7a9540fe2fa8ec47cfefc4c7ec5e)) by Ash (ash@sanity.io)
* **sanity:** allow display of anonymous versions in document comparison tool ([3bd4bf3](https://github.com/sanity-io/sanity/commit/3bd4bf3b14f7460778936cb22a7eb21173049ed8)) by Ash (ash@sanity.io)
* **sanity:** read-only state of documents outside of globally selected anonymous bundle ([0b83c89](https://github.com/sanity-io/sanity/commit/0b83c899a022f1ba801eff37b58fbedf646bd0ce)) by Ash (ash@sanity.io)
* **sanity:** render `DocumentNotInReleaseBanner` when document has no version in globally selected anonymous bundle ([0a14cf5](https://github.com/sanity-io/sanity/commit/0a14cf5d42b62c0edcfefeb7d01910aef31235a7)) by Ash (ash@sanity.io)
* **sanity:** support anonymous bundles in `DocumentNotInReleaseBanner` ([1beb5f0](https://github.com/sanity-io/sanity/commit/1beb5f080699c064b7f85645af200b1842a68c51)) by Ash (ash@sanity.io)
* scheduled versions disable delete action ([#11798](https://github.com/sanity-io/sanity/issues/11798)) ([43fa9d9](https://github.com/sanity-io/sanity/commit/43fa9d948aaac2a0b5b53ceb3e395bb52141b47e)) by Jordan Lawrence (jordanl17@me.com)
* **structure:** thread sortOrder through preview system for viewOptions ([#11625](https://github.com/sanity-io/sanity/issues/11625)) ([a87917c](https://github.com/sanity-io/sanity/commit/a87917c6e47fc51a003348dbab1abf304005c9ce)) by David Annez (david.annez@gmail.com)
* **typegen:** preserve non-identifier keys in generated types ([#11736](https://github.com/sanity-io/sanity/issues/11736)) ([eaccb7a](https://github.com/sanity-io/sanity/commit/eaccb7a9502e9d50b60dc77f08ecac99c4688270)) by Noah Gentile (nkgentile@users.noreply.github.com)
* **vitest:** migrate Date, Worker, and Observer mocking to v4 API ([#11754](https://github.com/sanity-io/sanity/issues/11754)) ([20caed1](https://github.com/sanity-io/sanity/commit/20caed10d7531f82167354623799371e580449be)) by Copilot (198982749+Copilot@users.noreply.github.com)

## [5.2.0](https://github.com/sanity-io/sanity/compare/v5.1.0...v5.2.0) (2026-01-07)

### Features

* add @sanity/sveltekit support to typegen query detection ([#11659](https://github.com/sanity-io/sanity/issues/11659)) ([7926a94](https://github.com/sanity-io/sanity/commit/7926a94242ae4d99cf51f0b6fbacb941aab34717)) by Copilot (198982749+Copilot@users.noreply.github.com)
* add Scheduled Drafts menu item to the releases navbar ([#11202](https://github.com/sanity-io/sanity/issues/11202)) ([2b27e00](https://github.com/sanity-io/sanity/commit/2b27e008d30c5eb684137ce8b370bad67996bb2a)) by Jordan Lawrence (jordanl17@me.com)
* **codegen:** support `.svelte` files ([#11677](https://github.com/sanity-io/sanity/issues/11677)) ([268ce47](https://github.com/sanity-io/sanity/commit/268ce47759038e1fdbbc8ba6773932999fafb75f)) by Cody Olsen (81981+stipsan@users.noreply.github.com)
* **core:** weight `mode` param on create intents ([#5762](https://github.com/sanity-io/sanity/issues/5762)) ([8dae9a7](https://github.com/sanity-io/sanity/commit/8dae9a7bb632ce67a2d777b40a0f051c041dd5d4)) by Rupert Dunk (rupert@rupertdunk.com)
* update ResourceMenu studio version and registration ([#11520](https://github.com/sanity-io/sanity/issues/11520)) ([6b48277](https://github.com/sanity-io/sanity/commit/6b482776044f7be5b057578e6c95b5fe63703c89)) by Dain Cilke (dain.cilke@gmail.com)

### Bug Fixes

* **cli:** update init output docs command text ([#10074](https://github.com/sanity-io/sanity/issues/10074)) ([ad1c6bd](https://github.com/sanity-io/sanity/commit/ad1c6bd7065820824e333395194c7a486a9a06a3)) by Mark Michon (mark.michon@sanity.io)
* **codegen,cli:** handle CSS imports when require(esm) happens ([#11701](https://github.com/sanity-io/sanity/issues/11701)) ([8be4aa6](https://github.com/sanity-io/sanity/commit/8be4aa6b54f91e8c012782cf969fdb55c9a0c473)) by Cody Olsen (81981+stipsan@users.noreply.github.com)
* **codegen:** don't warn on `import.meta.hot` ([#11726](https://github.com/sanity-io/sanity/issues/11726)) ([7f5bae1](https://github.com/sanity-io/sanity/commit/7f5bae1a9bbfd109b1cb1950c2b70fde6e3bdce2)) by Cody Olsen (81981+stipsan@users.noreply.github.com)
* **core:** ensure `_type` is set on initial value templates ([#11621](https://github.com/sanity-io/sanity/issues/11621)) ([0378dce](https://github.com/sanity-io/sanity/commit/0378dce55746936e8becf71e83d15bda97efaa2f)) by Bjørge Næss (bjoerge@gmail.com)
* **core:** remove redundant tooltips from workspace menu buttons ([#11448](https://github.com/sanity-io/sanity/issues/11448)) ([a8977ac](https://github.com/sanity-io/sanity/commit/a8977ac71b23f7e77c9d8dac2e8681514753d66a)) by David Annez (david.annez@gmail.com)
* **deps:** Update CodeMirror ([#11640](https://github.com/sanity-io/sanity/issues/11640)) ([33ffc37](https://github.com/sanity-io/sanity/commit/33ffc37db7ba079320e1f55d25765bb78932701e)) by renovate[bot] (29139614+renovate[bot]@users.noreply.github.com)
* **deps:** update dependency @sanity/client to ^7.14.0 ([#11691](https://github.com/sanity-io/sanity/issues/11691)) ([17d8aac](https://github.com/sanity-io/sanity/commit/17d8aac058bb96b2e3cd4083e5e4fdb21a7754c0)) by renovate[bot] (29139614+renovate[bot]@users.noreply.github.com)
* **deps:** update dependency @sanity/insert-menu to v3.0.3 ([#11643](https://github.com/sanity-io/sanity/issues/11643)) ([9360af4](https://github.com/sanity-io/sanity/commit/9360af46dbe0c944e4a7ddd916335be99e1f094c)) by renovate[bot] (29139614+renovate[bot]@users.noreply.github.com)
* **deps:** update dependency @sanity/preview-url-secret to ^4.0.2 ([#11644](https://github.com/sanity-io/sanity/issues/11644)) ([1d62afb](https://github.com/sanity-io/sanity/commit/1d62afb00b8b64a70528a943cb67786011cc39f9)) by renovate[bot] (29139614+renovate[bot]@users.noreply.github.com)
* **deps:** update dependency groq-js to ^1.24.1 ([#11679](https://github.com/sanity-io/sanity/issues/11679)) ([ce27be7](https://github.com/sanity-io/sanity/commit/ce27be7364e6d42bdff64d2477173f60d8274a62)) by renovate[bot] (29139614+renovate[bot]@users.noreply.github.com)
* **deps:** update dependency groq-js to ^1.25.0 ([#11697](https://github.com/sanity-io/sanity/issues/11697)) ([a58262b](https://github.com/sanity-io/sanity/commit/a58262bac5a0b7c97dad514910af6c9153a37426)) by renovate[bot] (29139614+renovate[bot]@users.noreply.github.com)
* **deps:** Update dev-non-major ([#11641](https://github.com/sanity-io/sanity/issues/11641)) ([6f25f33](https://github.com/sanity-io/sanity/commit/6f25f33cfe282c00d5212435da58ebb78722fe27)) by renovate[bot] (29139614+renovate[bot]@users.noreply.github.com)
* **deps:** Update dev-non-major ([#11673](https://github.com/sanity-io/sanity/issues/11673)) ([54c30a6](https://github.com/sanity-io/sanity/commit/54c30a65e5c9867753dc236e6f95bb7fd46c249c)) by renovate[bot] (29139614+renovate[bot]@users.noreply.github.com)
* **deps:** Update portabletext ([#11646](https://github.com/sanity-io/sanity/issues/11646)) ([795e94b](https://github.com/sanity-io/sanity/commit/795e94bb6f0e3dd13d6da4c6c71a214aa6b4f441)) by renovate[bot] (29139614+renovate[bot]@users.noreply.github.com)
* **deps:** Update portabletext ([#11681](https://github.com/sanity-io/sanity/issues/11681)) ([72daebe](https://github.com/sanity-io/sanity/commit/72daebe63517d22764f68504d4cc2ec3830bafbf)) by renovate[bot] (29139614+renovate[bot]@users.noreply.github.com)
* **form:** pass current document to reference filter function ([#11619](https://github.com/sanity-io/sanity/issues/11619)) ([226d150](https://github.com/sanity-io/sanity/commit/226d15052b059378961d3823805854f7ff8421c8)) by Bjørge Næss (bjoerge@gmail.com)
* **preview:** don't show schema icon when prepare() omits media ([#11623](https://github.com/sanity-io/sanity/issues/11623)) ([2878756](https://github.com/sanity-io/sanity/commit/28787561e762cdf24d49428a07b523657da8e77d)) by David Annez (david.annez@gmail.com)
* **releases:** don't validate references in releases ([#11622](https://github.com/sanity-io/sanity/issues/11622)) ([dd33f5b](https://github.com/sanity-io/sanity/commit/dd33f5b97528b9db17acc23fec82d4cfc410cf27)) by Bjørge Næss (bjoerge@gmail.com)
* **releases:** hide 'Copy to' context menu if no drafts or releases ([#11616](https://github.com/sanity-io/sanity/issues/11616)) ([946d211](https://github.com/sanity-io/sanity/commit/946d211bd95b01d76677f7ca9841099c6321f6db)) by Bjørge Næss (bjoerge@gmail.com)
* remove `ServerStyleSheet` that snuck back in ([#11664](https://github.com/sanity-io/sanity/issues/11664)) ([029f8fe](https://github.com/sanity-io/sanity/commit/029f8fe061e8a2fbb0fedde3172e406a14003217)) by Cody Olsen (81981+stipsan@users.noreply.github.com)
* **sanity:** allow display of anonymous versions in history inspector ([#11702](https://github.com/sanity-io/sanity/issues/11702)) ([26e2519](https://github.com/sanity-io/sanity/commit/26e2519a62f22ae9faf8264490f707e0d43e1e50)) by Ash (ash@sanity.io)
* **structure:** add clickOutside workaround for nested modals ([#11617](https://github.com/sanity-io/sanity/issues/11617)) ([49d252d](https://github.com/sanity-io/sanity/commit/49d252dcab140699590df3536efe9b6d08f0073f)) by Bjørge Næss (bjoerge@gmail.com)
* temporary pin `@sanity/migrate` to `5.1.0` ([#11656](https://github.com/sanity-io/sanity/issues/11656)) ([296c398](https://github.com/sanity-io/sanity/commit/296c398a3e135feeab60a4d764674ca95f3e6f52)) by Cody Olsen (81981+stipsan@users.noreply.github.com)
* timing issues causing test flake ([#11627](https://github.com/sanity-io/sanity/issues/11627)) ([3b99e38](https://github.com/sanity-io/sanity/commit/3b99e38be84bc3bbc4d8c9805e29b1bdb5855084)) by Jordan Lawrence (jordanl17@me.com)
* update recent search version to 3 and improve search sanitization logic ([#11620](https://github.com/sanity-io/sanity/issues/11620)) ([ee5da89](https://github.com/sanity-io/sanity/commit/ee5da89184902032f2f6ccbd937aa8c541344394)) by Jordan Lawrence (jordanl17@me.com)
* **validation:** extract Rule.fields() from nested Rule.all() and Rule.either() ([#11685](https://github.com/sanity-io/sanity/issues/11685)) ([ef88ca9](https://github.com/sanity-io/sanity/commit/ef88ca91c175356ce7ccb3edf9d0f5ed4a76f9b1)) by David Annez (david.annez@gmail.com)

## [5.1.0](https://github.com/sanity-io/sanity/compare/v5.0.1...v5.1.0) (2025-12-22)

### Features

* **liveManifest:** include bundleVersion in manifest ([9ceb4a9](https://github.com/sanity-io/sanity/commit/9ceb4a9033a4e4b00e6a416c8ef0a405ab3142da)) by Dain Cilke (dain.cilke@gmail.com)
* show selected non-release bundle name in global perspective menu ([#11600](https://github.com/sanity-io/sanity/issues/11600)) ([80653f7](https://github.com/sanity-io/sanity/commit/80653f7667cdbc59adacf021b02378aa23d4e439)) by Bjørge Næss (bjoerge@gmail.com)
* **structure:** display version chips for non-release-bundles ([#11601](https://github.com/sanity-io/sanity/issues/11601)) ([f441eea](https://github.com/sanity-io/sanity/commit/f441eea71bfa91b2249c6033d2912ec694fc522e)) by Bjørge Næss (bjoerge@gmail.com)
* support discard, delete, and duplicate for non-release versions ([#11603](https://github.com/sanity-io/sanity/issues/11603)) ([3b26890](https://github.com/sanity-io/sanity/commit/3b26890238ca1d98aa56134ab7665f87a2dfb676)) by Bjørge Næss (bjoerge@gmail.com)
* **toggles:** fail open schema and manifest toggles ([d496806](https://github.com/sanity-io/sanity/commit/d496806f046a27aa3223f4a4c73c14af5eae6b8d)) by Dain Cilke (dain.cilke@gmail.com)

### Bug Fixes

* **core:** test schema type for ancestor file and image type ([#11592](https://github.com/sanity-io/sanity/issues/11592)) ([d0a0119](https://github.com/sanity-io/sanity/commit/d0a0119c0c1e2e0b30401aa035b9399f4ee9fb42)) by Per-Kristian Nordnes (per.kristian.nordnes@gmail.com)
* **core:** void selectedReleaseId if bundle is outside a release ([#11595](https://github.com/sanity-io/sanity/issues/11595)) ([e256c05](https://github.com/sanity-io/sanity/commit/e256c0554f42d014a932d4e997cc72c31d70989a)) by Bjørge Næss (bjoerge@gmail.com)
* **form:** re-enable editing liveEdit documents in published perspective ([#11608](https://github.com/sanity-io/sanity/issues/11608)) ([df4d72c](https://github.com/sanity-io/sanity/commit/df4d72cb4578254fab4d8c4810cf4d9282d15838)) by Bjørge Næss (bjoerge@gmail.com)
* **releases:** pass through publish action in version context ([#11598](https://github.com/sanity-io/sanity/issues/11598)) ([a0b47a9](https://github.com/sanity-io/sanity/commit/a0b47a9932b69daab414092d76a302d765996fab)) by Bjørge Næss (bjoerge@gmail.com)
* **sanity:** fix false positive reference validation for release docs ([#11610](https://github.com/sanity-io/sanity/issues/11610)) ([588a76d](https://github.com/sanity-io/sanity/commit/588a76d788347f805d7d8abe101fa70cdc863a7f)) by Bjørge Næss (bjoerge@gmail.com)
* show publish as primary action for non-release versions ([#11602](https://github.com/sanity-io/sanity/issues/11602)) ([a8190f8](https://github.com/sanity-io/sanity/commit/a8190f8806578b0bc2c0a8ef6ab7249465ffe832)) by Bjørge Næss (bjoerge@gmail.com)
* **structure:** consider selected bundle in "reference changed" check ([#11611](https://github.com/sanity-io/sanity/issues/11611)) ([44a8f20](https://github.com/sanity-io/sanity/commit/44a8f20193ac791b983bdb5763135f4bad55f1bd)) by Bjørge Næss (bjoerge@gmail.com)
* **structure:** fix unstyled text on publish action tooltip ([#11593](https://github.com/sanity-io/sanity/issues/11593)) ([e4b29c6](https://github.com/sanity-io/sanity/commit/e4b29c6836f5b56aced985c3b452d3becc1929cb)) by Bjørge Næss (bjoerge@gmail.com)
* **structure:** hide add to release banner for non-release versions ([#11596](https://github.com/sanity-io/sanity/issues/11596)) ([c2c10c1](https://github.com/sanity-io/sanity/commit/c2c10c15432161577da9e0717c00a01faad1f1f0)) by Bjørge Næss (bjoerge@gmail.com)
* **structure:** void documentActionProps.release for non-release versions ([#11597](https://github.com/sanity-io/sanity/issues/11597)) ([dfae558](https://github.com/sanity-io/sanity/commit/dfae558a35a0c92b518f474f6b485b11bcc642cc)) by Bjørge Næss (bjoerge@gmail.com)

## [5.0.1](https://github.com/sanity-io/sanity/compare/v5.0.0...v5.0.1) (2025-12-17)

### Bug Fixes

* **deps:** update dependency @portabletext/editor to v4 ([#11532](https://github.com/sanity-io/sanity/issues/11532)) ([36ff000](https://github.com/sanity-io/sanity/commit/36ff000eb5532b8b33421328c64fb68748d23c83)) by renovate[bot] (29139614+renovate[bot]@users.noreply.github.com)
* **deps:** update dependency @portabletext/plugin-one-line to v4 ([#11536](https://github.com/sanity-io/sanity/issues/11536)) ([0cb97d9](https://github.com/sanity-io/sanity/commit/0cb97d93b812622ac6b6a5853c13de3fa6981c7e)) by renovate[bot] (29139614+renovate[bot]@users.noreply.github.com)
* **deps:** update dependency @sanity/import to v4 ([#11553](https://github.com/sanity-io/sanity/issues/11553)) ([a4b0a3f](https://github.com/sanity-io/sanity/commit/a4b0a3fc3c99776703033078014779be0799bc89)) by Cody Olsen (81981+stipsan@users.noreply.github.com)
* **deps:** update dependency @sanity/insert-menu to v3 ([#11559](https://github.com/sanity-io/sanity/issues/11559)) ([90dfc47](https://github.com/sanity-io/sanity/commit/90dfc4736f9392df473e6c0a3167f97fe619509f)) by renovate[bot] (29139614+renovate[bot]@users.noreply.github.com)
* **deps:** update dependency @sanity/insert-menu to v3.0.2 ([#11572](https://github.com/sanity-io/sanity/issues/11572)) ([a6264ef](https://github.com/sanity-io/sanity/commit/a6264ef21b72407a9c60e106cc19e9578071fccb)) by renovate[bot] (29139614+renovate[bot]@users.noreply.github.com)
* **deps:** update dependency @sanity/preview-url-secret to ^4.0.1 ([#11573](https://github.com/sanity-io/sanity/issues/11573)) ([e05918f](https://github.com/sanity-io/sanity/commit/e05918f39ac19e0fc59fb29d0c684bf527f195b1)) by renovate[bot] (29139614+renovate[bot]@users.noreply.github.com)
* **deps:** update dependency @sanity/preview-url-secret to v4 ([#11560](https://github.com/sanity-io/sanity/issues/11560)) ([f86089d](https://github.com/sanity-io/sanity/commit/f86089d40e6761ce3eb7a2e3c72ad537b9e50f8d)) by renovate[bot] (29139614+renovate[bot]@users.noreply.github.com)
* **deps:** update dependency groq-js to ^1.24.0 ([#11534](https://github.com/sanity-io/sanity/issues/11534)) ([e1c46d5](https://github.com/sanity-io/sanity/commit/e1c46d572cf703090eb4fd224486ebab1e6b9b4b)) by renovate[bot] (29139614+renovate[bot]@users.noreply.github.com)
* **deps:** update dependency motion to ^12.23.26 ([#11552](https://github.com/sanity-io/sanity/issues/11552)) ([57c9f1c](https://github.com/sanity-io/sanity/commit/57c9f1cdee254606165cb12ba343087adbe5c8d3)) by renovate[bot] (29139614+renovate[bot]@users.noreply.github.com)
* **deps:** update dependency xstate to ^5.25.0 ([#11542](https://github.com/sanity-io/sanity/issues/11542)) ([ec49ea1](https://github.com/sanity-io/sanity/commit/ec49ea1f7eca94e06eec858913fec6829c2899b5)) by renovate[bot] (29139614+renovate[bot]@users.noreply.github.com)
* **deps:** Update dev-non-major ([#11574](https://github.com/sanity-io/sanity/issues/11574)) ([1d0f1cb](https://github.com/sanity-io/sanity/commit/1d0f1cb5e23f5ea7749a2b7ffdb050b636847554)) by renovate[bot] (29139614+renovate[bot]@users.noreply.github.com)
* **deps:** Update dev-non-major to ^2.4.0 ([#11544](https://github.com/sanity-io/sanity/issues/11544)) ([19b1b9e](https://github.com/sanity-io/sanity/commit/19b1b9ec8d3b000172423a75bd964beaeab2f148)) by renovate[bot] (29139614+renovate[bot]@users.noreply.github.com)
* **deps:** Update portabletext ([#11531](https://github.com/sanity-io/sanity/issues/11531)) ([9acea25](https://github.com/sanity-io/sanity/commit/9acea25826b80a3886b7ee6abc7541bde7d4cea3)) by renovate[bot] (29139614+renovate[bot]@users.noreply.github.com)
* **deps:** Update portabletext ([#11570](https://github.com/sanity-io/sanity/issues/11570)) ([c798574](https://github.com/sanity-io/sanity/commit/c798574f2bea921f5c562c2c981e99cc4e542a7f)) by renovate[bot] (29139614+renovate[bot]@users.noreply.github.com)
* **deps:** Update portabletext to v5 (major) ([#11537](https://github.com/sanity-io/sanity/issues/11537)) ([33f7115](https://github.com/sanity-io/sanity/commit/33f71158a67aa4b42f3163cf4615b379c3206130)) by renovate[bot] (29139614+renovate[bot]@users.noreply.github.com)
* put back missing support for file extension type file accept ([#11582](https://github.com/sanity-io/sanity/issues/11582)) ([b3a4fe2](https://github.com/sanity-io/sanity/commit/b3a4fe2b2feeca7e477a34994b21b9bd1af3038f)) by Per-Kristian Nordnes (per.kristian.nordnes@gmail.com)
* **schema:** sort out conflict between hoisted ref types and other types ([#11579](https://github.com/sanity-io/sanity/issues/11579)) ([85d65b1](https://github.com/sanity-io/sanity/commit/85d65b166b4597ce15a7b73b9e86821ab39563f4)) by Kristoffer Brabrand (kristoffer@brabrand.no)

## [5.0.0](https://github.com/sanity-io/sanity/compare/v4.22.0...v5.0.0) (2025-12-16)

### ⚠ BREAKING CHANGES

* **schema:** add schema inline hoisting (#11521)
* **typegen:** return same case when generating types (#11330)
* drop support for react < 19.2 (#11383)

### Features

* **core:** enable typographic behaviors in Portable Text Inputs by default ([eaffcde](https://github.com/sanity-io/sanity/commit/eaffcdec863fa70f1006bef62c2c3cbb86517171)) by Christian Hamburger Grøngaard (christian.groengaard@sanity.io)
* **schema:** add schema inline hoisting ([#11521](https://github.com/sanity-io/sanity/issues/11521)) ([f81e3cc](https://github.com/sanity-io/sanity/commit/f81e3cc03f9a8dfaeac7ffd2ac890346225be447)) by Kristoffer Brabrand (kristoffer@brabrand.no)
* **schema:** hoist reference types and use inline objects to reference them ([#11471](https://github.com/sanity-io/sanity/issues/11471)) ([16ce107](https://github.com/sanity-io/sanity/commit/16ce1075f8b3d3a6b0c0edec8fe1fa9500baef45)) by Kristoffer Brabrand (kristoffer@brabrand.no)
* **typegen:** memoizations, refactoring add improved progress reporting ([#10294](https://github.com/sanity-io/sanity/issues/10294)) ([5d6ac17](https://github.com/sanity-io/sanity/commit/5d6ac171739442c4db418eed8176d1845cb8181a)), closes [#8950](https://github.com/sanity-io/sanity/issues/8950) by Kristoffer Brabrand (kristoffer@brabrand.no)
* **typegen:** return same case when generating types ([#11330](https://github.com/sanity-io/sanity/issues/11330)) ([0402647](https://github.com/sanity-io/sanity/commit/0402647eb06a4dde3d1c93ebf70192c47ee52e36)) by Sindre Gulseth (sgulseth@gmail.com)

### Bug Fixes

* drop support for react < 19.2 ([#11383](https://github.com/sanity-io/sanity/issues/11383)) ([169be63](https://github.com/sanity-io/sanity/commit/169be63ead210763b7cef232e263b93ffd3b80dd)) by Bjørge Næss (bjoerge@gmail.com)

## [4.22.0](https://github.com/sanity-io/sanity/compare/v4.21.1...v4.22.0) (2025-12-16)

### Features

* **cors:** add registration to cors error screen ([#11484](https://github.com/sanity-io/sanity/issues/11484)) ([7b8e9be](https://github.com/sanity-io/sanity/commit/7b8e9bee8dab6d538ca99c9aa83af7397f7f74f9)) by Dain Cilke (dain.cilke@gmail.com)
* **sanity:** enable editing canvas documents ([#11421](https://github.com/sanity-io/sanity/issues/11421)) ([cb8ed7d](https://github.com/sanity-io/sanity/commit/cb8ed7d8979d96bd4ffe3ed474fd69462654bc48)) by Josef Hlavacek (josef.hlavacek@sanity.io)
* **structure:** support linking to documents in focus mode ([#11489](https://github.com/sanity-io/sanity/issues/11489)) ([cb74919](https://github.com/sanity-io/sanity/commit/cb74919e6dc18d828ffd3715791c71f9d08619b7)) by Bjørge Næss (bjoerge@gmail.com)
* update mcp configured prompt text ([#11514](https://github.com/sanity-io/sanity/issues/11514)) ([b595fee](https://github.com/sanity-io/sanity/commit/b595fee91a0f780b99ab0adaa593839df30f6cf7)) by Matthew Ritter (matthew.ritter@sanity.io)

### Bug Fixes

* **cli:** handle sanity binary as esm/cjs/executable ([#11460](https://github.com/sanity-io/sanity/issues/11460)) ([e88b4b7](https://github.com/sanity-io/sanity/commit/e88b4b7d96e1a8e446270d8fe46f56bab2d59606)) by Espen Hovlandsdal (espen@hovlandsdal.com)
* **cli:** mark react < 19.2.2 as deprecated ([#11482](https://github.com/sanity-io/sanity/issues/11482)) ([217ee0a](https://github.com/sanity-io/sanity/commit/217ee0a416e4d59cd9e929608136723a3f5ecaaa)) by Bjørge Næss (bjoerge@gmail.com)
* **cli:** pass releasesOperation to @sanity/import when using --replace or --missing ([#11515](https://github.com/sanity-io/sanity/issues/11515)) ([f4d980e](https://github.com/sanity-io/sanity/commit/f4d980e78b45751acc3dd5183000278bbf854407)) by Tonina Zhelyazkova (zhelyazkova.tonina@gmail.com)
* **cli:** remove missing appId warning from sanity dev ([#11476](https://github.com/sanity-io/sanity/issues/11476)) ([1a087f8](https://github.com/sanity-io/sanity/commit/1a087f836e104bbccafc4e50edf2300b24d5d7df)) by Bjørge Næss (bjoerge@gmail.com)
* **cli:** telemetry in MCP commands ([#11487](https://github.com/sanity-io/sanity/issues/11487)) ([9e805d6](https://github.com/sanity-io/sanity/commit/9e805d64ae4e7f36c4bdc6632789cfd7aedab6a8)) by James Woods (jwwoods01@gmail.com)
* **cli:** update runtime commands ([#11513](https://github.com/sanity-io/sanity/issues/11513)) ([6f9ae4f](https://github.com/sanity-io/sanity/commit/6f9ae4f90456f5b592363aba4c188b24f3d38d4c)) by Taylor Beseda (tbeseda@gmail.com)
* delete all versions ([#11474](https://github.com/sanity-io/sanity/issues/11474)) ([78c96f1](https://github.com/sanity-io/sanity/commit/78c96f14d888e4fe253b061f31e320435b6d6b11)) by Jordan Lawrence (jordanl17@me.com)
* **deps:** add `sanity` to peerDependencies in @sanity/vision ([#11480](https://github.com/sanity-io/sanity/issues/11480)) ([69cd79b](https://github.com/sanity-io/sanity/commit/69cd79b38fe15f0cbb3c099b3ea64de55f5cf1f2)) by Robbie Wadley (robbiethewadley@gmail.com)
* **deps:** pin `isomorphic-dompurify` to solve `jsdom` errors on next.js ([#11497](https://github.com/sanity-io/sanity/issues/11497)) ([d63ef28](https://github.com/sanity-io/sanity/commit/d63ef282808147ca675864b1c977c8fe4783ee5f)) by Cody Olsen (81981+stipsan@users.noreply.github.com)
* **deps:** update dependency @sanity/export to ^6.0.2 ([#11491](https://github.com/sanity-io/sanity/issues/11491)) ([3aa21a9](https://github.com/sanity-io/sanity/commit/3aa21a9ffce330b81024893dba78c820cba96735)) by renovate[bot] (29139614+renovate[bot]@users.noreply.github.com)
* **deps:** Update dev-non-major ([#11494](https://github.com/sanity-io/sanity/issues/11494)) ([2973d7d](https://github.com/sanity-io/sanity/commit/2973d7dc4fbab38dba7512e020a6d1d96f3f671a)) by renovate[bot] (29139614+renovate[bot]@users.noreply.github.com)
* **deps:** Update portabletext ([#11450](https://github.com/sanity-io/sanity/issues/11450)) ([735f7b4](https://github.com/sanity-io/sanity/commit/735f7b4d1c92d243abce393464197f058278b25d)) by renovate[bot] (29139614+renovate[bot]@users.noreply.github.com)
* **deps:** Update portabletext ([#11518](https://github.com/sanity-io/sanity/issues/11518)) ([f2adcc3](https://github.com/sanity-io/sanity/commit/f2adcc39c4c0c003ae823e7b6da24cee45d35d48)) by renovate[bot] (29139614+renovate[bot]@users.noreply.github.com)
* excluding releases and scheduled plugins from list of plugins to reroute ([#11505](https://github.com/sanity-io/sanity/issues/11505)) ([6f19a3c](https://github.com/sanity-io/sanity/commit/6f19a3c31a8c687f44a17f2acf5a29480112aa23)) by Jordan Lawrence (jordanl17@me.com)
* fix issue where backward drag and selecting text in fullscreen pte would skip the focus ([#11492](https://github.com/sanity-io/sanity/issues/11492)) ([b47f9f6](https://github.com/sanity-io/sanity/commit/b47f9f65e1d7cfe30792d25211ece6cc6a552fe8)) by RitaDias (rita@sanity.io)
* fix when deleting and reverting objects of arrays in the middle of an array ([#11455](https://github.com/sanity-io/sanity/issues/11455)) ([684cc41](https://github.com/sanity-io/sanity/commit/684cc4121507e30bdd2f8b520d1b1905aeaba139)) by RitaDias (rita@sanity.io)
* **manifest:** better handling of user application clients ([48bf231](https://github.com/sanity-io/sanity/commit/48bf231d57b3170f6e3ca4a3031264c667976866)) by Dain Cilke (dain.cilke@gmail.com)
* release-next with `--fix-lockfile` ([#11501](https://github.com/sanity-io/sanity/issues/11501)) ([7d2aa14](https://github.com/sanity-io/sanity/commit/7d2aa1497f8934fd3504b441898478b51ab8a267)) by Cody Olsen (81981+stipsan@users.noreply.github.com)
* selected items in the collapseoverflow menu ([#11452](https://github.com/sanity-io/sanity/issues/11452)) ([8b2ccb3](https://github.com/sanity-io/sanity/commit/8b2ccb3b06ae827494a98db2932262d571ab616e)) by RitaDias (rita@sanity.io)
* use the same peer dependency range for vision as regular plugins ([#11499](https://github.com/sanity-io/sanity/issues/11499)) ([e4e65b4](https://github.com/sanity-io/sanity/commit/e4e65b4817684d0b86e99c08278e7a7d5e3d5920)) by Cody Olsen (81981+stipsan@users.noreply.github.com)

## [4.21.1](https://github.com/sanity-io/sanity/compare/v4.21.0...v4.21.1) (2025-12-11)

### Bug Fixes

* **ci:** stop deleting pnpm-lock.yaml in efps merge-reports job ([#11458](https://github.com/sanity-io/sanity/issues/11458)) ([67add10](https://github.com/sanity-io/sanity/commit/67add103c8649c00ac85aa5fb506f94a9e141c40)) by David Annez (david.annez@gmail.com)
* **cli:** blueprints doctor does not require existing blueprint config ([#11444](https://github.com/sanity-io/sanity/issues/11444)) ([b8d9a94](https://github.com/sanity-io/sanity/commit/b8d9a94e4b142aa2860b7ce0e928f3c7c72a257e)) by Taylor Beseda (tbeseda@gmail.com)
* **cli:** use caret for upgrade command, mark react < 19.2.1 as deprecated ([#11470](https://github.com/sanity-io/sanity/issues/11470)) ([91b861a](https://github.com/sanity-io/sanity/commit/91b861a5d1390113ccacb06cd94b964e557f8ff2)) by Bjørge Næss (bjoerge@gmail.com)
* **core:** diffs author and timestamp missing when removing data ([#11404](https://github.com/sanity-io/sanity/issues/11404)) ([bdb099f](https://github.com/sanity-io/sanity/commit/bdb099f6d017302c1f0541af6efc19f59052e65b)) by Pedro Bonamin (46196328+pedrobonamin@users.noreply.github.com)
* **deps:** update dependency @portabletext/react to v6 ([#11440](https://github.com/sanity-io/sanity/issues/11440)) ([953b513](https://github.com/sanity-io/sanity/commit/953b513b798b1e68d9d3813839a0dbc68ea299e1)) by renovate[bot] (29139614+renovate[bot]@users.noreply.github.com)
* **deps:** update dependency @sanity/client to ^7.13.2 ([#11461](https://github.com/sanity-io/sanity/issues/11461)) ([aaebb76](https://github.com/sanity-io/sanity/commit/aaebb7631409dcef3af92c835ccf36ac5d9bf002)) by renovate[bot] (29139614+renovate[bot]@users.noreply.github.com)
* **deps:** Update portabletext ([#11431](https://github.com/sanity-io/sanity/issues/11431)) ([ebfdc6e](https://github.com/sanity-io/sanity/commit/ebfdc6e1f5eb8e9bca1caa082bab32fb7745b301)) by renovate[bot] (29139614+renovate[bot]@users.noreply.github.com)
* **deps:** Update portabletext to v5 (major) ([#11438](https://github.com/sanity-io/sanity/issues/11438)) ([dbc98f7](https://github.com/sanity-io/sanity/commit/dbc98f75a617381779975be26e14f07ad02d16cd)) by renovate[bot] (29139614+renovate[bot]@users.noreply.github.com)
* mcp cli wording ([#11457](https://github.com/sanity-io/sanity/issues/11457)) ([2aa0766](https://github.com/sanity-io/sanity/commit/2aa0766f7c5ad5f57c39a10525584489283a3a1f)) by James Woods (jwwoods01@gmail.com)
* restore fonts for schema icon extract ([#11442](https://github.com/sanity-io/sanity/issues/11442)) ([671ebc3](https://github.com/sanity-io/sanity/commit/671ebc33af4a7887c8b144b3fb73a4d75b16f570)) by Cody Olsen (81981+stipsan@users.noreply.github.com)

## [4.21.0](https://github.com/sanity-io/sanity/compare/v4.20.3...v4.21.0) (2025-12-09)

### Features

* **build:** expose build id ([18221e9](https://github.com/sanity-io/sanity/commit/18221e9840e9f686c853648c53ee0fdc86607535)) by Dain Cilke (dain.cilke@gmail.com)
* setup mcp on sanity init and add mcp add command to cli ([#11409](https://github.com/sanity-io/sanity/issues/11409)) ([4752fb1](https://github.com/sanity-io/sanity/commit/4752fb174ad862817d40e0eeba07074fa62d3801)) by James Woods (jwwoods01@gmail.com)
* setup mcp on sanity init and add mcp add command to cli ([#11434](https://github.com/sanity-io/sanity/issues/11434)) ([e27bea7](https://github.com/sanity-io/sanity/commit/e27bea79c96cd743931f1d52cf9ceed52dd88f88)) by James Woods (jwwoods01@gmail.com)
* **studioManifest:** register live manifest with content operating system ([2271b97](https://github.com/sanity-io/sanity/commit/2271b97a8f1c98781b24837fd770af97e8d8c6bb)) by Dain Cilke (dain.cilke@gmail.com)
* Update runtime-cli to v12 ([#11410](https://github.com/sanity-io/sanity/issues/11410)) ([3fea96a](https://github.com/sanity-io/sanity/commit/3fea96acee0a8e5ccdd2c63a78eaa7fb273e39e0)) by Dave Sewell (snocorp@gmail.com)
* **userApplications:** add live user application provider ([801d868](https://github.com/sanity-io/sanity/commit/801d868a17e4aad3a592e5cc03331f89936ec492)) by Dain Cilke (dain.cilke@gmail.com)

### Bug Fixes

* allow for more flexibility for custom components? and using the enhanced object dialog ([#11358](https://github.com/sanity-io/sanity/issues/11358)) ([9ea5074](https://github.com/sanity-io/sanity/commit/9ea507489ffcd925ec5a8d1802629b6f9ad1f4aa)) by RitaDias (rita@sanity.io)
* **core:** `revisionNotFound` wait until document is ready ([#11279](https://github.com/sanity-io/sanity/issues/11279)) ([727b190](https://github.com/sanity-io/sanity/commit/727b1909b79fb8f07b84a577c3cf5fc685ef462e)) by Pedro Bonamin (46196328+pedrobonamin@users.noreply.github.com)
* **core:** always save UTC timezone in date input ([#11435](https://github.com/sanity-io/sanity/issues/11435)) ([5126428](https://github.com/sanity-io/sanity/commit/5126428ef78fe9ee7aef8cab975ce1d870d10b17)) by Pedro Bonamin (46196328+pedrobonamin@users.noreply.github.com)
* **deps:** update dependency @sanity/mutate to ^0.15.0 ([#11412](https://github.com/sanity-io/sanity/issues/11412)) ([1e8b786](https://github.com/sanity-io/sanity/commit/1e8b7865862c2bddbad3bda3fc4d54d40bde613c)) by renovate[bot] (29139614+renovate[bot]@users.noreply.github.com)
* **deps:** update dependency get-it to ^8.7.0 ([#11395](https://github.com/sanity-io/sanity/issues/11395)) ([5f4487a](https://github.com/sanity-io/sanity/commit/5f4487aff99167094b2d1ea91058a45771198833)) by renovate[bot] (29139614+renovate[bot]@users.noreply.github.com)
* **deps:** update dependency groq-js to ^1.23.0 ([#11429](https://github.com/sanity-io/sanity/issues/11429)) ([b100ba4](https://github.com/sanity-io/sanity/commit/b100ba48cf49f31c0230c92095450aa0690e7d4b)) by renovate[bot] (29139614+renovate[bot]@users.noreply.github.com)
* **deps:** update dependency motion to ^12.23.25 ([#11401](https://github.com/sanity-io/sanity/issues/11401)) ([9509da7](https://github.com/sanity-io/sanity/commit/9509da7f6a8686d79cdffae3b21b60ae86939655)) by renovate[bot] (29139614+renovate[bot]@users.noreply.github.com)
* **deps:** Update portabletext ([#11388](https://github.com/sanity-io/sanity/issues/11388)) ([5f63f2f](https://github.com/sanity-io/sanity/commit/5f63f2f0964cb1f6d8c2708e12ba6d8106682743)) by renovate[bot] (29139614+renovate[bot]@users.noreply.github.com)
* **deps:** Update portabletext ([#11407](https://github.com/sanity-io/sanity/issues/11407)) ([a9b92c9](https://github.com/sanity-io/sanity/commit/a9b92c93b0f663040f317bcda78b0c21e5d3fc25)) by renovate[bot] (29139614+renovate[bot]@users.noreply.github.com)
* fix position for telemetry requests which were wrong + make sure that the requests don't have miltiple calls accidentally ([#11408](https://github.com/sanity-io/sanity/issues/11408)) ([bb9cff4](https://github.com/sanity-io/sanity/commit/bb9cff4aca35266921540bf97d6f0049adc33faf)) by RitaDias (rita@sanity.io)
* **schema:** regression when inline type reference another inline type ([#11411](https://github.com/sanity-io/sanity/issues/11411)) ([de7888a](https://github.com/sanity-io/sanity/commit/de7888a46275dae77a19eb1bd8e1f47f7986efcb)) by Sindre Gulseth (sgulseth@gmail.com)

## [4.20.3](https://github.com/sanity-io/sanity/compare/v4.20.2...v4.20.3) (2025-12-04)

### Bug Fixes

* **deps:** Update react monorepo to ^19.2.1 ([#11389](https://github.com/sanity-io/sanity/issues/11389)) ([ad157b1](https://github.com/sanity-io/sanity/commit/ad157b1e393f997d9c0dacdd964781169a95d2de)) by renovate[bot] (29139614+renovate[bot]@users.noreply.github.com)

## [4.20.2](https://github.com/sanity-io/sanity/compare/v4.20.1...v4.20.2) (2025-12-04)

### Bug Fixes

* `traverse is not a function` error ([#11391](https://github.com/sanity-io/sanity/issues/11391)) ([e4ea395](https://github.com/sanity-io/sanity/commit/e4ea395c228e4bebcdfe55eb7209c908951ae235)) by Cody Olsen (81981+stipsan@users.noreply.github.com)

## [4.20.1](https://github.com/sanity-io/sanity/compare/v4.20.0...v4.20.1) (2025-12-03)

### Bug Fixes

* **cli:** handle url imports for themer.sanity.build ([#11346](https://github.com/sanity-io/sanity/issues/11346)) ([eedec5b](https://github.com/sanity-io/sanity/commit/eedec5b4bf533672d6e5e53189d003df252182a1)) by Kristoffer Brabrand (kristoffer@brabrand.no)
* **core:** remove key prop from BaseItemProps ([#11375](https://github.com/sanity-io/sanity/issues/11375)) ([8908e08](https://github.com/sanity-io/sanity/commit/8908e087f591b51457d56df745a68ff92fe79dbe)) by Pedro Bonamin (46196328+pedrobonamin@users.noreply.github.com)
* **deps:** update dependency groq-js to ^1.22.0 ([#11366](https://github.com/sanity-io/sanity/issues/11366)) ([6976b77](https://github.com/sanity-io/sanity/commit/6976b77295f0959abc588fe24dbd45e246d4b217)) by renovate[bot] (29139614+renovate[bot]@users.noreply.github.com)
* ERR_REQUIRE_CYCLE_MODULE on older node, and windows resolve regression ([#11385](https://github.com/sanity-io/sanity/issues/11385)) ([bfaa1c7](https://github.com/sanity-io/sanity/commit/bfaa1c7710e4d0c2f422689ca107a7f84c37c763)) by Cody Olsen (81981+stipsan@users.noreply.github.com)
* handle asset as array member with enforce required fields ([#11370](https://github.com/sanity-io/sanity/issues/11370)) ([6cb181b](https://github.com/sanity-io/sanity/commit/6cb181b4a9f0bc64ed0c4991a3b2eb9bc6c6054f)) by Kristoffer Brabrand (kristoffer@brabrand.no)

## [4.20.0](https://github.com/sanity-io/sanity/compare/v4.19.0...v4.20.0) (2025-12-02)

### Features

* **cli:** add command for visualizing schema bloat ([721e6d2](https://github.com/sanity-io/sanity/commit/721e6d2b96838160fb48129f0e50415233e69f5a)) by Magnus Holm (judofyr@gmail.com)
* delete scheduled drafts allows for copy back to draft when appropriate ([#11143](https://github.com/sanity-io/sanity/issues/11143)) ([3210749](https://github.com/sanity-io/sanity/commit/321074904b9da8f750cc7af137f59fb7e8877e18)) by Jordan Lawrence (jordanl17@me.com)
* **descriptors:** minimize blocking the UI ([2826615](https://github.com/sanity-io/sanity/commit/2826615efb55aee9a99077daf6cf831e5e051f9c)) by Magnus Holm (judofyr@gmail.com)
* **schema:** cache generated field objects ([8efdc2b](https://github.com/sanity-io/sanity/commit/8efdc2b31f4156a30710562852fb5bb41409ee7d)) by Magnus Holm (judofyr@gmail.com)
* **schema:** de-dupe re-used fields in the descriptor ([b287558](https://github.com/sanity-io/sanity/commit/b287558417c6f06eaaf7acf1a4f51dc6aab0c3f6)) by Magnus Holm (judofyr@gmail.com)
* support private assets ([#11316](https://github.com/sanity-io/sanity/issues/11316)) ([9a661ca](https://github.com/sanity-io/sanity/commit/9a661ca445b108db5a2dca1b471aab7a8ebe29bc)) by Rupert Dunk (rupert@rupertdunk.com)

### Bug Fixes

* add dialog for content releases misconfiguration with support contact option ([#11276](https://github.com/sanity-io/sanity/issues/11276)) ([a43f8e0](https://github.com/sanity-io/sanity/commit/a43f8e085eeaf02f5582fd9e5f02957990e79cdd)) by Jordan Lawrence (jordanl17@me.com)
* allow `createGlobalStyle` to work with auto updating studios ([#11313](https://github.com/sanity-io/sanity/issues/11313)) ([c964ffe](https://github.com/sanity-io/sanity/commit/c964ffecf1f3374ecef82b5962ef77e146dd12f8)) by Cody Olsen (81981+stipsan@users.noreply.github.com)
* concat `previewUrl` and `targetOrigin` correctly ([#11322](https://github.com/sanity-io/sanity/issues/11322)) ([a18d3ed](https://github.com/sanity-io/sanity/commit/a18d3edabf1048282c36ca4ede7fc3a8d95b197c)) by Cody Olsen (81981+stipsan@users.noreply.github.com)
* **core:** date time input fixes ([#11233](https://github.com/sanity-io/sanity/issues/11233)) ([84418b4](https://github.com/sanity-io/sanity/commit/84418b410a7d3b5f0f19d8e63eea03011a74c218)) by Pedro Bonamin (46196328+pedrobonamin@users.noreply.github.com)
* **core:** fix props function delcaration ([#11362](https://github.com/sanity-io/sanity/issues/11362)) ([6b54783](https://github.com/sanity-io/sanity/commit/6b547838391477d45cb249202959553abb7b7e44)) by Per-Kristian Nordnes (per.kristian.nordnes@gmail.com)
* **core:** only validate .media validation markers ([#11311](https://github.com/sanity-io/sanity/issues/11311)) ([f8643c1](https://github.com/sanity-io/sanity/commit/f8643c14897f703709700b4e4cbeca42fa4529d2)) by Per-Kristian Nordnes (per.kristian.nordnes@gmail.com)
* **core:** pte inline comments respect __internal_comments disabled ([#11341](https://github.com/sanity-io/sanity/issues/11341)) ([0f566b5](https://github.com/sanity-io/sanity/commit/0f566b5c99891052b661791d0d48f8e4c7118b98)) by Pedro Bonamin (46196328+pedrobonamin@users.noreply.github.com)
* **core:** set correct focus path for assets inputs in images ([#11317](https://github.com/sanity-io/sanity/issues/11317)) ([f1182f5](https://github.com/sanity-io/sanity/commit/f1182f50e73297c6043ea9ce4bac10e877aed044)) by Pedro Bonamin (46196328+pedrobonamin@users.noreply.github.com)
* **core:** update server delete operation to include versions list ([#11364](https://github.com/sanity-io/sanity/issues/11364)) ([482f1d1](https://github.com/sanity-io/sanity/commit/482f1d19cc49ed4ebac1f5b0f06dd685219c085b)) by Pedro Bonamin (46196328+pedrobonamin@users.noreply.github.com)
* **core:** use `toolTitle` for `document.title` if present ([#11285](https://github.com/sanity-io/sanity/issues/11285)) ([c7967d8](https://github.com/sanity-io/sanity/commit/c7967d8ed56baa49de5b201246135ba6946c911e)) by Pedro Bonamin (46196328+pedrobonamin@users.noreply.github.com)
* **deps:** mark support for `react < 19.2` and `@sanity/ui < 3` as deprecated ([#11238](https://github.com/sanity-io/sanity/issues/11238)) ([8cd0a7c](https://github.com/sanity-io/sanity/commit/8cd0a7c7a018f274eabde068127eeb767e72d0f7)) by Bjørge Næss (bjoerge@gmail.com)
* **deps:** Update CodeMirror ([#11256](https://github.com/sanity-io/sanity/issues/11256)) ([6d0897f](https://github.com/sanity-io/sanity/commit/6d0897f2bde0bbde04c46133f50835d8336108f9)) by renovate[bot] (29139614+renovate[bot]@users.noreply.github.com)
* **deps:** update dependency @sanity/client to ^7.13.1 ([#11283](https://github.com/sanity-io/sanity/issues/11283)) ([b217ecb](https://github.com/sanity-io/sanity/commit/b217ecb6363d23663293f313e75c9c32e9895555)) by renovate[bot] (29139614+renovate[bot]@users.noreply.github.com)
* **deps:** Update portabletext ([#11270](https://github.com/sanity-io/sanity/issues/11270)) ([bf4bf3b](https://github.com/sanity-io/sanity/commit/bf4bf3b130a3a2922a23708b7684e94c4b5bd110)) by renovate[bot] (29139614+renovate[bot]@users.noreply.github.com)
* **deps:** Update portabletext ([#11329](https://github.com/sanity-io/sanity/issues/11329)) ([ab15495](https://github.com/sanity-io/sanity/commit/ab154959c7b632f7fab54b8dfcaa9a08100ec411)) by renovate[bot] (29139614+renovate[bot]@users.noreply.github.com)
* **deps:** Update portabletext ([#11338](https://github.com/sanity-io/sanity/issues/11338)) ([7ee38ba](https://github.com/sanity-io/sanity/commit/7ee38ba2b5a6c1b1028eb7cd9f80a6821cb95c4a)) by renovate[bot] (29139614+renovate[bot]@users.noreply.github.com)
* ensure module server uploads `.mjs` files ([#11281](https://github.com/sanity-io/sanity/issues/11281)) ([2be3548](https://github.com/sanity-io/sanity/commit/2be3548d46a4fe7570f12305a2e739bb3cd4bafd)) by Cody Olsen (81981+stipsan@users.noreply.github.com)
* ensure schema errors are caught ([#11349](https://github.com/sanity-io/sanity/issues/11349)) ([30b67b5](https://github.com/sanity-io/sanity/commit/30b67b5fa20aadffb91b0b91990bc4ff4cd9460e)) by Cody Olsen (81981+stipsan@users.noreply.github.com)
* make sure `require` calls comes from `createRequire` ([#11306](https://github.com/sanity-io/sanity/issues/11306)) ([0ae1f8b](https://github.com/sanity-io/sanity/commit/0ae1f8b2d2b3a5960768cd992a2eb94313944e65)) by Cody Olsen (81981+stipsan@users.noreply.github.com)
* **media-library:** support groups and fieldset in `defineVideoField` ([#11361](https://github.com/sanity-io/sanity/issues/11361)) ([3c840ce](https://github.com/sanity-io/sanity/commit/3c840ce0c20b83f5b7115b76382083286b570a9e)) by Pedro Bonamin (46196328+pedrobonamin@users.noreply.github.com)
* remove `ServerStyleSheet` usage ([#10757](https://github.com/sanity-io/sanity/issues/10757)) ([76028e1](https://github.com/sanity-io/sanity/commit/76028e1d19cdf32c6c1dd9888acbdb33b36ed99e)) by Cody Olsen (81981+stipsan@users.noreply.github.com)
* **sanity:** allow editing documents in non-release bundles ([#11312](https://github.com/sanity-io/sanity/issues/11312)) ([dfa9dc1](https://github.com/sanity-io/sanity/commit/dfa9dc1f70fbe01699f3186eb93e4671d228b329)) by Bjørge Næss (bjoerge@gmail.com)
* **structure:** replace delete action for discard in non published docs ([#11363](https://github.com/sanity-io/sanity/issues/11363)) ([ef60727](https://github.com/sanity-io/sanity/commit/ef607275cd08b3b3be2413d208af75b905723291)) by Pedro Bonamin (46196328+pedrobonamin@users.noreply.github.com)
* validate published document when it is displayed ([#11130](https://github.com/sanity-io/sanity/issues/11130)) ([adf299b](https://github.com/sanity-io/sanity/commit/adf299b1d002d540c8e67aa2b2f601725a3e32ec)) by Jordan Lawrence (jordanl17@me.com)

## [4.19.0](https://github.com/sanity-io/sanity/compare/v4.18.0...v4.19.0) (2025-11-25)

### Features

* clarifying published doc has been edited and last published ([#11186](https://github.com/sanity-io/sanity/issues/11186)) ([5681cc5](https://github.com/sanity-io/sanity/commit/5681cc58e4f7f95b5557943cc91c66488c08d4db)) by Jordan Lawrence (jordanl17@me.com)
* **cli:** add typegen configuration through cli config ([#11135](https://github.com/sanity-io/sanity/issues/11135)) ([cfd2d9c](https://github.com/sanity-io/sanity/commit/cfd2d9c26870a7dbfebfef97ac575507f7a0edbe)) by Kristoffer Brabrand (kristoffer@brabrand.no)

### Bug Fixes

* **cli:** load config properly in `sanity schema validate` ([#11223](https://github.com/sanity-io/sanity/issues/11223)) ([e3f4e7d](https://github.com/sanity-io/sanity/commit/e3f4e7df0327fb96f506a8a4fdcb7d31ade55933)) by Magnus Holm (judofyr@gmail.com)
* **core:** releases time input behaves incorrectly with timezones offset ([#11242](https://github.com/sanity-io/sanity/issues/11242)) ([8a358fa](https://github.com/sanity-io/sanity/commit/8a358fa40e19ebb507379f28271ade275942c668)) by Pedro Bonamin (46196328+pedrobonamin@users.noreply.github.com)
* **deps:** update dependency @sanity/comlink to ^4.0.1 ([#11248](https://github.com/sanity-io/sanity/issues/11248)) ([2493536](https://github.com/sanity-io/sanity/commit/2493536ce99bd33db3e6f6667967207ca6462e50)) by renovate[bot] (29139614+renovate[bot]@users.noreply.github.com)
* **deps:** update dependency @sanity/presentation-comlink to ^2.0.1 ([#11249](https://github.com/sanity-io/sanity/issues/11249)) ([2035ff2](https://github.com/sanity-io/sanity/commit/2035ff263d3ec4acdceb8c5f65878f52de1a27b1)) by renovate[bot] (29139614+renovate[bot]@users.noreply.github.com)
* **deps:** update dependency @sanity/preview-url-secret to ^2.1.16 ([#11211](https://github.com/sanity-io/sanity/issues/11211)) ([2cab14a](https://github.com/sanity-io/sanity/commit/2cab14a7ededaee445b470b1ee155f29e95a9c4e)) by renovate[bot] (29139614+renovate[bot]@users.noreply.github.com)
* **deps:** update dependency @sanity/preview-url-secret to v3 ([#11234](https://github.com/sanity-io/sanity/issues/11234)) ([67f4ffb](https://github.com/sanity-io/sanity/commit/67f4ffb31f8f54318cde955b7d5520a6d056a233)) by Cody Olsen (81981+stipsan@users.noreply.github.com)
* **deps:** Update portabletext ([#11217](https://github.com/sanity-io/sanity/issues/11217)) ([86feb1f](https://github.com/sanity-io/sanity/commit/86feb1f6db5cea4f6d52b5aee85b931ca11e1191)) by renovate[bot] (29139614+renovate[bot]@users.noreply.github.com)
* **sanity:** excessive comment mutations when editing in PTE ([#11230](https://github.com/sanity-io/sanity/issues/11230)) ([c64b279](https://github.com/sanity-io/sanity/commit/c64b279625461a3e9f8b4c7836c07d56e855799a)) by Ash (ash@sanity.io)
* **sanity:** skip assetRequired rule to allow selection in media library ([#11197](https://github.com/sanity-io/sanity/issues/11197)) ([dbeeea0](https://github.com/sanity-io/sanity/commit/dbeeea0a99fc84a7aa62eaf0b11380be9c604369)) by Fred Carlsen (fred@sjelfull.no)

## [4.18.0](https://github.com/sanity-io/sanity/compare/v4.17.0...v4.18.0) (2025-11-21)

### Features

* **sanity:** Add Canvas document actions to version documents ([#11141](https://github.com/sanity-io/sanity/issues/11141)) ([078a0ac](https://github.com/sanity-io/sanity/commit/078a0ac9a9fa8f1058b282343b7195b2f191af42)) by Josef Hlavacek (josef.hlavacek@sanity.io)

### Bug Fixes

* **core:** flush pending Portable Text Input changes on unmount ([7de417d](https://github.com/sanity-io/sanity/commit/7de417db8a87ce16d62741b3ab6d1e200a3475fb)) by Christian Hamburger Grøngaard (christian.groengaard@sanity.io)
* **deps:** update dependency @sanity/client to ^7.13.0 ([#11215](https://github.com/sanity-io/sanity/issues/11215)) ([dbb4b01](https://github.com/sanity-io/sanity/commit/dbb4b018d9c5f604c6569fe7ea51d2f7ccd274f3)) by renovate[bot] (29139614+renovate[bot]@users.noreply.github.com)
* **deps:** update dependency @sanity/preview-url-secret to ^2.1.16 ([#11212](https://github.com/sanity-io/sanity/issues/11212)) ([917e212](https://github.com/sanity-io/sanity/commit/917e2123c612a0b13b9efe5000acf18fd055b8fb)) by renovate[bot] (29139614+renovate[bot]@users.noreply.github.com)
* **deps:** update dependency groq-js to ^1.21.0 ([#11216](https://github.com/sanity-io/sanity/issues/11216)) ([fc8f483](https://github.com/sanity-io/sanity/commit/fc8f4832c1a80162bdc54a229f66c3af911a3d21)) by renovate[bot] (29139614+renovate[bot]@users.noreply.github.com)
* release limits use only metered org count to exclude scheduled drafts ([#11208](https://github.com/sanity-io/sanity/issues/11208)) ([cc41a87](https://github.com/sanity-io/sanity/commit/cc41a87608786657864aa046258feb0c1dc7d17d)) by Jordan Lawrence (jordanl17@me.com)
* **sanity:** switch enhanced object dialog off by default ([#11201](https://github.com/sanity-io/sanity/issues/11201)) ([#11227](https://github.com/sanity-io/sanity/issues/11227)) ([4e8100e](https://github.com/sanity-io/sanity/commit/4e8100e46e200846957ae5d91005d59ddd7a5581)) by Ash (ash@sanity.io)

### Performance Improvements

* Improve createFieldDefinitions and related ([#11209](https://github.com/sanity-io/sanity/issues/11209)) ([484e953](https://github.com/sanity-io/sanity/commit/484e953ed01bfc4547e4582055f09ef1f37a674f)) by Tegan Churchill (99214770+tegan-rbi@users.noreply.github.com)

## [4.17.0](https://github.com/sanity-io/sanity/compare/v4.16.0...v4.17.0) (2025-11-20)

### Features

* **sanity:** make enhanced object dialog opt out ([#11201](https://github.com/sanity-io/sanity/issues/11201)) ([966f4b4](https://github.com/sanity-io/sanity/commit/966f4b4f062b24e1705ebdc076843b12fbda50d7)) by RitaDias (rita@sanity.io)
* **structure:** add ability to maximise a document  ([#11200](https://github.com/sanity-io/sanity/issues/11200)) ([0d39bed](https://github.com/sanity-io/sanity/commit/0d39bedbcdab1d880eab6c6f881273c56a178b24)) by RitaDias (rita@sanity.io)
* when creating scheduled draft, discard the existing draft transactionally ([#11196](https://github.com/sanity-io/sanity/issues/11196)) ([9051822](https://github.com/sanity-io/sanity/commit/9051822474fa88112ec24d6513d6202a70d5d128)) by Jordan Lawrence (jordanl17@me.com)

### Bug Fixes

* **actions:** `onComplete` considered harmful, use local state instead ([#11199](https://github.com/sanity-io/sanity/issues/11199)) ([461f54d](https://github.com/sanity-io/sanity/commit/461f54d62f50ee96cc959ea97c023dbbda9d048e)) by Cody Olsen (81981+stipsan@users.noreply.github.com)
* implement virtualized array list with visibility detection when ancestors change hidden state ([#11166](https://github.com/sanity-io/sanity/issues/11166)) ([fe0e624](https://github.com/sanity-io/sanity/commit/fe0e624fdbb40b9338c299c9c06d828cf67872c8)) by Jordan Lawrence (jordanl17@me.com)
* **perf:** render document actions once instead of 3x ([#11167](https://github.com/sanity-io/sanity/issues/11167)) ([41c28d2](https://github.com/sanity-io/sanity/commit/41c28d278f0c69d0616472e73923b90f8f1ede35)) by Cody Olsen (81981+stipsan@users.noreply.github.com)
* removing unnecessary release and scheduled publishing banner ([#11195](https://github.com/sanity-io/sanity/issues/11195)) ([fda448a](https://github.com/sanity-io/sanity/commit/fda448a6e8c214add1d5e0309e76bb4e8d75fcb7)) by Jordan Lawrence (jordanl17@me.com)

## [4.16.0](https://github.com/sanity-io/sanity/compare/v4.15.0...v4.16.0) (2025-11-18)

### Features

* add sentiment-analysis function example ([#10106](https://github.com/sanity-io/sanity/issues/10106)) ([860d5cc](https://github.com/sanity-io/sanity/commit/860d5cc3fb5b112e10589a0b80c413d37d8ff145)) by Ken Jones (ken@sanity.io)
* allow configuring sanity CLI config in testing ([#11133](https://github.com/sanity-io/sanity/issues/11133)) ([dd909ce](https://github.com/sanity-io/sanity/commit/dd909ce127696298e35a4810ed2c6cad9e4ffe40)) by Kristoffer Brabrand (kristoffer@brabrand.no)
* **core:** add configurable `typography` plugin to PTE inputs ([f6e394d](https://github.com/sanity-io/sanity/commit/f6e394d21f790e135af309dd9cb5cb8ce9954a71)) by Christian Hamburger Grøngaard (christian.groengaard@sanity.io)
* **form:** pass perspective stack to custom reference filters, apply returned perspective ([#11127](https://github.com/sanity-io/sanity/issues/11127)) ([22123ed](https://github.com/sanity-io/sanity/commit/22123ed113c484d9449b7b05d20c9a4f1abbe8ae)) by Bjørge Næss (bjoerge@gmail.com)
* **limits:** add asset limit upsell dialog ([#11066](https://github.com/sanity-io/sanity/issues/11066)) ([0b5b953](https://github.com/sanity-io/sanity/commit/0b5b9531e3921eec64e078d9181fcf50c9c87e70)) by Matthew Ritter (matthew.ritter@sanity.io)
* make enhancedObjectDialog opt out ([#11094](https://github.com/sanity-io/sanity/issues/11094)) ([f58536e](https://github.com/sanity-io/sanity/commit/f58536e844516005c4a63fdea7edc49558f955eb)) by RitaDias (rita@sanity.io)
* **sanity:** check permissions for invite members button ([#11138](https://github.com/sanity-io/sanity/issues/11138)) ([50990e7](https://github.com/sanity-io/sanity/commit/50990e7c72d0e61d4163417b58a4fb5588df91a4)) by Herman Wikner (wiknerherman@gmail.com)
* **structure:** add ability to maximise a document ([#10997](https://github.com/sanity-io/sanity/issues/10997)) ([3720d9b](https://github.com/sanity-io/sanity/commit/3720d9b1be0c4a297c8e14de5d6588136d405adb)) by RitaDias (rita@sanity.io)

### Bug Fixes

* add FullscreenPTEContext and SchedulesContext to singletons exports ([#11134](https://github.com/sanity-io/sanity/issues/11134)) ([c987fe4](https://github.com/sanity-io/sanity/commit/c987fe42db0bd4ab7129f0444bfc3d7caf37295b)) by Cody Olsen (81981+stipsan@users.noreply.github.com)
* bug where changing the time manually in an input when the timezone was selected would change the time based on the computer timezone ([#11161](https://github.com/sanity-io/sanity/issues/11161)) ([28ba0ae](https://github.com/sanity-io/sanity/commit/28ba0ae8d9f178f91fa5f5a44df808e8ab5ded0c)) by RitaDias (rita@sanity.io)
* **cli:** undeploy based on `appId`/`studioHost` ([#11131](https://github.com/sanity-io/sanity/issues/11131)) ([0e05188](https://github.com/sanity-io/sanity/commit/0e0518887ecf2528ca77bcce70fbc23dff160978)) by Espen Hovlandsdal (espen@hovlandsdal.com)
* **core:** disable `typography` PTE plugin by default ([f7660dd](https://github.com/sanity-io/sanity/commit/f7660dd7b11bb5142173aff297b26a01462507ef)) by Christian Hamburger Grøngaard (christian.groengaard@sanity.io)
* **core:** fix crossDatasetReference input previews ([#11154](https://github.com/sanity-io/sanity/issues/11154)) ([3fc1c5f](https://github.com/sanity-io/sanity/commit/3fc1c5f5ca248bf723c698204bbfcdf3d32501c4)) by Pedro Bonamin (46196328+pedrobonamin@users.noreply.github.com)
* **core:** improve error state for invalid reference filter ([#11124](https://github.com/sanity-io/sanity/issues/11124)) ([a463854](https://github.com/sanity-io/sanity/commit/a4638547841afe3ec047c35d1d591dbb36b9cbcc)) by Bjørge Næss (bjoerge@gmail.com)
* **core:** replace deprecated `OneLinePlugin` ([31dcd7c](https://github.com/sanity-io/sanity/commit/31dcd7cbdf1a3a238610584bf423c42d46e6a9f7)) by Christian Hamburger Grøngaard (christian.groengaard@sanity.io)
* **core:** use `drafts` perspective for cross dataset refs previews ([#11158](https://github.com/sanity-io/sanity/issues/11158)) ([b7b4e5e](https://github.com/sanity-io/sanity/commit/b7b4e5edc804fbb8c51748f78403cabf5e85d0a3)) by Pedro Bonamin (46196328+pedrobonamin@users.noreply.github.com)
* **core:** use publishedId when creating a child link ([#11163](https://github.com/sanity-io/sanity/issues/11163)) ([f0b2bf9](https://github.com/sanity-io/sanity/commit/f0b2bf94e29a0dce41f760c2e257a2f6478f957c)) by Pedro Bonamin (46196328+pedrobonamin@users.noreply.github.com)
* **deps:** Update babel monorepo to ^7.28.5 ([#11181](https://github.com/sanity-io/sanity/issues/11181)) ([08d6e66](https://github.com/sanity-io/sanity/commit/08d6e66c0aa5cc7103da8e734c4bb151d9b0a179)) by renovate[bot] (29139614+renovate[bot]@users.noreply.github.com)
* **deps:** Update CodeMirror ([#11182](https://github.com/sanity-io/sanity/issues/11182)) ([d90e127](https://github.com/sanity-io/sanity/commit/d90e127a8b952538ffaadf06b0323875ccc16c95)) by renovate[bot] (29139614+renovate[bot]@users.noreply.github.com)
* **deps:** update dependency @portabletext/block-tools to ^4.0.2 ([#11055](https://github.com/sanity-io/sanity/issues/11055)) ([0cb63b4](https://github.com/sanity-io/sanity/commit/0cb63b46442457cc6ab7b73f90f9bc12b8318499)) by renovate[bot] (29139614+renovate[bot]@users.noreply.github.com)
* **deps:** update dependency @sanity/client to ^7.12.1 ([#11129](https://github.com/sanity-io/sanity/issues/11129)) ([db726ea](https://github.com/sanity-io/sanity/commit/db726eaea3cdf89d5d0823cb7dea764f4c3d48b3)) by renovate[bot] (29139614+renovate[bot]@users.noreply.github.com)
* **deps:** Update portabletext to v3 (major) ([#11156](https://github.com/sanity-io/sanity/issues/11156)) ([3448d67](https://github.com/sanity-io/sanity/commit/3448d6747dcd769c7213b24e2d92f2d48436155b)) by renovate[bot] (29139614+renovate[bot]@users.noreply.github.com)
* **deps:** Update portabletext to v4 (major) ([#11157](https://github.com/sanity-io/sanity/issues/11157)) ([697beee](https://github.com/sanity-io/sanity/commit/697beeea25123b33efdefba7767a008650a532cb)) by renovate[bot] (29139614+renovate[bot]@users.noreply.github.com)
* **deps:** upgrade react compiler to v1 ([#10834](https://github.com/sanity-io/sanity/issues/10834)) ([2573cb1](https://github.com/sanity-io/sanity/commit/2573cb15c224c762636500b339d0c2701aad1e68)) by Cody Olsen (81981+stipsan@users.noreply.github.com)
* **functions:** support host flag in functions dev ([#11118](https://github.com/sanity-io/sanity/issues/11118)) ([9588b8b](https://github.com/sanity-io/sanity/commit/9588b8b805bdf4c1d911e7700be2f476a88a2f12)) by Simon MacDonald (simon.macdonald@gmail.com)
* **i18n:** deprecate `minimalDays` property on week info ([#11005](https://github.com/sanity-io/sanity/issues/11005)) ([26496b6](https://github.com/sanity-io/sanity/commit/26496b663bee9f2740f4d3511946636bda56acab)) by Espen Hovlandsdal (espen@hovlandsdal.com)
* issues where component.items weren't opening the enhanced object dialog ([#11152](https://github.com/sanity-io/sanity/issues/11152)) ([7627bfa](https://github.com/sanity-io/sanity/commit/7627bfa20f67efcf2abe81c4b51220d56acf442f)) by RitaDias (rita@sanity.io)
* make it possible to double click specific items in the inspect ([#11120](https://github.com/sanity-io/sanity/issues/11120)) ([b8b13bb](https://github.com/sanity-io/sanity/commit/b8b13bb15f6c6b45178267832da60cdd4c31ad5b)) by RitaDias (rita@sanity.io)
* **perf:** avoid 1s render root loop ([#11149](https://github.com/sanity-io/sanity/issues/11149)) ([7270dfe](https://github.com/sanity-io/sanity/commit/7270dfebad28a209a15276755b7bddb5011b6c97)) by Cody Olsen (81981+stipsan@users.noreply.github.com)
* **perf:** remove unsafe ref reads during render ([#11148](https://github.com/sanity-io/sanity/issues/11148)) ([93eaf26](https://github.com/sanity-io/sanity/commit/93eaf26f0c84cc572fc27af8c30e117582033ee4)) by Cody Olsen (81981+stipsan@users.noreply.github.com)
* **sanity:** allow importing assets without a data.ndjson file ([#11159](https://github.com/sanity-io/sanity/issues/11159)) ([393b11b](https://github.com/sanity-io/sanity/commit/393b11bd8ea2ece03b53114cf2dead87798bcfad)) by Fred Carlsen (fred@sjelfull.no)
* **sanity:** revert switch on enhanced object dialog by default ([#11094](https://github.com/sanity-io/sanity/issues/11094)) ([#11191](https://github.com/sanity-io/sanity/issues/11191)) ([dbb28d7](https://github.com/sanity-io/sanity/commit/dbb28d7ca421b63e18b1a4b61c96b2ec7f2d9596)) by Ash (ash@sanity.io)
* **structure:** revert add ability to maximise a document ([#10997](https://github.com/sanity-io/sanity/issues/10997)) ([#11190](https://github.com/sanity-io/sanity/issues/11190)) ([abb4d4d](https://github.com/sanity-io/sanity/commit/abb4d4d05674a382b234c5e86750523edbe6d83c)) by Ash (ash@sanity.io)

## [4.15.0](https://github.com/sanity-io/sanity/compare/v4.14.2...v4.15.0) (2025-11-11)

### Features

* Copy version to draft ([#11030](https://github.com/sanity-io/sanity/issues/11030)) ([2b75633](https://github.com/sanity-io/sanity/commit/2b75633a55dcc936577fbbc956aee2f8ae899485)) by Jordan Lawrence (jordanl17@me.com)
* **manifest:** add studioVersion to improve UX of external studios in dashboard dev-setup ([#11012](https://github.com/sanity-io/sanity/issues/11012)) ([2358e1f](https://github.com/sanity-io/sanity/commit/2358e1f208f2b593246ce2492ba1f5f4f28a5166)) by Josh (37798644+joshuaellis@users.noreply.github.com)

### Bug Fixes

* **actions:** update e2e cleanup pr script ([#11109](https://github.com/sanity-io/sanity/issues/11109)) ([ce47ad3](https://github.com/sanity-io/sanity/commit/ce47ad339b97b062216fed3a21d533c0fea3165a)) by Pedro Bonamin (46196328+pedrobonamin@users.noreply.github.com)
* cardinality one releases use the original perspective stack logic ([#11080](https://github.com/sanity-io/sanity/issues/11080)) ([c5dd642](https://github.com/sanity-io/sanity/commit/c5dd6420f7f60ef52de2bb5489a6220657fd3473)) by Jordan Lawrence (jordanl17@me.com)
* compare versions now works with the new enhanced object ([#11040](https://github.com/sanity-io/sanity/issues/11040)) ([028a52e](https://github.com/sanity-io/sanity/commit/028a52e37e93adb79063f086cf86ddfd71bf2a7c)) by RitaDias (rita@sanity.io)
* Correctly fetch canvas documents linked to releases ([#11067](https://github.com/sanity-io/sanity/issues/11067)) ([e874690](https://github.com/sanity-io/sanity/commit/e87469057d303600ee1b8bf215c01822d523dd9a)) by Josef Hlavacek (josef.hlavacek@sanity.io)
* **deps:** update dependency @sanity/client to v7 ([#11074](https://github.com/sanity-io/sanity/issues/11074)) ([0035802](https://github.com/sanity-io/sanity/commit/0035802d9493860d2645443bd1fb2d51802a5320)) by renovate[bot] (29139614+renovate[bot]@users.noreply.github.com)
* **deps:** update dependency xstate to ^5.24.0 ([#11101](https://github.com/sanity-io/sanity/issues/11101)) ([6b3f691](https://github.com/sanity-io/sanity/commit/6b3f691b836c5fde508189ff9788de0bf6caae1c)) by renovate[bot] (29139614+renovate[bot]@users.noreply.github.com)
* do not block on upsell data failures; use custom interpolator rather that lodash templator ([#11115](https://github.com/sanity-io/sanity/issues/11115)) ([131f31b](https://github.com/sanity-io/sanity/commit/131f31bf0fab58ddac8df428e256f6159e6b69c6)) by Jordan Lawrence (jordanl17@me.com)
* enhancedObjectDialog where custom items are being used ([#11090](https://github.com/sanity-io/sanity/issues/11090)) ([f45045b](https://github.com/sanity-io/sanity/commit/f45045b68e0973043d70d46e4c0abe9d4b79126d)) by RitaDias (rita@sanity.io)
* Fix assist ai when using enhanced object dialog  ([#11097](https://github.com/sanity-io/sanity/issues/11097)) ([fc24066](https://github.com/sanity-io/sanity/commit/fc24066e687bf356972e988bbf4a5c2a6b031c70)) by RitaDias (rita@sanity.io)
* issue where initialFullscreen ptes weren't being able to close ([#11106](https://github.com/sanity-io/sanity/issues/11106)) ([8207267](https://github.com/sanity-io/sanity/commit/8207267806715b9327c095f7134fa276ffa71404)) by RitaDias (rita@sanity.io)
* issue where reference inputs were behaving oddly with the dialog ([#11047](https://github.com/sanity-io/sanity/issues/11047)) ([c5db32e](https://github.com/sanity-io/sanity/commit/c5db32e982fd89716cd5aa14ef6c8750e28838c6)) by RitaDias (rita@sanity.io)
* issue where when enhancedObjectDialog was turned off, the old dialog wasn't opening ([#11108](https://github.com/sanity-io/sanity/issues/11108)) ([be015c5](https://github.com/sanity-io/sanity/commit/be015c582b5651fb23d20c97170380b3e08b01c6)) by RitaDias (rita@sanity.io)
* **migrate:** exports esm bundle for migrate package ([#11082](https://github.com/sanity-io/sanity/issues/11082)) ([2922a73](https://github.com/sanity-io/sanity/commit/2922a73d3596a432baa905db58c5b3203e86913c)) by Binoy Patel (me@binoy.io)
* **presentation:** persist scheduled draft perspective in location item ([#11089](https://github.com/sanity-io/sanity/issues/11089)) ([8514f39](https://github.com/sanity-io/sanity/commit/8514f39b784f03dd99f79bd3633553a0dd35b9c1)) by Pedro Bonamin (46196328+pedrobonamin@users.noreply.github.com)
* **schema:** extract inline non-objects ([#10990](https://github.com/sanity-io/sanity/issues/10990)) ([c151b89](https://github.com/sanity-io/sanity/commit/c151b89802f4450858d4856f2dc14f3761590d27)) by Sindre Gulseth (sgulseth@gmail.com)
* **structure:** pass edit intent params for pane to handle ([#11077](https://github.com/sanity-io/sanity/issues/11077)) ([0249ef6](https://github.com/sanity-io/sanity/commit/0249ef6663261f9f16e9a4bd2e19f3e1d809d9b8)) by Josh (37798644+joshuaellis@users.noreply.github.com)
* **typegen:** allow generating types to absolute path ([#7620](https://github.com/sanity-io/sanity/issues/7620)) ([#11081](https://github.com/sanity-io/sanity/issues/11081)) ([f8b4e87](https://github.com/sanity-io/sanity/commit/f8b4e87fdb54a8d294a7ffc754cf5f662adfdaab)) by Kristoffer Brabrand (kristoffer@brabrand.no)
* void unawaited promise in CopyToDrafts ([#11117](https://github.com/sanity-io/sanity/issues/11117)) ([3bea1a5](https://github.com/sanity-io/sanity/commit/3bea1a54d359daa23435ffec251973292a6fcf37)) by Jordan Lawrence (jordanl17@me.com)

### Reverts

* **deps:** add patch-package as direct dependency ([#11085](https://github.com/sanity-io/sanity/issues/11085)) ([#11086](https://github.com/sanity-io/sanity/issues/11086)) ([45a5dbf](https://github.com/sanity-io/sanity/commit/45a5dbf56a174884032b212e4dc5b61cba1acb31)) by Bjørge Næss (bjoerge@gmail.com)

## [4.14.2](https://github.com/sanity-io/sanity/compare/v4.14.1...v4.14.2) (2025-11-07)

### Bug Fixes

* **cli:** disable dynamic-import when running cli from local source ([#11078](https://github.com/sanity-io/sanity/issues/11078)) ([a30a092](https://github.com/sanity-io/sanity/commit/a30a0923467591cf1c57638d0e370bbbd0856d06)) by Kristoffer Brabrand (kristoffer@brabrand.no)
* **deps:** add patch-package as direct dependency ([#11085](https://github.com/sanity-io/sanity/issues/11085)) ([3a6536c](https://github.com/sanity-io/sanity/commit/3a6536ca7c5fc64daec42057dc56a06c14cd74e2)) by Bjørge Næss (bjoerge@gmail.com)

## [4.14.1](https://github.com/sanity-io/sanity/compare/v4.14.0...v4.14.1) (2025-11-06)

### Bug Fixes

* **deps:** upgrade `@portabletext/*` deps ([#11068](https://github.com/sanity-io/sanity/issues/11068)) ([87b84eb](https://github.com/sanity-io/sanity/commit/87b84ebed96a4e01562fdc3c6c71982714d7f1cd)) by Cody Olsen (81981+stipsan@users.noreply.github.com)

## [4.14.0](https://github.com/sanity-io/sanity/compare/v4.13.0...v4.14.0) (2025-11-06)

### Features

* **core:** adds `scheduledDrafts` config option (on by default) ([#11026](https://github.com/sanity-io/sanity/issues/11026)) ([bb05c55](https://github.com/sanity-io/sanity/commit/bb05c557c1f0861d9e29ab1c1516afbcdb4194f1)) by Pedro Bonamin (46196328+pedrobonamin@users.noreply.github.com)
* **core:** allow disabling the built-in PTE Markdown shortcuts plugin ([1b9a227](https://github.com/sanity-io/sanity/commit/1b9a227971a5a69a60f8171e0d22f783bc3c2e26)) by Christian Hamburger Grøngaard (christian.groengaard@sanity.io)
* **core:** sticky drop message ([#11010](https://github.com/sanity-io/sanity/issues/11010)) ([d3be836](https://github.com/sanity-io/sanity/commit/d3be83617623e207c0aba9f628a2d804820e4d17)) by Per-Kristian Nordnes (per.kristian.nordnes@gmail.com)
* vision perspective scheduled drafts ([#10999](https://github.com/sanity-io/sanity/issues/10999)) ([4876ac2](https://github.com/sanity-io/sanity/commit/4876ac28986babe7374fe7b11f42f28054b32f7d)) by Jordan Lawrence (jordanl17@me.com)

### Bug Fixes

* **ci:** change expected npm user ([#11057](https://github.com/sanity-io/sanity/issues/11057)) ([72cb37e](https://github.com/sanity-io/sanity/commit/72cb37e136977d2add74eadcbad9e8e3d792c4ff)) by Bjørge Næss (bjoerge@gmail.com)
* **cli:** add new function test flag ([#11007](https://github.com/sanity-io/sanity/issues/11007)) ([22bd071](https://github.com/sanity-io/sanity/commit/22bd07126984e872f3fd3817f54c52a0da1114e9)) by Simon MacDonald (simon.macdonald@gmail.com)
* **core:** close release dialog immediately after release creation ([#11011](https://github.com/sanity-io/sanity/issues/11011)) ([13a9958](https://github.com/sanity-io/sanity/commit/13a99580e8398017f0183923a06ac5db96aae5f7)) by Pedro Bonamin (46196328+pedrobonamin@users.noreply.github.com)
* **core:** scheduled publish action should set pane perspective, not global ([#11058](https://github.com/sanity-io/sanity/issues/11058)) ([29faf6e](https://github.com/sanity-io/sanity/commit/29faf6e8857764eff49d1701276791b04c6be6b3)) by Pedro Bonamin (46196328+pedrobonamin@users.noreply.github.com)
* **core:** use state over ref in ImageInput ([#11048](https://github.com/sanity-io/sanity/issues/11048)) ([7fad934](https://github.com/sanity-io/sanity/commit/7fad9348ea10ce195807a4333306d6aa883e0a80)) by Per-Kristian Nordnes (per.kristian.nordnes@gmail.com)
* **deps:** add `@babel/parser`, an implicit dep of `recast` ([#11042](https://github.com/sanity-io/sanity/issues/11042)) ([bc08d28](https://github.com/sanity-io/sanity/commit/bc08d286f2cf618152dd483765df70304a120155)) by Cody Olsen (81981+stipsan@users.noreply.github.com)
* **deps:** update dependency @portabletext/plugin-character-pair-decorator to ^2.0.1 ([#11039](https://github.com/sanity-io/sanity/issues/11039)) ([22ac6c9](https://github.com/sanity-io/sanity/commit/22ac6c93947a42fb085792333b205c9b76aaebcf)) by renovate[bot] (29139614+renovate[bot]@users.noreply.github.com)
* **deps:** update dependency @portabletext/react to v5 ([#11034](https://github.com/sanity-io/sanity/issues/11034)) ([486476a](https://github.com/sanity-io/sanity/commit/486476a321c18f3c83eb5cc6d7eeecfc94668a97)) by renovate[bot] (29139614+renovate[bot]@users.noreply.github.com)
* **deps:** update dependency @sanity/client to ^7.12.1 ([#11029](https://github.com/sanity-io/sanity/issues/11029)) ([df2aa67](https://github.com/sanity-io/sanity/commit/df2aa672f39c9a847e4102f1f0e18d240e1aa808)) by renovate[bot] (29139614+renovate[bot]@users.noreply.github.com)
* **deps:** Update portabletext ([#10981](https://github.com/sanity-io/sanity/issues/10981)) ([a27f27b](https://github.com/sanity-io/sanity/commit/a27f27b87c91fd860d13bc4f6246557e59f7724c)) by renovate[bot] (29139614+renovate[bot]@users.noreply.github.com)
* **deps:** Update portabletext ([#11031](https://github.com/sanity-io/sanity/issues/11031)) ([870a2f5](https://github.com/sanity-io/sanity/commit/870a2f5371f6c133dc64cda963e67259b8303de3)) by renovate[bot] (29139614+renovate[bot]@users.noreply.github.com)
* **deps:** Update portabletext ([#11045](https://github.com/sanity-io/sanity/issues/11045)) ([184152b](https://github.com/sanity-io/sanity/commit/184152bdcbaba5e0e81a6b5ec4eb2ec0b02c1bad)) by renovate[bot] (29139614+renovate[bot]@users.noreply.github.com)
* **deps:** Update portabletext to v2 (major) ([#11028](https://github.com/sanity-io/sanity/issues/11028)) ([786e057](https://github.com/sanity-io/sanity/commit/786e057aea2047362184c0e408254d29f7ab8f47)) by renovate[bot] (29139614+renovate[bot]@users.noreply.github.com)
* **deps:** Update portabletext to v4 (major) ([#11027](https://github.com/sanity-io/sanity/issues/11027)) ([73dcb1d](https://github.com/sanity-io/sanity/commit/73dcb1d157492e9f7e9c9c8db0df3be10eb07997)) by renovate[bot] (29139614+renovate[bot]@users.noreply.github.com)
* **e2e-test:** deleting the document crashes the test ([#11002](https://github.com/sanity-io/sanity/issues/11002)) ([33588e7](https://github.com/sanity-io/sanity/commit/33588e7d5a0cd1303138eefcd2579c9c816226bb)) by Pedro Bonamin (46196328+pedrobonamin@users.noreply.github.com)
* **e2e:** increase timeout for beforeEach in references popover test ([#11054](https://github.com/sanity-io/sanity/issues/11054)) ([8190fa4](https://github.com/sanity-io/sanity/commit/8190fa4e1ad1ed392a70fe3ecb7cbfc8edf8ac7d)) by Pedro Bonamin (46196328+pedrobonamin@users.noreply.github.com)
* replace deprecated `MarkdownPlugin` ([684c799](https://github.com/sanity-io/sanity/commit/684c799caa0f3f463ff14c72694a814108d682ab)) by Christian Hamburger Grøngaard (christian.groengaard@sanity.io)
* replace deprecated `OneLinePlugin` ([78dcb72](https://github.com/sanity-io/sanity/commit/78dcb7266bf73b57160253dcb1f190748a512e9a)) by Christian Hamburger Grøngaard (christian.groengaard@sanity.io)
* **sanity:** add missing translation string ([#11001](https://github.com/sanity-io/sanity/issues/11001)) ([46263b9](https://github.com/sanity-io/sanity/commit/46263b9b186b7beab5a4d91e192099738d0cfaa2)) by Bjørge Næss (bjoerge@gmail.com)
* **studio:** pass asset type as context instead of argument ([#11038](https://github.com/sanity-io/sanity/issues/11038)) ([a105a57](https://github.com/sanity-io/sanity/commit/a105a5717792f0203413fdeacf55e8b4ba74cf69)) by Bjørge Næss (bjoerge@gmail.com)
* when releases disabled don't show create release options ([#11064](https://github.com/sanity-io/sanity/issues/11064)) ([7956975](https://github.com/sanity-io/sanity/commit/7956975faa05fff9bd34c571f655d9769d0142c2)) by Jordan Lawrence (jordanl17@me.com)

## [4.13.0](https://github.com/sanity-io/sanity/compare/v4.12.0...v4.13.0) (2025-11-03)

### Features

* Add shopify domain to shopify template ([#10983](https://github.com/sanity-io/sanity/issues/10983)) ([6138bda](https://github.com/sanity-io/sanity/commit/6138bda22905993b66b678d23d2ced43db23e060)) by Indrek Kärner (152283155+indrekkarner@users.noreply.github.com)
* **cli/blueprints:** doctor command ([#10987](https://github.com/sanity-io/sanity/issues/10987)) ([7485f28](https://github.com/sanity-io/sanity/commit/7485f28d37a3b8dddd8b8f07b404fcbf3cbf0f33)) by Taylor Beseda (tbeseda@gmail.com)
* **core:** array item upload progress tracking ([#10911](https://github.com/sanity-io/sanity/issues/10911)) ([4ed970b](https://github.com/sanity-io/sanity/commit/4ed970bfb1e63a7d8ae7ea4a05a06068d7dc856a)) by Per-Kristian Nordnes (per.kristian.nordnes@gmail.com)

### Bug Fixes

* add showTimeZone prop to DateTimeInput and ScheduleDraftDialog ([#10950](https://github.com/sanity-io/sanity/issues/10950)) ([343ab1a](https://github.com/sanity-io/sanity/commit/343ab1a46950fc969a78ba42132afdf711649c76)) by Jordan Lawrence (jordanl17@me.com)
* add translation for scheduled draft release title ([#10970](https://github.com/sanity-io/sanity/issues/10970)) ([0a5a713](https://github.com/sanity-io/sanity/commit/0a5a713f2d47298a27b6b70498b72a51be33ba48)) by Jordan Lawrence (jordanl17@me.com)
* **ci:** update slack GH action usage after major version bump ([#10986](https://github.com/sanity-io/sanity/issues/10986)) ([e404554](https://github.com/sanity-io/sanity/commit/e40455427ce66449fdae89292e22c78ce5fe193b)) by Bjørge Næss (bjoerge@gmail.com)
* **cli:** fix error when running sanity undeploy for app ([#10993](https://github.com/sanity-io/sanity/issues/10993)) ([25874c0](https://github.com/sanity-io/sanity/commit/25874c04aa96bc6afe16cbc88d3467da63a46d1a)) by Bjørge Næss (bjoerge@gmail.com)
* **codegen:** handle resolution of deeply nested imports using re-exports ([#10982](https://github.com/sanity-io/sanity/issues/10982)) ([16c45f5](https://github.com/sanity-io/sanity/commit/16c45f56c1a14ae2f90ab351e6d609094daa24e2)) by Ragnar Rognstad (rognstad.ragnar@gmail.com)
* **core:** fixes issue where Sanity crashes when process is not defined ([#10978](https://github.com/sanity-io/sanity/issues/10978)) ([1f5b1aa](https://github.com/sanity-io/sanity/commit/1f5b1aae2723b6979c279a2a3a2be6286b6cde24)) by Davey Kropf (dkropf@kaliber.net)
* **core:** use event timestamp in revision status line ([#10961](https://github.com/sanity-io/sanity/issues/10961)) ([b402b93](https://github.com/sanity-io/sanity/commit/b402b93a012be8c6c20e9f15523bd2a6e732d162)) by Pedro Bonamin (46196328+pedrobonamin@users.noreply.github.com)
* **deps:** catalog vitest, jsdom add overrides ([a54467e](https://github.com/sanity-io/sanity/commit/a54467e2e5a2b6cd0fceb46b37f3143577cb45bc)) by Bjørge Næss (bjoerge@gmail.com)
* **deps:** update dependency @sanity/client to ^7.12.0 ([#10896](https://github.com/sanity-io/sanity/issues/10896)) ([9f72cc6](https://github.com/sanity-io/sanity/commit/9f72cc6608d81e14692ea0e0538169c23b5b9253)) by renovate[bot] (29139614+renovate[bot]@users.noreply.github.com)
* **deps:** update dependency @sanity/comlink to v4 ([#10897](https://github.com/sanity-io/sanity/issues/10897)) ([e539491](https://github.com/sanity-io/sanity/commit/e53949130fdd2f10926febc52537a5d6387cdd42)) by renovate[bot] (29139614+renovate[bot]@users.noreply.github.com)
* **deps:** update dependency @sanity/presentation-comlink to v2 ([#10898](https://github.com/sanity-io/sanity/issues/10898)) ([53640e2](https://github.com/sanity-io/sanity/commit/53640e2e8fd06bd1eb7c379b5674eac00c262e01)) by renovate[bot] (29139614+renovate[bot]@users.noreply.github.com)
* **deps:** Update portabletext ([#10977](https://github.com/sanity-io/sanity/issues/10977)) ([3fe929d](https://github.com/sanity-io/sanity/commit/3fe929d56356f3d58c2b0d1ad87f520e7bbcb7ea)) by renovate[bot] (29139614+renovate[bot]@users.noreply.github.com)
* **efps:** allow setting apihost via env ([#10953](https://github.com/sanity-io/sanity/issues/10953)) ([999c5ca](https://github.com/sanity-io/sanity/commit/999c5ca9ac1f83023036b43c4b63cf5518d1b580)) by Bjørge Næss (bjoerge@gmail.com)
* **efps:** fix bad quote ([#10967](https://github.com/sanity-io/sanity/issues/10967)) ([1e0a7fd](https://github.com/sanity-io/sanity/commit/1e0a7fd2357e1b22d2037bde4fbf7a8dbd597433)) by Bjørge Næss (bjoerge@gmail.com)
* hide upsell when schedules exist ([#10988](https://github.com/sanity-io/sanity/issues/10988)) ([a97d446](https://github.com/sanity-io/sanity/commit/a97d44694d55d44d8937b01d9dc239dfd66095db)) by Jordan Lawrence (jordanl17@me.com)
* resolving issues with nesting inside parent popover for delete and pub now actions ([#10973](https://github.com/sanity-io/sanity/issues/10973)) ([208da88](https://github.com/sanity-io/sanity/commit/208da8889d0dea3f78d7a6961e72d8f62012fcb3)) by Jordan Lawrence (jordanl17@me.com)
* **sanity:** apply proper fix for missing `process` global ([#10996](https://github.com/sanity-io/sanity/issues/10996)) ([5fec59e](https://github.com/sanity-io/sanity/commit/5fec59ea8f173d02166fde96026fbea9a36d0f81)) by Bjørge Næss (bjoerge@gmail.com)
* **structure,presentation:** no extraneous deps eslint warning ([0fd0268](https://github.com/sanity-io/sanity/commit/0fd026892e688b4c630dae661a011a741531e165)) by pedrobonamin (pedrobonamin@gmail.com)
* **structure,presentation:** no extraneous deps eslint warning ([#10976](https://github.com/sanity-io/sanity/issues/10976)) ([97da840](https://github.com/sanity-io/sanity/commit/97da840f27d57bed804dc31a91f81ee37f0b00cb)) by Pedro Bonamin (46196328+pedrobonamin@users.noreply.github.com)
* **structure:** add document perspective provider for scheduled drafts ([#10991](https://github.com/sanity-io/sanity/issues/10991)) ([cf45a72](https://github.com/sanity-io/sanity/commit/cf45a72102e1764cbb89d02e2a6b077a556e5761)) by Pedro Bonamin (46196328+pedrobonamin@users.noreply.github.com)
* update Popover component to allow overriding animation behavior ([#10966](https://github.com/sanity-io/sanity/issues/10966)) ([1c21bf8](https://github.com/sanity-io/sanity/commit/1c21bf84084666f946801fc58b18f67b6a8c5935)) by Jordan Lawrence (jordanl17@me.com)
* use www for sanity website urls ([#10994](https://github.com/sanity-io/sanity/issues/10994)) ([de66f58](https://github.com/sanity-io/sanity/commit/de66f58229ed3999cd2c193cac6df48aa3046e58)) by Bjørge Næss (bjoerge@gmail.com)

## [4.12.0](https://github.com/sanity-io/sanity/compare/v4.11.0...v4.12.0) (2025-10-28)

### Features

* add config flag for nested object dialog (beta) ([#10912](https://github.com/sanity-io/sanity/issues/10912)) ([07a25d3](https://github.com/sanity-io/sanity/commit/07a25d3d1b79b926b2df2e5818f7878c6a36ade9)) by RitaDias (rita@sanity.io)
* add initial  approach to a nested objects navigation dialog ([#10759](https://github.com/sanity-io/sanity/issues/10759)) ([c1be253](https://github.com/sanity-io/sanity/commit/c1be2530095d24a0190903c39f3a407ba1e83111)) by RitaDias (rita@sanity.io)
* **core:** adds single doc releases plugin. ([#10890](https://github.com/sanity-io/sanity/issues/10890)) ([2607d79](https://github.com/sanity-io/sanity/commit/2607d796a43b0bfbb5b75c0034c1d5902a2df74b)) by Pedro Bonamin (46196328+pedrobonamin@users.noreply.github.com)
* **core:** adds View scheduled drafts menu action for scheduled drafts ([#10923](https://github.com/sanity-io/sanity/issues/10923)) ([2747339](https://github.com/sanity-io/sanity/commit/2747339182620a61e56281e807fa9067810fb9a0)) by Pedro Bonamin (46196328+pedrobonamin@users.noreply.github.com)
* **core:** Scheduled drafts upsell ([#10933](https://github.com/sanity-io/sanity/issues/10933)) ([d0a8a7e](https://github.com/sanity-io/sanity/commit/d0a8a7e6d26d0a357370b7adf03a168991b2e6a0)) by Pedro Bonamin (46196328+pedrobonamin@users.noreply.github.com)
* **media:** allow setting aspect definition to public ([#10900](https://github.com/sanity-io/sanity/issues/10900)) ([810bf28](https://github.com/sanity-io/sanity/commit/810bf28acd1ca80696297dbb16192ae771ceb6f8)) by Sindre Gulseth (sgulseth@gmail.com)
* **sanity:** add `compareValue` to input component props ([9f6ee90](https://github.com/sanity-io/sanity/commit/9f6ee9072e285779a30bf9e92c24c65d85d5024e)) by Ash (ash@sanity.io)
* **sanity:** add inline diff support to Portable Text Editor ([75e44c2](https://github.com/sanity-io/sanity/commit/75e44c2bde768052892bf69b6fc441edd9b1d918)) by Ash (ash@sanity.io)
* **sanity:** increase specificity of string diff segment styles ([53d7c15](https://github.com/sanity-io/sanity/commit/53d7c15e91081bcca08869edcb9858fc9819c8c2)) by Ash (ash@sanity.io)
* **sanity:** skip unnecessary work when inline changes not switched on ([847673d](https://github.com/sanity-io/sanity/commit/847673d8f0710ce76f3011d0a80d16890d32a60a)) by Ash (ash@sanity.io)
* **sanity:** support custom `anchorPath` and `focusPath` in `computeRangeDecorations` ([5f45705](https://github.com/sanity-io/sanity/commit/5f4570577369559667d2180f5f096b88704795dc)) by Ash (ash@sanity.io)
* schedule dangling active cardinality one releases ([#10941](https://github.com/sanity-io/sanity/issues/10941)) ([c8e7f48](https://github.com/sanity-io/sanity/commit/c8e7f48b6a563c65bfebd6076a9a518e0a725f7a)) by Jordan Lawrence (jordanl17@me.com)
* showing document validation errors inside scheduled drafts list ([#10948](https://github.com/sanity-io/sanity/issues/10948)) ([3d9ff3b](https://github.com/sanity-io/sanity/commit/3d9ff3bfe28a75fb05c3ca3359d2fc6afc415271)) by Jordan Lawrence (jordanl17@me.com)

### Bug Fixes

* **auth:** having no roles array on your user marks you as unauthorized ([#10932](https://github.com/sanity-io/sanity/issues/10932)) ([266eca8](https://github.com/sanity-io/sanity/commit/266eca8cbcaaebb3559401f6ce1588a1ddd9f419)) by Josh (37798644+joshuaellis@users.noreply.github.com)
* **auth:** include authenticated in roles check ([7fe20a1](https://github.com/sanity-io/sanity/commit/7fe20a1bd5bd14d8dbbf56350b6e696a02829f22)) by Bjørge Næss (bjoerge@gmail.com)
* **core:** avoid workspace dependent hook CorsOriginError view ([#10935](https://github.com/sanity-io/sanity/issues/10935)) ([73e6173](https://github.com/sanity-io/sanity/commit/73e6173220309fac9553525af6af1b5413ee388c)) by Bjørge Næss (bjoerge@gmail.com)
* **core:** close icon alignment in studio announcements card ([#10909](https://github.com/sanity-io/sanity/issues/10909)) ([e641a1c](https://github.com/sanity-io/sanity/commit/e641a1ce3304e3d9493fabadf70c9680332d8350)) by Pedro Bonamin (46196328+pedrobonamin@users.noreply.github.com)
* **core:** don't open release create dialog after clicking documentation link ([#10944](https://github.com/sanity-io/sanity/issues/10944)) ([92739bb](https://github.com/sanity-io/sanity/commit/92739bba60d9e86e13126aec29c3231e82f28d36)) by Pedro Bonamin (46196328+pedrobonamin@users.noreply.github.com)
* **core:** remove useRawPerspective in favor of perspective ([#10947](https://github.com/sanity-io/sanity/issues/10947)) ([1e9d639](https://github.com/sanity-io/sanity/commit/1e9d6399848ee187eb7bf46c0779cc232fd35d30)) by Pedro Bonamin (46196328+pedrobonamin@users.noreply.github.com)
* **core:** single doc scheduled publishing updates ([#10884](https://github.com/sanity-io/sanity/issues/10884)) ([a68bab9](https://github.com/sanity-io/sanity/commit/a68bab971d16ecf575fdd8c137335bd8feda986d)) by Pedro Bonamin (46196328+pedrobonamin@users.noreply.github.com)
* **core:** use release limit instead of count for upsell dialog ([#10929](https://github.com/sanity-io/sanity/issues/10929)) ([14a614c](https://github.com/sanity-io/sanity/commit/14a614c49583d175c98dd74bd3d10b5b4714a1e3)) by Pedro Bonamin (46196328+pedrobonamin@users.noreply.github.com)
* **deps:** update dependency @portabletext/editor to ^2.15.5 ([#10927](https://github.com/sanity-io/sanity/issues/10927)) ([d62524f](https://github.com/sanity-io/sanity/commit/d62524f3a3c2ed9c48d9103d37b43afd57cf36f4)) by renovate[bot] (29139614+renovate[bot]@users.noreply.github.com)
* **deps:** Update portabletext ([#10902](https://github.com/sanity-io/sanity/issues/10902)) ([f829425](https://github.com/sanity-io/sanity/commit/f829425f5fa0ff5ec0e0b7b8e103322ab5f49bb9)) by renovate[bot] (29139614+renovate[bot]@users.noreply.github.com)
* overflow for titles ([#10943](https://github.com/sanity-io/sanity/issues/10943)) ([2a7757c](https://github.com/sanity-io/sanity/commit/2a7757c3f134165456f0f28a4046d429b372dc36)) by RitaDias (rita@sanity.io)
* rescheduling scheduled draft updates metadata.intendedPublishAt too ([#10919](https://github.com/sanity-io/sanity/issues/10919)) ([66b1858](https://github.com/sanity-io/sanity/commit/66b18583c288785b382b3090e1666a630e4269bd)) by Jordan Lawrence (jordanl17@me.com)
* **sanity:** add more detailed version info for deployed test-studios ([#10908](https://github.com/sanity-io/sanity/issues/10908)) ([b2c8975](https://github.com/sanity-io/sanity/commit/b2c8975b64ee9cda5927e6dfd1824df50aa946f2)) by Bjørge Næss (bjoerge@gmail.com)
* **sanity:** handle processing video assets ([#10949](https://github.com/sanity-io/sanity/issues/10949)) ([abf39f7](https://github.com/sanity-io/sanity/commit/abf39f760a3c522cff819172c53484f8ad162865)) by Fred Carlsen (fred@sjelfull.no)
* **sanity:** PTE error upon patch type unexpected by optimistic change handler ([e453150](https://github.com/sanity-io/sanity/commit/e4531502cdbdeb31cbb2d413fff5107d4e292c98)) by Ash (ash@sanity.io)
* **sanity:** scrolling in expanded Portable Text Editor ([7519fdb](https://github.com/sanity-io/sanity/commit/7519fdbfb6aa68a80c8f04cdc3c3a3ce57d599e4)) by Ash (ash@sanity.io)

## [4.11.0](https://github.com/sanity-io/sanity/compare/v4.10.3...v4.11.0) (2025-10-21)

### Features

* **sanity:** add UI control for toggling visibility of inline changes ([2f71623](https://github.com/sanity-io/sanity/commit/2f716237597c3887c2a2f18c98ce6d9e8ec8d279)) by Ash (ash@sanity.io)
* scheduled drafts uses `sanity.config` property proper to disable ([#10635](https://github.com/sanity-io/sanity/issues/10635)) ([50a2e6e](https://github.com/sanity-io/sanity/commit/50a2e6e695e352f6878782686049995a58bc40f3)) by Jordan Lawrence (jordanl17@me.com)

### Bug Fixes

* **cli:** pipe stderr when installing dependencies ([#10839](https://github.com/sanity-io/sanity/issues/10839)) ([704a357](https://github.com/sanity-io/sanity/commit/704a357fc0c0e172fc9f4c5c44e5ed275e4895fe)) by Bjørge Næss (bjoerge@gmail.com)
* **core:** mention options in tasks comments showing as unauthorized ([#10832](https://github.com/sanity-io/sanity/issues/10832)) ([6c34de9](https://github.com/sanity-io/sanity/commit/6c34de9c4362734aabfd2af22e1de982a9529903)) by Pedro Bonamin (46196328+pedrobonamin@users.noreply.github.com)
* **deps:** Update CodeMirror ([#10876](https://github.com/sanity-io/sanity/issues/10876)) ([2a973f2](https://github.com/sanity-io/sanity/commit/2a973f24996571d9c1c3910eddf02c233b0984ab)) by renovate[bot] (29139614+renovate[bot]@users.noreply.github.com)
* **deps:** update dependency @portabletext/to-html to v3 ([#10882](https://github.com/sanity-io/sanity/issues/10882)) ([bbadd73](https://github.com/sanity-io/sanity/commit/bbadd73136420ec2115787e30b09c438b8e7c84b)) by renovate[bot] (29139614+renovate[bot]@users.noreply.github.com)
* **deps:** update dependency @sanity/client to ^7.12.0 ([#10838](https://github.com/sanity-io/sanity/issues/10838)) ([3250d26](https://github.com/sanity-io/sanity/commit/3250d26aa4818df2c086db75d677b32ab9f71628)) by renovate[bot] (29139614+renovate[bot]@users.noreply.github.com)
* **deps:** update dependency @sanity/comlink to ^3.1.1 ([#10880](https://github.com/sanity-io/sanity/issues/10880)) ([3ab3368](https://github.com/sanity-io/sanity/commit/3ab336840780b69c74e1038b025c0e745934dc28)) by renovate[bot] (29139614+renovate[bot]@users.noreply.github.com)
* **deps:** update dependency @sanity/insert-menu to v2.1.0 ([#10881](https://github.com/sanity-io/sanity/issues/10881)) ([43d06fe](https://github.com/sanity-io/sanity/commit/43d06fe154096def1f015124df581ef9894612af)) by renovate[bot] (29139614+renovate[bot]@users.noreply.github.com)
* **deps:** update dependency @sanity/mutate to ^0.14.0 ([#10837](https://github.com/sanity-io/sanity/issues/10837)) ([0d5e3cb](https://github.com/sanity-io/sanity/commit/0d5e3cb544e84f22430f6e5f8730d561f98d43ad)) by renovate[bot] (29139614+renovate[bot]@users.noreply.github.com)
* **deps:** update dependency @sanity/presentation-comlink to ^1.0.33 ([#10870](https://github.com/sanity-io/sanity/issues/10870)) ([6e450a6](https://github.com/sanity-io/sanity/commit/6e450a653a7e2fc618b55dabe5f4f406ecb0b53f)) by renovate[bot] (29139614+renovate[bot]@users.noreply.github.com)
* **deps:** update dependency framer-motion to ^12.23.24 ([#10877](https://github.com/sanity-io/sanity/issues/10877)) ([fd13c36](https://github.com/sanity-io/sanity/commit/fd13c3611197df326bfb42674b024f94f28d9735)) by renovate[bot] (29139614+renovate[bot]@users.noreply.github.com)
* **deps:** update dependency groq-js to ^1.20.0 ([#10852](https://github.com/sanity-io/sanity/issues/10852)) ([ae0f0c7](https://github.com/sanity-io/sanity/commit/ae0f0c78f89281b48f0dec0340ae55acf51c768b)) by renovate[bot] (29139614+renovate[bot]@users.noreply.github.com)
* **deps:** update dependency react-rx to ^4.2.2 ([#10879](https://github.com/sanity-io/sanity/issues/10879)) ([eae61c8](https://github.com/sanity-io/sanity/commit/eae61c89753246e6e773968fea8248855c46ae72)) by renovate[bot] (29139614+renovate[bot]@users.noreply.github.com)
* **deps:** update dependency xstate to ^5.23.0 ([#10872](https://github.com/sanity-io/sanity/issues/10872)) ([41d75ca](https://github.com/sanity-io/sanity/commit/41d75cacfbb222deaab3a741277a4ad21cd77cf2)) by renovate[bot] (29139614+renovate[bot]@users.noreply.github.com)
* **deps:** Update portabletext ([#10851](https://github.com/sanity-io/sanity/issues/10851)) ([0562b47](https://github.com/sanity-io/sanity/commit/0562b472be4698fbf56be908c9218a03e59dfd8a)) by renovate[bot] (29139614+renovate[bot]@users.noreply.github.com)
* fix issue where publishing a release with drafts disabled would lead to the draft perspective ([#10833](https://github.com/sanity-io/sanity/issues/10833)) ([ad2adb7](https://github.com/sanity-io/sanity/commit/ad2adb7123831b189fa79bae5cf80dbe26c05c59)) by RitaDias (rita@sanity.io)
* issues where switching date that didn't mirror the local timezone would have issues with the hours / picked dates ([#10830](https://github.com/sanity-io/sanity/issues/10830)) ([e7289bd](https://github.com/sanity-io/sanity/commit/e7289bdb832c05c6a852cca6e7dc1c541600b370)) by RitaDias (rita@sanity.io)
* published document uses the draft document's title ([#10827](https://github.com/sanity-io/sanity/issues/10827)) ([6c81fa3](https://github.com/sanity-io/sanity/commit/6c81fa3986351fca4688bc88fec877ba94247ce6)) by Jordan Lawrence (jordanl17@me.com)
* **sanity:** do not compute inline diff using comparison value if there is no upstream version ([7a76727](https://github.com/sanity-io/sanity/commit/7a767271febd5227312d98b444cf98440d713c0c)) by Ash (ash@sanity.io)
* **sanity:** stale read-only styles rendered for `StringInputPortableText` ([be29073](https://github.com/sanity-io/sanity/commit/be290730035bc97b00ea6def53d0b7e576fb957b)) by Ash (ash@sanity.io)

## [4.10.3](https://github.com/sanity-io/sanity/compare/v4.10.2...v4.10.3) (2025-10-14)

### Bug Fixes

* add --prod when in main ([#10787](https://github.com/sanity-io/sanity/issues/10787)) ([39ad712](https://github.com/sanity-io/sanity/commit/39ad712d47bcf824bd50cb64cfcc1dd134e7cbfb))
* **cli:** default dashboard url should use dev as the search param not url ([#10813](https://github.com/sanity-io/sanity/issues/10813)) ([9c34aff](https://github.com/sanity-io/sanity/commit/9c34affda6738231d52a7e3e3d2ff2d1b5f08aca))
* datetime custom types resolves field wrapper ([#10809](https://github.com/sanity-io/sanity/issues/10809)) ([f3ab8cd](https://github.com/sanity-io/sanity/commit/f3ab8cd00632c33020febf7187ff4073ac65f54a))
* **deps:** update dependency @portabletext/block-tools to ^3.5.10 ([#10807](https://github.com/sanity-io/sanity/issues/10807)) ([3f5441b](https://github.com/sanity-io/sanity/commit/3f5441bc1d21f0c8b9b2d08877a193b2225d2cb0))
* **deps:** update dependency @portabletext/block-tools to ^3.5.9 ([#10794](https://github.com/sanity-io/sanity/issues/10794)) ([a16f5b9](https://github.com/sanity-io/sanity/commit/a16f5b98dc9ab1c193dc77ed3d0cb8dc8f9aaa84))
* **deps:** update dependency @portabletext/editor to ^2.13.4 ([#10795](https://github.com/sanity-io/sanity/issues/10795)) ([b89f08a](https://github.com/sanity-io/sanity/commit/b89f08a367e51ac020f7a2f3fb854cd1ced99fd3))
* **deps:** update dependency @portabletext/editor to ^2.13.7 ([#10801](https://github.com/sanity-io/sanity/issues/10801)) ([f976597](https://github.com/sanity-io/sanity/commit/f97659787dc5bfb0e0d8464768200805e3fbd00a))
* **deps:** update dependency @sanity/client to ^7.11.2 ([#10796](https://github.com/sanity-io/sanity/issues/10796)) ([a06dd5b](https://github.com/sanity-io/sanity/commit/a06dd5bbeac4a9e4a106cd6839358a7059052989))
* **deps:** update dependency @sanity/client to ^7.12.0 ([#10802](https://github.com/sanity-io/sanity/issues/10802)) ([391127a](https://github.com/sanity-io/sanity/commit/391127adf802b946deba689f64099cb4ee306e61))
* **deps:** update React Compiler dependencies 🤖 ✨ ([#10808](https://github.com/sanity-io/sanity/issues/10808)) ([74e5445](https://github.com/sanity-io/sanity/commit/74e54453b1eb032179c11cc1def82fc71d8eb08d))
* fix issue related to the efps stuff ([#10793](https://github.com/sanity-io/sanity/issues/10793)) ([4231352](https://github.com/sanity-io/sanity/commit/4231352b0fe9e65a3f6c6d679cddb7a5d184d087))

## [4.10.2](https://github.com/sanity-io/sanity/compare/v4.10.1...v4.10.2) (2025-09-30)

### Bug Fixes

* **cli:** pass appType param when fetching existing SDK apps ([#10775](https://github.com/sanity-io/sanity/issues/10775)) ([b870af5](https://github.com/sanity-io/sanity/commit/b870af5f1ca1fb9011d25b559cb0dbccfe40179d))
* **cli:** remove redundant curly brace in code example ([#10781](https://github.com/sanity-io/sanity/issues/10781)) ([792c250](https://github.com/sanity-io/sanity/commit/792c250c149ee9a782e48f38fdfca0badfb1f0e2))
* **core:** avoid repeated requests in case of failing project requests ([#10770](https://github.com/sanity-io/sanity/issues/10770)) ([c03497f](https://github.com/sanity-io/sanity/commit/c03497f939b5cd0107bb333c9a2f41eae03c49ad))
* delay teardown of get-org-id request ([#10771](https://github.com/sanity-io/sanity/issues/10771)) ([de40474](https://github.com/sanity-io/sanity/commit/de40474d2e8b945634194ee77882945bdbd463f2))
* **deps:** update dependency @portabletext/block-tools to ^3.5.8 ([#10783](https://github.com/sanity-io/sanity/issues/10783)) ([13ef5e3](https://github.com/sanity-io/sanity/commit/13ef5e3771b87497d3e678f829cf572dd5dfb1ca))
* **deps:** update dependency @portabletext/editor to ^2.13.3 ([#10784](https://github.com/sanity-io/sanity/issues/10784)) ([b6c49ab](https://github.com/sanity-io/sanity/commit/b6c49ab7bc71b7631a9e2ce0dea2261a61adb691))
* **deps:** update dependency framer-motion to ^12.23.22 ([#10768](https://github.com/sanity-io/sanity/issues/10768)) ([268d44a](https://github.com/sanity-io/sanity/commit/268d44a75080da1ced68ae7efbe088c9ab233ac0))
* **deps:** update React Compiler dependencies 🤖 ✨ ([#10777](https://github.com/sanity-io/sanity/issues/10777)) ([128ea47](https://github.com/sanity-io/sanity/commit/128ea47658c270baaa5f09a66739acae86abf66d))
* only reading server metadata when unfocused from input ([#10749](https://github.com/sanity-io/sanity/issues/10749)) ([a255a6d](https://github.com/sanity-io/sanity/commit/a255a6d894d0be3f5d82a716909ddcda0e7ad257))
* **structure:** pass the same documentId to the favorite toggle as to history ([#10779](https://github.com/sanity-io/sanity/issues/10779)) ([fb9257f](https://github.com/sanity-io/sanity/commit/fb9257f8066abbe4d1c17658d1a6a632fc92fa79))
* the main efps also needs to be deployed ([#10786](https://github.com/sanity-io/sanity/issues/10786)) ([8430ecf](https://github.com/sanity-io/sanity/commit/8430ecf63ddb1bc30f45ff93e00330ab505f1761))
* use www for website urls ([#10788](https://github.com/sanity-io/sanity/issues/10788)) ([071e54e](https://github.com/sanity-io/sanity/commit/071e54ef0af37cc5c5b213bf1d12a63583b1d4e6))

## [4.10.1](https://github.com/sanity-io/sanity/compare/v4.10.0...v4.10.1) (2025-09-25)

### Bug Fixes

* **core:** wrap useReferringDocuments projection in curly braces ([#10750](https://github.com/sanity-io/sanity/issues/10750)) ([8e15373](https://github.com/sanity-io/sanity/commit/8e1537391d8ee80873213e7916b796895c0512dd))
* **deps:** update dependency @portabletext/editor to ^2.13.1 ([#10747](https://github.com/sanity-io/sanity/issues/10747)) ([5edcd32](https://github.com/sanity-io/sanity/commit/5edcd328ad3e8cfff1c2677b44c8ad2bfa298316))
* **deps:** update dependency @portabletext/editor to ^2.13.2 ([#10752](https://github.com/sanity-io/sanity/issues/10752)) ([962c5b0](https://github.com/sanity-io/sanity/commit/962c5b01037e488a4ef0e3c1620828b4fc406a98))
* **deps:** update dependency groq-js to ^1.19.0 ([#10751](https://github.com/sanity-io/sanity/issues/10751)) ([0e61cf3](https://github.com/sanity-io/sanity/commit/0e61cf345b61c49a2408c40210e60aa165ea8a97))
* fix issue where single workspaces weren't opening the dropdown to show the new manage actions ([#10746](https://github.com/sanity-io/sanity/issues/10746)) ([29fdbfe](https://github.com/sanity-io/sanity/commit/29fdbfec1387979b984fdaf446d31977f7690e70))
* **sanity:** make new manage links staging aware ([#10753](https://github.com/sanity-io/sanity/issues/10753)) ([db183ef](https://github.com/sanity-io/sanity/commit/db183ef64afb49cbf38a6959f2fd51bfbb4042fb))
* **sanity:** pasting Portable Text data into `StringInputPortableText` ([#10748](https://github.com/sanity-io/sanity/issues/10748)) ([0f14b5c](https://github.com/sanity-io/sanity/commit/0f14b5c4ef8843c4163b3cebd9d20ac54677b0d2))
* **sanity:** use the correct colour for diffs in draft versions ([#10738](https://github.com/sanity-io/sanity/issues/10738)) ([1b86d66](https://github.com/sanity-io/sanity/commit/1b86d66400b5765c08985dbc1e72b7d09a955a41))

## [4.10.0](https://github.com/sanity-io/sanity/compare/v4.9.0...v4.10.0) (2025-09-23)

### Features

* add the dev/efps for vercel deployment project ([#10661](https://github.com/sanity-io/sanity/issues/10661)) ([22d5689](https://github.com/sanity-io/sanity/commit/22d5689b741bda0682abedae85ee00492615d886))
* **sanity:** add strict version layering ([cdb7d83](https://github.com/sanity-io/sanity/commit/cdb7d83d5e0b5443627730d19765d0853d42c280))
* **sanity:** export `getDocumentIsInPerspective` ([066182d](https://github.com/sanity-io/sanity/commit/066182d252f6b1843ea3ec594407721279c3e00d))
* **sanity:** use strict version layering when opening document comparison view ([c11fbe5](https://github.com/sanity-io/sanity/commit/c11fbe5e581753269ecc4ce4bf0e7886bc1fb82e))
* **sanity:** use upstream version as comparison value in document editor ([#10655](https://github.com/sanity-io/sanity/issues/10655)) ([1b4ee38](https://github.com/sanity-io/sanity/commit/1b4ee386822f114f9aac638dc0561aa03eed078c))
* update recipes from deprecations and add qroq functions ([#10613](https://github.com/sanity-io/sanity/issues/10613)) ([bd456d6](https://github.com/sanity-io/sanity/commit/bd456d681441ac31b6b8a210f2276e1d31c5a574))

### Bug Fixes

* **core:** sanitize authorization header from copy error details ([#10582](https://github.com/sanity-io/sanity/issues/10582)) ([8feeace](https://github.com/sanity-io/sanity/commit/8feeacea5b35845f8a3e88230d5d38cda90cd117))
* **core:** tasks due dates showing incorrect value on timezones behind UTC ([#10680](https://github.com/sanity-io/sanity/issues/10680)) ([a033aad](https://github.com/sanity-io/sanity/commit/a033aad7d2d741a1841e0019a014626b204b5ae4))
* **deps:** update dependency @portabletext/block-tools to ^3.5.6 ([#10662](https://github.com/sanity-io/sanity/issues/10662)) ([8168375](https://github.com/sanity-io/sanity/commit/816837593ede0ba4ef4bcd421de82e507c6806e8))
* **deps:** update dependency @portabletext/block-tools to ^3.5.7 ([#10722](https://github.com/sanity-io/sanity/issues/10722)) ([7eda14c](https://github.com/sanity-io/sanity/commit/7eda14cbce435ad5a9983fec566e4956502d732d))
* **deps:** update dependency @portabletext/editor to ^2.12.1 ([#10663](https://github.com/sanity-io/sanity/issues/10663)) ([6387c2a](https://github.com/sanity-io/sanity/commit/6387c2a9840b47f2652f9c229c8f9511453d9770))
* **deps:** update dependency @portabletext/editor to ^2.12.3 ([#10716](https://github.com/sanity-io/sanity/issues/10716)) ([97f5149](https://github.com/sanity-io/sanity/commit/97f5149309d0e78f2d972a84036cc3a739d7862c))
* **deps:** update dependency @portabletext/editor to ^2.13.0 ([#10736](https://github.com/sanity-io/sanity/issues/10736)) ([a964a24](https://github.com/sanity-io/sanity/commit/a964a2419f1fac50fdbfbde18440bc8c214612c8))
* **deps:** update dependency @sanity/client to ^7.11.2 ([#10667](https://github.com/sanity-io/sanity/issues/10667)) ([3d3ea0d](https://github.com/sanity-io/sanity/commit/3d3ea0df4bad43af82ae6b10f0c2ca6c7270bfeb))
* **deps:** update dependency @sanity/ui to ^3.1.3 ([#10673](https://github.com/sanity-io/sanity/issues/10673)) ([43d4d8e](https://github.com/sanity-io/sanity/commit/43d4d8e69cb78eaffca0e0c7bede1a84aab93b55))
* **deps:** update dependency @sanity/ui to ^3.1.4 ([#10691](https://github.com/sanity-io/sanity/issues/10691)) ([cbab31b](https://github.com/sanity-io/sanity/commit/cbab31b5d6c7ac8c36c8d2f044a0b336c1df7e61))
* **deps:** update dependency @sanity/ui to ^3.1.5 ([#10706](https://github.com/sanity-io/sanity/issues/10706)) ([1387e57](https://github.com/sanity-io/sanity/commit/1387e57333104649f3e9929864f34f7bf38c07b8))
* **deps:** update dependency framer-motion to ^12.23.13 ([#10651](https://github.com/sanity-io/sanity/issues/10651)) ([f0c5ca1](https://github.com/sanity-io/sanity/commit/f0c5ca1f09f72957d452fa068c7cb26ebad0aa08))
* **deps:** update dependency framer-motion to ^12.23.16 ([#10688](https://github.com/sanity-io/sanity/issues/10688)) ([299c200](https://github.com/sanity-io/sanity/commit/299c20072043b6aa2b2e4db9d298d4fdc7cfeb11))
* **deps:** update dependency framer-motion to ^12.23.18 ([#10701](https://github.com/sanity-io/sanity/issues/10701)) ([73f0dd6](https://github.com/sanity-io/sanity/commit/73f0dd6a1fc58cf35c9b41217f6880345d24d907))
* **deps:** update dependency framer-motion to ^12.23.19 ([#10728](https://github.com/sanity-io/sanity/issues/10728)) ([8e320db](https://github.com/sanity-io/sanity/commit/8e320db00c2562f165ae57436f0b987de192f644))
* **deps:** update dependency react-rx to ^4.2.1 ([#10717](https://github.com/sanity-io/sanity/issues/10717)) ([4d26a51](https://github.com/sanity-io/sanity/commit/4d26a51ac383d40436ccf26cbaac091717bba473))
* **deps:** update dependency xstate to ^5.22.0 ([#10690](https://github.com/sanity-io/sanity/issues/10690)) ([1893e40](https://github.com/sanity-io/sanity/commit/1893e40a7c16f4d6950a3a3b2637e416c76ba0bf))
* ignore env files ([#10684](https://github.com/sanity-io/sanity/issues/10684)) ([6e091b1](https://github.com/sanity-io/sanity/commit/6e091b18d1953bea1c566903432aa86228c9bb40))
* **sanity:** add a warning for version info dialog if appId is missing ([#10659](https://github.com/sanity-io/sanity/issues/10659)) ([dadb15c](https://github.com/sanity-io/sanity/commit/dadb15c6bf912ff3903d647f5eaa0f01545cc835))
* scheduled pub action only shows when releases enabled ([#10649](https://github.com/sanity-io/sanity/issues/10649)) ([15416c3](https://github.com/sanity-io/sanity/commit/15416c35ce6a9c60526d070322199b475e6b352e))
* **structure:** use origin for comments studio url ([#10677](https://github.com/sanity-io/sanity/issues/10677)) ([d1ebf15](https://github.com/sanity-io/sanity/commit/d1ebf15a1bb02b7b3da041ae5e7f1f1a74871d15))
* use generated react compiler typings ([#10672](https://github.com/sanity-io/sanity/issues/10672)) ([ac6c9a0](https://github.com/sanity-io/sanity/commit/ac6c9a09559c4ae33929f63f4379c73efec0f3f8))

## [4.9.0](https://github.com/sanity-io/sanity/compare/v4.8.1...v4.9.0) (2025-09-16)

### Features

* add "copy to clipboard" button to schema errors ([#10575](https://github.com/sanity-io/sanity/issues/10575)) ([635547b](https://github.com/sanity-io/sanity/commit/635547bad3252978f4a391a4902ec6ee8dd76ab6))
* adding in support for empty state releases when there are scheduled drafts ([#10625](https://github.com/sanity-io/sanity/issues/10625)) ([3d1c2dd](https://github.com/sanity-io/sanity/commit/3d1c2dd76464757019e0bdb8ed60fd683d0a4285))
* can only create a single concurrent scheduled draft per document ([#10624](https://github.com/sanity-io/sanity/issues/10624)) ([7ca2749](https://github.com/sanity-io/sanity/commit/7ca2749b7ceadb92da865f290fd5cfd668c61d9e))
* **cli:** Add delta flags to functions test command ([#10607](https://github.com/sanity-io/sanity/issues/10607)) ([166f7af](https://github.com/sanity-io/sanity/commit/166f7afc022c20a0e773256f238ab26d9e85d050))
* **core:** sapp 3054 scheduled draft doc actions ([#10622](https://github.com/sanity-io/sanity/issues/10622)) ([879a92e](https://github.com/sanity-io/sanity/commit/879a92eca99a0b71aa97383fe63f3a26b4fa871c))
* document perspective context ([#10578](https://github.com/sanity-io/sanity/issues/10578)) ([dce13e3](https://github.com/sanity-io/sanity/commit/dce13e3b58fc6c83c921869708349099601bc0c3))
* **init:** update next.js init template to next-sanity v11 ([#10610](https://github.com/sanity-io/sanity/issues/10610)) ([bd3d363](https://github.com/sanity-io/sanity/commit/bd3d3638612c4c605173390df495036a2a01fab6))
* schedule draft actions and releases tool ([#10534](https://github.com/sanity-io/sanity/issues/10534)) ([f8ec27a](https://github.com/sanity-io/sanity/commit/f8ec27adcd2f758ff55fac2c7b99855b69d671c7))
* specific banner for archived (or published) scheduled drafts ([#10630](https://github.com/sanity-io/sanity/issues/10630)) ([f581e9b](https://github.com/sanity-io/sanity/commit/f581e9b5c8537b031a94e413e66fe3835031d598))
* when scheduled drafts is enabled, showing banner in scheduled pub plugin ([#10642](https://github.com/sanity-io/sanity/issues/10642)) ([0014883](https://github.com/sanity-io/sanity/commit/0014883238de3d427e4691ae4a3c72c9c4aca57d))

### Bug Fixes

* **core:** make auto updating version check use appId ([#10637](https://github.com/sanity-io/sanity/issues/10637)) ([aab3811](https://github.com/sanity-io/sanity/commit/aab38114f34d6676df97f058a6e30b89f0959b76))
* **deps:** update dependency @portabletext/block-tools to ^3.5.5 ([#10614](https://github.com/sanity-io/sanity/issues/10614)) ([7a64fdf](https://github.com/sanity-io/sanity/commit/7a64fdf0a1b61fbdba0ab2642278d2fdceb06b35))
* **deps:** update dependency @portabletext/editor to ^2.8.4 ([#10615](https://github.com/sanity-io/sanity/issues/10615)) ([9c51cc5](https://github.com/sanity-io/sanity/commit/9c51cc588261b5c89f8f1575cab59e4c287de6be))
* **deps:** update dependency @portabletext/editor to ^2.9.0 ([#10621](https://github.com/sanity-io/sanity/issues/10621)) ([63d13b8](https://github.com/sanity-io/sanity/commit/63d13b8187027de1dbfc26a31228f65d5874d49c))
* **deps:** update dependency @portabletext/editor to ^2.9.1 ([#10626](https://github.com/sanity-io/sanity/issues/10626)) ([c62a30a](https://github.com/sanity-io/sanity/commit/c62a30a6aa95227f4ca1906541d230cd87299bf5))
* **deps:** update dependency @portabletext/editor to ^2.9.2 ([#10641](https://github.com/sanity-io/sanity/issues/10641)) ([38d7116](https://github.com/sanity-io/sanity/commit/38d7116afb1e9d34160007427cb4ea6f203aaa73))
* **deps:** update dependency @sanity/ui to ^3.1.0 ([#10627](https://github.com/sanity-io/sanity/issues/10627)) ([1a708b5](https://github.com/sanity-io/sanity/commit/1a708b5f58107ab9dc4dbcda67755e90e3b16596))
* **deps:** update React Compiler dependencies 🤖 ✨ ([#10639](https://github.com/sanity-io/sanity/issues/10639)) ([7ef8e25](https://github.com/sanity-io/sanity/commit/7ef8e2545d4093890a953dba74635f2c431cf1d3))
* **deps:** upgrade "@sanity/ui" to "^3.1.0" ([#10628](https://github.com/sanity-io/sanity/issues/10628)) ([acd73f4](https://github.com/sanity-io/sanity/commit/acd73f447ba8188f09d0106d5f726aa863852c97))
* issue where escaping form link popover over in fullscreen would escape the fullscreen first ([#10606](https://github.com/sanity-io/sanity/issues/10606)) ([ff66b1e](https://github.com/sanity-io/sanity/commit/ff66b1e8f04bb09b72e63cacbcf9743eadfbe20f))
* make links to manage staging aware ([#10638](https://github.com/sanity-io/sanity/issues/10638)) ([74a4895](https://github.com/sanity-io/sanity/commit/74a48956eac5c0b0b7738e042707a421d1bd8df1))
* popover issue when clicking different panes / references  ([#10618](https://github.com/sanity-io/sanity/issues/10618)) ([c41a2b1](https://github.com/sanity-io/sanity/commit/c41a2b172ca2f275985f8f6b2cfd4648f13b0ebc))

## [4.8.1](https://github.com/sanity-io/sanity/compare/v4.8.0...v4.8.1) (2025-09-10)

### Bug Fixes

* revert fix: popover issue when closing and clicking different panes ([#10608](https://github.com/sanity-io/sanity/issues/10608)) ([d0dba63](https://github.com/sanity-io/sanity/commit/d0dba63e7b254457ea8ff6992acff66f571603ab))

## [4.8.0](https://github.com/sanity-io/sanity/compare/v4.7.0...v4.8.0) (2025-09-10)

### Features

* **sanity:** compute node diffs lazily ([#10600](https://github.com/sanity-io/sanity/issues/10600)) ([6e048f2](https://github.com/sanity-io/sanity/commit/6e048f2ac007090dc2be688f7d84c09b3a5833a6))

### Bug Fixes

* **cli:** fix build error when using auto-updates with sdk apps ([#10581](https://github.com/sanity-io/sanity/issues/10581)) ([49bff69](https://github.com/sanity-io/sanity/commit/49bff6900df55b3e5925b741e94f303828769f0b))
* **deps:** Update babel monorepo to ^7.28.4 ([#10601](https://github.com/sanity-io/sanity/issues/10601)) ([cd6611a](https://github.com/sanity-io/sanity/commit/cd6611a87fc6f003434bb72629effd31f21a0ab2))
* **deps:** update dependency @portabletext/editor to ^2.8.3 ([#10570](https://github.com/sanity-io/sanity/issues/10570)) ([63acb06](https://github.com/sanity-io/sanity/commit/63acb0664682d92432a5b4a4336a82a290f064a0))
* **deps:** update dependency @sanity/client to ^7.11.1 ([#10593](https://github.com/sanity-io/sanity/issues/10593)) ([96d3546](https://github.com/sanity-io/sanity/commit/96d35461db9de547e7ddd3d8987501ae41f9423d))
* **deps:** update dependency @sanity/preview-url-secret to ^2.1.15 ([#10588](https://github.com/sanity-io/sanity/issues/10588)) ([8269e81](https://github.com/sanity-io/sanity/commit/8269e81683afcf18eb68fc0446417288387a2276))
* handle uploading assets already existing in the ML ([#10495](https://github.com/sanity-io/sanity/issues/10495)) ([e4d8e43](https://github.com/sanity-io/sanity/commit/e4d8e4342510882c401682387148365c4be6e6f1))

## [4.7.0](https://github.com/sanity-io/sanity/compare/v4.6.1...v4.7.0) (2025-09-09)

### Features

* add validation per release on the release overview + add caching ([#10496](https://github.com/sanity-io/sanity/issues/10496)) ([7e8da03](https://github.com/sanity-io/sanity/commit/7e8da0308a067d0b5dfa12a68342903845da4903))
* **cli:** Add & update docstrings to AppConfig type ([#10514](https://github.com/sanity-io/sanity/issues/10514)) ([5be6ca4](https://github.com/sanity-io/sanity/commit/5be6ca438fccdd1ac2a57444bcde7b3ff937afb8))
* **cli:** Improve undeploy output for apps ([#10516](https://github.com/sanity-io/sanity/issues/10516)) ([f6809b4](https://github.com/sanity-io/sanity/commit/f6809b4b33566656972ac998d2fad5142921fd03))
* **cli:** Prevent GlobalErrorHandler from growing beyond viewport height ([#10510](https://github.com/sanity-io/sanity/issues/10510)) ([172d9a9](https://github.com/sanity-io/sanity/commit/172d9a9501d3df936d2ffeab290076cf98a8c4fb))
* **core:** custom release actions ([#10286](https://github.com/sanity-io/sanity/issues/10286)) ([28a774b](https://github.com/sanity-io/sanity/commit/28a774b271558ae288b7d7d3a00c9ec8659bd68a))
* **core:** sapp 2967 schedule publish drafts ([#10392](https://github.com/sanity-io/sanity/issues/10392)) ([e438808](https://github.com/sanity-io/sanity/commit/e438808cb0812c85ec06d284c40a222327d686a6))
* **descriptors:** handle validations ([#10457](https://github.com/sanity-io/sanity/issues/10457)) ([bb7e750](https://github.com/sanity-io/sanity/commit/bb7e750f3600592e8e8b7928a5b64efef0dd32d0))
* **descriptors:** serialize i18n properties ([#10540](https://github.com/sanity-io/sanity/issues/10540)) ([d71f9d3](https://github.com/sanity-io/sanity/commit/d71f9d349f0ab42d61aee1a2a82a99dfe75ed1fe))
* **descriptors:** serialize orderings properties ([#10550](https://github.com/sanity-io/sanity/issues/10550)) ([e6442a9](https://github.com/sanity-io/sanity/commit/e6442a96f06d3c156c314d81639d7192bc0c4c65))
* **limits:** Document Limits Upsell ([#10428](https://github.com/sanity-io/sanity/issues/10428)) ([4ff929d](https://github.com/sanity-io/sanity/commit/4ff929d9aa8b1d1ffee40f82f5465a2e053a86a1))
* **sanity:** add `StringInputPortableText` with inline diff support ([c8b4569](https://github.com/sanity-io/sanity/commit/c8b4569ed8c6d555340a1e75785e638d42f65f46))
* **sanity:** add diff props to input props ([e8733fb](https://github.com/sanity-io/sanity/commit/e8733fb7cbe6faf94566804de2a8f112d1102f6b))
* **sanity:** export `focusRingBorderStyle` ([f499eee](https://github.com/sanity-io/sanity/commit/f499eee7f89cf86fce3d7ec52381779a61d1e236))
* **sanity:** export `UpdateReadOnlyPlugin` ([fb5d670](https://github.com/sanity-io/sanity/commit/fb5d670ed43eecf228ac20ffa3fdc07e7ba9d872))
* **sanity:** graduate `SelectedPerspective` to public type `TargetPerspective` ([#10300](https://github.com/sanity-io/sanity/issues/10300)) ([d13666c](https://github.com/sanity-io/sanity/commit/d13666ce9e997f31e19edfceb9244729850ca026))
* **test-studio:** switch on advanced version control ([80cddca](https://github.com/sanity-io/sanity/commit/80cddca36b46700c2f836483d89e3a78a5c54cf3))

### Bug Fixes

* add caching to the useHistory in the releases + fix lastEditedByIssue ([#10564](https://github.com/sanity-io/sanity/issues/10564)) ([0e49e4c](https://github.com/sanity-io/sanity/commit/0e49e4c834a99ab3bee64ac6b4ed5ad7aaaef36f))
* **cli:** warn if engine requirements not met ([#10461](https://github.com/sanity-io/sanity/issues/10461)) ([739e913](https://github.com/sanity-io/sanity/commit/739e9135ded8b6f9b0be4e5d1bf36a531944a249))
* **core:** make sure empty strings aren't passed to the upload API ([#10558](https://github.com/sanity-io/sanity/issues/10558)) ([31fc081](https://github.com/sanity-io/sanity/commit/31fc081c5fe08eba2ca1719286c870bb499c9981))
* **core:** preserve local document state during intermittent disconnects ([#10528](https://github.com/sanity-io/sanity/issues/10528)) ([89954ae](https://github.com/sanity-io/sanity/commit/89954ae04d42236ef8855c43fc35d0cc2d1f4521))
* dedupe listener events ([#10529](https://github.com/sanity-io/sanity/issues/10529)) ([b552234](https://github.com/sanity-io/sanity/commit/b55223456cef737358d278cadff357982dd9ac53))
* **deps:** Update CodeMirror ([#10543](https://github.com/sanity-io/sanity/issues/10543)) ([47a88bc](https://github.com/sanity-io/sanity/commit/47a88bcca4a12aadfe370562dd832cd27fbd96f6))
* **deps:** update dependency @portabletext/block-tools to ^3.5.2 ([#10505](https://github.com/sanity-io/sanity/issues/10505)) ([b20a49e](https://github.com/sanity-io/sanity/commit/b20a49ef0614b566d3e2f6166c0805823e0bcfe5))
* **deps:** update dependency @portabletext/block-tools to ^3.5.3 ([#10535](https://github.com/sanity-io/sanity/issues/10535)) ([a52feb1](https://github.com/sanity-io/sanity/commit/a52feb11d59e082615dd6d2e3c3b3eba12dda89c))
* **deps:** update dependency @portabletext/block-tools to ^3.5.4 ([#10569](https://github.com/sanity-io/sanity/issues/10569)) ([f80859b](https://github.com/sanity-io/sanity/commit/f80859bc1760c67774e130dce58e0e90f70693a2))
* **deps:** update dependency @portabletext/editor to ^2.7.2 ([#10506](https://github.com/sanity-io/sanity/issues/10506)) ([7c4a145](https://github.com/sanity-io/sanity/commit/7c4a1451cdc943853c4015ffad3fbd2922a1cfb4))
* **deps:** update dependency @portabletext/editor to ^2.8.0 ([#10536](https://github.com/sanity-io/sanity/issues/10536)) ([e08eee0](https://github.com/sanity-io/sanity/commit/e08eee00e2de0e5c742d7689c0f9735829ff4b1a))
* **deps:** update dependency @portabletext/editor to ^2.8.1 ([#10555](https://github.com/sanity-io/sanity/issues/10555)) ([3c9eb4a](https://github.com/sanity-io/sanity/commit/3c9eb4aa4b59304fd88bd92e8298197131c63849))
* **deps:** update dependency @portabletext/editor to ^2.8.2 ([#10563](https://github.com/sanity-io/sanity/issues/10563)) ([d7be4ac](https://github.com/sanity-io/sanity/commit/d7be4ac250e7f8cb939e8d702db4b509c12d99c1))
* **deps:** update dependency @sanity/client to ^7.11.0 ([#10518](https://github.com/sanity-io/sanity/issues/10518)) ([5cfeba6](https://github.com/sanity-io/sanity/commit/5cfeba6b5d7f03c566740298ca4661c1066cc6aa))
* **deps:** update dependency @sanity/insert-menu to v2.0.2 ([#10554](https://github.com/sanity-io/sanity/issues/10554)) ([3fd0a59](https://github.com/sanity-io/sanity/commit/3fd0a59fb25fc9b6453b00bb9386446701fc49db))
* **deps:** update dependency @sanity/mutate to ^0.13.0 ([#10468](https://github.com/sanity-io/sanity/issues/10468)) ([0efa5b4](https://github.com/sanity-io/sanity/commit/0efa5b4a41fbbe56a4fac5b5596d80debfb4e0be))
* **deps:** update dependency @sanity/presentation-comlink to ^1.0.29 ([#10556](https://github.com/sanity-io/sanity/issues/10556)) ([fd5105c](https://github.com/sanity-io/sanity/commit/fd5105c448bf2ae96fa750ba7da855ca04942fc4))
* **deps:** update dependency @sanity/ui to ^3.0.11 ([#10538](https://github.com/sanity-io/sanity/issues/10538)) ([aa025d4](https://github.com/sanity-io/sanity/commit/aa025d4d98aa4c5c732196fdb36fa99e0c0e4694))
* **deps:** update dependency @sanity/ui to ^3.0.14 ([#10557](https://github.com/sanity-io/sanity/issues/10557)) ([8a1f41f](https://github.com/sanity-io/sanity/commit/8a1f41fad56b6c655d34701c955eda04567a4763))
* **deps:** update dependency groq-js to ^1.18.0 ([#10576](https://github.com/sanity-io/sanity/issues/10576)) ([176527f](https://github.com/sanity-io/sanity/commit/176527ff1aa281cb7a890e9abe00185a60263f2a))
* **deps:** Update dev-non-major ([#10544](https://github.com/sanity-io/sanity/issues/10544)) ([1855306](https://github.com/sanity-io/sanity/commit/185530655c2948d2b5223939608413e89eec7dc0))
* **deps:** update React Compiler dependencies 🤖 ✨ ([#10574](https://github.com/sanity-io/sanity/issues/10574)) ([edac169](https://github.com/sanity-io/sanity/commit/edac169f532be521759035b803ec12842fabeb4b))
* **diff:** exclude undefined entries when wrapping object for diff ([36fb066](https://github.com/sanity-io/sanity/commit/36fb0661a4507e362f666bfc39f2b4343ed2e7c5))
* improve PortalProvider and PopoverContainer perf ([#10549](https://github.com/sanity-io/sanity/issues/10549)) ([04b209b](https://github.com/sanity-io/sanity/commit/04b209bbbf123d117e2035909b84774ff97b1e35))
* issue where an unpublished documentwas howing up as undefined in the document list in a release detail ([#10568](https://github.com/sanity-io/sanity/issues/10568)) ([f58b8bb](https://github.com/sanity-io/sanity/commit/f58b8bbe4a16c581aa6f1f51650af32e6110cc09))
* issue where trying to revert revision would open two dialogs  ([#10559](https://github.com/sanity-io/sanity/issues/10559)) ([efc6b14](https://github.com/sanity-io/sanity/commit/efc6b14692f204c5945be02a9f356966879d66cd))
* log the correct error name ([#10532](https://github.com/sanity-io/sanity/issues/10532)) ([d22f8b3](https://github.com/sanity-io/sanity/commit/d22f8b30169e584deb92daf9d6f4636d56fc8d03))
* pass `react-hooks/purity` checks ([#10517](https://github.com/sanity-io/sanity/issues/10517)) ([9a53dd0](https://github.com/sanity-io/sanity/commit/9a53dd0677f7a910551b5371464578ac5cc2d3a6))
* popover issue when closing and clicking different panes ([#10577](https://github.com/sanity-io/sanity/issues/10577)) ([b30dbb1](https://github.com/sanity-io/sanity/commit/b30dbb17c0b2e41afb868759a62301eebad14a90))
* resolves revert change popover sometimes closing without bubbling click events ([#10486](https://github.com/sanity-io/sanity/issues/10486)) ([d3c3a94](https://github.com/sanity-io/sanity/commit/d3c3a941ab411b1faa4b03a7d7984f65a2708946))
* **sanity:** ETL errors caused by inferring union types from constant arrays ([#10509](https://github.com/sanity-io/sanity/issues/10509)) ([2d499ca](https://github.com/sanity-io/sanity/commit/2d499ca86688b9a0eee01ec6c458ff481a1ce186))
* **sanity:** use custom domain for video player ([#10541](https://github.com/sanity-io/sanity/issues/10541)) ([f404e21](https://github.com/sanity-io/sanity/commit/f404e2192bd98c3e9a01545ab70a1d0df594f692))
* **sanity:** use project host when fetching video playback info ([#10560](https://github.com/sanity-io/sanity/issues/10560)) ([9c12c97](https://github.com/sanity-io/sanity/commit/9c12c971328935eecdb442ca5ae6d77d6ed36a12))
* **structure:** always render history restore action if seeing revision ([#10562](https://github.com/sanity-io/sanity/issues/10562)) ([525e198](https://github.com/sanity-io/sanity/commit/525e198b39b47a07fd85c4d2d8cb3fdf53e3f44b))
* version document restore revision and revert changes actions ([#10537](https://github.com/sanity-io/sanity/issues/10537)) ([80a14f6](https://github.com/sanity-io/sanity/commit/80a14f60e463b304f019b550bb56d27959ef2aae))

## [4.6.1](https://github.com/sanity-io/sanity/compare/v4.6.0...v4.6.1) (2025-09-02)

### Features

* add auto-retry workflow for failed jobs ([#10466](https://github.com/sanity-io/sanity/issues/10466)) ([498d403](https://github.com/sanity-io/sanity/commit/498d40376f4e53f274849b989c07bf2fd39cb241))

### Bug Fixes

* **core:** preserve desync deadline when new mutation events arrive ([#10491](https://github.com/sanity-io/sanity/issues/10491)) ([41c9bac](https://github.com/sanity-io/sanity/commit/41c9baca3dfd5f3460dac24868466a17a1b4dd01))
* **core:** resolve uploader should work even if direct uploads is not allowed ([#10407](https://github.com/sanity-io/sanity/issues/10407)) ([1f5791f](https://github.com/sanity-io/sanity/commit/1f5791f4bb50fb940efb5dc98108a291007745c0))
* corrects tense in auto-generated comment ([#10409](https://github.com/sanity-io/sanity/issues/10409)) ([2ec1d82](https://github.com/sanity-io/sanity/commit/2ec1d8212a4a24f6e6da74313e186fdac1eaf9ae))
* **deps:** update dependency @portabletext/block-tools to ^3.5.1 ([#10460](https://github.com/sanity-io/sanity/issues/10460)) ([af3737d](https://github.com/sanity-io/sanity/commit/af3737dc503d3fc84c04cdf73735ab2358fc5062))
* **deps:** update dependency @portabletext/editor to ^2.6.4 ([#10459](https://github.com/sanity-io/sanity/issues/10459)) ([706124e](https://github.com/sanity-io/sanity/commit/706124e85210e62784341171d07b3f007276a70b))
* **deps:** update dependency @portabletext/editor to ^2.6.5 ([#10474](https://github.com/sanity-io/sanity/issues/10474)) ([39a9b88](https://github.com/sanity-io/sanity/commit/39a9b8832158d2540efd2a4f987126fabbcc0110))
* **deps:** update dependency @portabletext/editor to ^2.6.7 ([#10479](https://github.com/sanity-io/sanity/issues/10479)) ([7ee3be7](https://github.com/sanity-io/sanity/commit/7ee3be77757c0c56c15f9652d51018b513ed5912))
* **deps:** update dependency @portabletext/editor to ^2.6.9 ([#10490](https://github.com/sanity-io/sanity/issues/10490)) ([f7ac7e5](https://github.com/sanity-io/sanity/commit/f7ac7e591b0f1f1ad0d1198a67c6221e11ceaf05))
* **deps:** update dependency @portabletext/editor to ^2.7.0 ([#10503](https://github.com/sanity-io/sanity/issues/10503)) ([cc00d31](https://github.com/sanity-io/sanity/commit/cc00d316fd5a5549ef8a9ac5dc6e9b6884c0093f))
* **deps:** update dependency @portabletext/editor to ^2.7.1 ([#10504](https://github.com/sanity-io/sanity/issues/10504)) ([5a35aaf](https://github.com/sanity-io/sanity/commit/5a35aafc841deb3f5e235b2d59b36230963fe9e8))
* **deps:** update dependency @sanity/client to ^7.10.0 ([#10465](https://github.com/sanity-io/sanity/issues/10465)) ([62103ca](https://github.com/sanity-io/sanity/commit/62103ca0e384f49317a8c25cdb578ca5895fbb1a))
* **deps:** update dependency @sanity/mutate to ^0.12.5 ([#10433](https://github.com/sanity-io/sanity/issues/10433)) ([d916a84](https://github.com/sanity-io/sanity/commit/d916a843c9e75fe5819f77a87a8c936dbc531223))
* **deps:** update dependency @sanity/ui to ^3.0.8 ([#10472](https://github.com/sanity-io/sanity/issues/10472)) ([62e01d1](https://github.com/sanity-io/sanity/commit/62e01d10e2cb496ce93e0d0a374ca1352c1f168c))
* **deps:** update dependency react-rx to ^4.1.32 ([#10493](https://github.com/sanity-io/sanity/issues/10493)) ([af9eadd](https://github.com/sanity-io/sanity/commit/af9eadd87341df6338ce05059aa0aa11a45b76a1))
* **deps:** update dependency xstate to ^5.21.0 ([#10502](https://github.com/sanity-io/sanity/issues/10502)) ([da87107](https://github.com/sanity-io/sanity/commit/da87107b8ebc449365029644c37ee11157c841fb))
* **deps:** update React Compiler dependencies 🤖 ✨ ([#10492](https://github.com/sanity-io/sanity/issues/10492)) ([dd22e7d](https://github.com/sanity-io/sanity/commit/dd22e7dbc96dda4c6a954910730f6043bb29c4a4))
* issue where the discard dialog preview was chosing a broken preview ([#10475](https://github.com/sanity-io/sanity/issues/10475)) ([26db2f5](https://github.com/sanity-io/sanity/commit/26db2f506ef2516002f781f5860616d063fb2cb0))
* **presentation:** always include origin in document resolver context ([#10477](https://github.com/sanity-io/sanity/issues/10477)) ([0b0710d](https://github.com/sanity-io/sanity/commit/0b0710d370c3066a83caafd35d9518326fac3f24))
* removing the document unpublish action from pseudo drafts ([#10427](https://github.com/sanity-io/sanity/issues/10427)) ([c1811ad](https://github.com/sanity-io/sanity/commit/c1811adb9fde690e2e15d5daf93a7ea8ce7af85a))
* revert "fix(deps): update dependency @sanity/mutate to ^0.12.5" ([#10467](https://github.com/sanity-io/sanity/issues/10467)) ([3f67302](https://github.com/sanity-io/sanity/commit/3f67302dfe3a807c3b907722cf94cc8861d8d74c))
* **sanity:** clear 'publishing' state when published revision change ([#10484](https://github.com/sanity-io/sanity/issues/10484)) ([3721812](https://github.com/sanity-io/sanity/commit/3721812de69030d9eed755207b83f7582a28c7ab))
* **sanity:** mark document as consistent when refetching from server ([#10485](https://github.com/sanity-io/sanity/issues/10485)) ([6a79916](https://github.com/sanity-io/sanity/commit/6a799165c8b4fcc6f21e70df0a259fa6bcd74e52))
* **telemetry:** include react version ([#10480](https://github.com/sanity-io/sanity/issues/10480)) ([a80689b](https://github.com/sanity-io/sanity/commit/a80689b2dd096c4be27ae72fe85f9f1e26f50fa4))

## [4.6.0](https://github.com/sanity-io/sanity/compare/v4.5.0...v4.6.0) (2025-08-26)

### Features

* add 'format code' function recipe ([#10417](https://github.com/sanity-io/sanity/issues/10417)) ([bc95db9](https://github.com/sanity-io/sanity/commit/bc95db955cecd06290efa6876eb0c395369bdb6f))
* Add Last Used Provider Badge ([#10238](https://github.com/sanity-io/sanity/issues/10238)) ([f2db433](https://github.com/sanity-io/sanity/commit/f2db433617fd2ba82f38ef9a421d2efa1ca73c6e))
* support new Function document change events (`create`, `delete`, `update`) and filters (`includeDrafts` and `includeAllVersions`) ([#10413](https://github.com/sanity-io/sanity/issues/10413)) ([1835683](https://github.com/sanity-io/sanity/commit/1835683189abcfa49ffb06a4144ee59cf3ea16a1))

### Bug Fixes

* add env var for setting modules host ([#10423](https://github.com/sanity-io/sanity/issues/10423)) ([14eeabb](https://github.com/sanity-io/sanity/commit/14eeabb9da07bb5d5c6e5c14d13a1199f6e6b55a))
* **deps:** update dependency @portabletext/block-tools to ^3.3.0 ([#10405](https://github.com/sanity-io/sanity/issues/10405)) ([0b9a8ce](https://github.com/sanity-io/sanity/commit/0b9a8cedf450d1fc6373ba8575ee5e02c898549a))
* **deps:** update dependency @portabletext/block-tools to ^3.3.1 ([#10410](https://github.com/sanity-io/sanity/issues/10410)) ([f7affe2](https://github.com/sanity-io/sanity/commit/f7affe2a11d01febc48304b865adf5690b1760e6))
* **deps:** update dependency @portabletext/block-tools to ^3.3.2 ([#10419](https://github.com/sanity-io/sanity/issues/10419)) ([0df3a57](https://github.com/sanity-io/sanity/commit/0df3a575b47824c354dd34d736361f24e12c963a))
* **deps:** update dependency @portabletext/block-tools to ^3.3.3 ([#10421](https://github.com/sanity-io/sanity/issues/10421)) ([f49cf61](https://github.com/sanity-io/sanity/commit/f49cf61e71b732596960ea1f36db0b681947f69c))
* **deps:** update dependency @portabletext/editor to ^2.4.0 ([#10406](https://github.com/sanity-io/sanity/issues/10406)) ([294a907](https://github.com/sanity-io/sanity/commit/294a907efc2ceccf95534542f905c10da132b0c4))
* **deps:** update dependency @portabletext/editor to ^2.4.3 ([#10411](https://github.com/sanity-io/sanity/issues/10411)) ([a739244](https://github.com/sanity-io/sanity/commit/a739244e2b7d31f187ec8f8e98299ac052c93954))
* **deps:** update dependency @portabletext/editor to ^2.6.3 ([#10418](https://github.com/sanity-io/sanity/issues/10418)) ([2f2f2ee](https://github.com/sanity-io/sanity/commit/2f2f2eed8ea4fc493b8c88268d6e2e5c60cc60cd))
* **deps:** update dependency @sanity/client to ^7.9.0 ([#10412](https://github.com/sanity-io/sanity/issues/10412)) ([392f5dc](https://github.com/sanity-io/sanity/commit/392f5dc710fd1184709b268a4cc40b6af2e37162))
* fix scrolling issue inside of popover modals in PTE ([#10401](https://github.com/sanity-io/sanity/issues/10401)) ([c5a7d02](https://github.com/sanity-io/sanity/commit/c5a7d02ffc525417b049e12b78ea591d133b0974))
* move 'create new' studio host option to the end ([#10403](https://github.com/sanity-io/sanity/issues/10403)) ([851e7db](https://github.com/sanity-io/sanity/commit/851e7db866c04279fbc8fbf22f24e0c831eda29b))
* **sanity:** support new appid module url in version check ([#10432](https://github.com/sanity-io/sanity/issues/10432)) ([8e83fa1](https://github.com/sanity-io/sanity/commit/8e83fa18981df91fb59495552696d290e8672411))
* stop throwing error when removing array item when validation pane is open ([#10420](https://github.com/sanity-io/sanity/issues/10420)) ([9cc4337](https://github.com/sanity-io/sanity/commit/9cc433791506602c82e8a8beebad47ff94c7be89))
* **types:** remove `'strike'`/`'strike-through'` decorator confusion ([#10416](https://github.com/sanity-io/sanity/issues/10416)) ([f5340c8](https://github.com/sanity-io/sanity/commit/f5340c84db2d557ad54bcfdda74e00df12d7b1bb))

## [4.5.0](https://github.com/sanity-io/sanity/compare/v4.4.1...v4.5.0) (2025-08-19)

### Features

* add schedule publish and unpublish noop actions for draft documents ([#10287](https://github.com/sanity-io/sanity/issues/10287)) ([c1220b3](https://github.com/sanity-io/sanity/commit/c1220b3f2ff5cf3a3f1741943c8ca322395081b0))
* draft perspective chip copies from published when  no draft exists ([#10305](https://github.com/sanity-io/sanity/issues/10305)) ([2d9c836](https://github.com/sanity-io/sanity/commit/2d9c8365cae543492ffbe93167fdcafc2e552e2d))
* **sanity:** add `advancedVersionControl.enabled` configuration option ([#10277](https://github.com/sanity-io/sanity/issues/10277)) ([81bc5b1](https://github.com/sanity-io/sanity/commit/81bc5b1e735571647dd2a553b256a8b32783e79e))

### Bug Fixes

* **ci:** add concurrency for release-next job ([#10373](https://github.com/sanity-io/sanity/issues/10373)) ([87ef760](https://github.com/sanity-io/sanity/commit/87ef7603dbb4563efa779631393d918e995544b8))
* **codegen:** import json5 via default to match ESM entry ([#10388](https://github.com/sanity-io/sanity/issues/10388)) ([35861c6](https://github.com/sanity-io/sanity/commit/35861c68d7eeb7bbb2719cda6828576423796255))
* **core:** use intent link for comments notification url ([#10299](https://github.com/sanity-io/sanity/issues/10299)) ([4866d59](https://github.com/sanity-io/sanity/commit/4866d59fd537c5d1edfc7a9186340da9a6d005fd))
* **deps:** Update babel monorepo to ^7.28.3 ([#10301](https://github.com/sanity-io/sanity/issues/10301)) ([cb6718b](https://github.com/sanity-io/sanity/commit/cb6718b8ef05a003336aa0ac7bf42d092d8205ae))
* **deps:** update dependency @portabletext/block-tools to ^3.2.0 ([#10297](https://github.com/sanity-io/sanity/issues/10297)) ([b50678b](https://github.com/sanity-io/sanity/commit/b50678bd519d80a083b9f01efd8ac846a5502b4a))
* **deps:** update dependency @portabletext/block-tools to ^3.2.1 ([#10384](https://github.com/sanity-io/sanity/issues/10384)) ([6a1f726](https://github.com/sanity-io/sanity/commit/6a1f72614fb2cbb6851fd5951a7ea57c0177a32f))
* **deps:** update dependency @portabletext/editor to ^2.3.7 ([#10284](https://github.com/sanity-io/sanity/issues/10284)) ([213dc36](https://github.com/sanity-io/sanity/commit/213dc369b728db58327fa3c1f9c5792e5dcbe1d3))
* **deps:** update dependency @portabletext/editor to ^2.3.8 ([#10389](https://github.com/sanity-io/sanity/issues/10389)) ([60e179c](https://github.com/sanity-io/sanity/commit/60e179c22b152059bab11bd006d58af1b2e6ef1f))
* **deps:** Update dev-non-major ([#10302](https://github.com/sanity-io/sanity/issues/10302)) ([3f1c7d1](https://github.com/sanity-io/sanity/commit/3f1c7d147e691083eec47e108591b93619ac19c6))
* **deps:** Update linters ([#10395](https://github.com/sanity-io/sanity/issues/10395)) ([763a98d](https://github.com/sanity-io/sanity/commit/763a98d8e703436760f166566b9e5f8510b1ded4))
* release chips don't need to handle scheduled case ([#10374](https://github.com/sanity-io/sanity/issues/10374)) ([eaf6359](https://github.com/sanity-io/sanity/commit/eaf6359e708d1f936a22fc26a9531bf999a6dce5))
* remove unused initialValue parameter from createVersion method ([#10391](https://github.com/sanity-io/sanity/issues/10391)) ([4278419](https://github.com/sanity-io/sanity/commit/427841940267b4450f3064b4c77c2c2bbd6114e8))
* **schema:** mark image data as required, for typegen ([#10285](https://github.com/sanity-io/sanity/issues/10285)) ([af2ce7b](https://github.com/sanity-io/sanity/commit/af2ce7be07dd3d5795ca8a5c66422295b41c8712))

## [4.4.1](https://github.com/sanity-io/sanity/compare/v4.4.0...v4.4.1) (2025-08-14)

### Bug Fixes

* allow v20 in node engines ([#10290](https://github.com/sanity-io/sanity/issues/10290)) ([73150e9](https://github.com/sanity-io/sanity/commit/73150e9befde5cb531279c9b206a08682df3ff38))
* **deps:** update dependency @sanity/export to ^4.0.1 ([#10291](https://github.com/sanity-io/sanity/issues/10291)) ([6827c96](https://github.com/sanity-io/sanity/commit/6827c96dab297cf35ca0130427be226906e64519))
* **deps:** update dependency @sanity/export to v4 ([#10264](https://github.com/sanity-io/sanity/issues/10264)) ([335b8e5](https://github.com/sanity-io/sanity/commit/335b8e54283221dfe21400f7639ab7ca6a5d209b))
* **deps:** update dependency @sanity/ui to ^3.0.7 ([#10293](https://github.com/sanity-io/sanity/issues/10293)) ([e671ffc](https://github.com/sanity-io/sanity/commit/e671ffc1bef570811838235630d2717590f65d15))
* long release titles in open release to edit banner correctly flexed ([#10283](https://github.com/sanity-io/sanity/issues/10283)) ([3ba5079](https://github.com/sanity-io/sanity/commit/3ba50796a92a853c945e88106107199a7185e908))

## [4.4.0](https://github.com/sanity-io/sanity/compare/v4.3.0...v4.4.0) (2025-08-13)

### Features

* adding chips to release summary to show count of release actions ([#10237](https://github.com/sanity-io/sanity/issues/10237)) ([62af6fc](https://github.com/sanity-io/sanity/commit/62af6fc731b5a1b0c59466b104c5a110f2379826))
* **cli:** choses a new port if dev server is conflicted for apps ([#10212](https://github.com/sanity-io/sanity/issues/10212)) ([00369ec](https://github.com/sanity-io/sanity/commit/00369ec4dbd9662eae6e719821e310273c06c8eb))
* **util:** add support for localized moment tokens ([#10240](https://github.com/sanity-io/sanity/issues/10240)) ([caf47b6](https://github.com/sanity-io/sanity/commit/caf47b656f7ea94c0c871dcac62f3aae1d6ef6f6))
* virtualising release documents table ([#10203](https://github.com/sanity-io/sanity/issues/10203)) ([1ff9a38](https://github.com/sanity-io/sanity/commit/1ff9a386962035f7b2fef8f4a7567352339f0e4c))

### Bug Fixes

* **bundle-manager:** always keep highest version outside ttl ([#10197](https://github.com/sanity-io/sanity/issues/10197)) ([160a3ee](https://github.com/sanity-io/sanity/commit/160a3ee2725f276cf56b4b0482c1dd92fdce6346))
* **cli:** don't coerce sanity version during build/dev ([#10190](https://github.com/sanity-io/sanity/issues/10190)) ([7330842](https://github.com/sanity-io/sanity/commit/7330842c38ca99af9129f4bf80d0d830c77fd22c))
* **cli:** env vars not loading in sanity.cli when using vite callback ([#10186](https://github.com/sanity-io/sanity/issues/10186)) ([42122dc](https://github.com/sanity-io/sanity/commit/42122dc31534e8057a42cfc3c16cea46752346ac))
* **cli:** gracefully handle version check errors in sanity dev ([#10279](https://github.com/sanity-io/sanity/issues/10279)) ([d223320](https://github.com/sanity-io/sanity/commit/d2233208e3c32d18e58e1053ea1caa4ea24376ed))
* **cli:** updates dev action to trigger async work while showing spinner ([#10268](https://github.com/sanity-io/sanity/issues/10268)) ([3b29438](https://github.com/sanity-io/sanity/commit/3b2943838ac473a0832b62cd79b777c52e1cc268))
* **core:** allow losing focus inside popover modals, fix scroll in popover issue ([#10213](https://github.com/sanity-io/sanity/issues/10213)) ([d49b527](https://github.com/sanity-io/sanity/commit/d49b5274d5bcc378233837eab79152e2651e6c6c))
* **core:** issue with releases default values ([#10251](https://github.com/sanity-io/sanity/issues/10251)) ([7b8fa2f](https://github.com/sanity-io/sanity/commit/7b8fa2fed0d8219ff79507e022088caeec3d8b63))
* **deps:** update dependency @date-fns/tz to ^1.4.1 ([#10253](https://github.com/sanity-io/sanity/issues/10253)) ([dcacb4b](https://github.com/sanity-io/sanity/commit/dcacb4b3a3667b1dd86071a4f89fbf60c0b3d362))
* **deps:** update dependency @portabletext/block-tools to ^2.0.8 ([#10200](https://github.com/sanity-io/sanity/issues/10200)) ([498a56d](https://github.com/sanity-io/sanity/commit/498a56ddda6297fa00a1b3faa0571cea353bab63))
* **deps:** update dependency @portabletext/block-tools to v3 ([#10256](https://github.com/sanity-io/sanity/issues/10256)) ([4672c48](https://github.com/sanity-io/sanity/commit/4672c48f1360b590844c659e29aba53abd025d15))
* **deps:** update dependency @portabletext/editor to ^2.1.11 ([#10204](https://github.com/sanity-io/sanity/issues/10204)) ([30a9a70](https://github.com/sanity-io/sanity/commit/30a9a705bdffe9c3152588f98e597f04f9d1f4c5))
* **deps:** update dependency @portabletext/editor to ^2.1.9 ([#10202](https://github.com/sanity-io/sanity/issues/10202)) ([4aabd89](https://github.com/sanity-io/sanity/commit/4aabd89a0f4df5f95829e9e955a1ce6bd68107f4))
* **deps:** update dependency @portabletext/editor to ^2.3.0 ([#10226](https://github.com/sanity-io/sanity/issues/10226)) ([4681b77](https://github.com/sanity-io/sanity/commit/4681b77dd05d9bd60ac2890824953c0f1259f049))
* **deps:** update dependency @portabletext/editor to ^2.3.3 ([#10242](https://github.com/sanity-io/sanity/issues/10242)) ([322ab52](https://github.com/sanity-io/sanity/commit/322ab524baf85e1a73a6827444ba01c58c6ae479))
* **deps:** update dependency @sanity/export to ^3.45.3 ([#10244](https://github.com/sanity-io/sanity/issues/10244)) ([084a599](https://github.com/sanity-io/sanity/commit/084a599763fd240ee601a6d02cb668fbbfdc1b5d))
* **deps:** update dependency @sanity/presentation-comlink to ^1.0.28 ([#10188](https://github.com/sanity-io/sanity/issues/10188)) ([ec0c5bf](https://github.com/sanity-io/sanity/commit/ec0c5bff5bc4c5bf4571e0918c472df1e550b837))
* **deps:** update dependency @sanity/ui to ^3.0.6 ([#10245](https://github.com/sanity-io/sanity/issues/10245)) ([5a9f4cf](https://github.com/sanity-io/sanity/commit/5a9f4cf59ad64ab5e5afb2659e2b7b7e84e5fa8f))
* **deps:** update dependency xstate to ^5.20.2 ([#10222](https://github.com/sanity-io/sanity/issues/10222)) ([b82b0a6](https://github.com/sanity-io/sanity/commit/b82b0a6ad1df77e64d7062524c2ae038cf863123))
* **deps:** Update dev-non-major ([#10192](https://github.com/sanity-io/sanity/issues/10192)) ([6ba5be6](https://github.com/sanity-io/sanity/commit/6ba5be68a262fba63410658b59c7725b86c494fa))
* **presentation:** send presentation/refresh events for version documents changes ([#10255](https://github.com/sanity-io/sanity/issues/10255)) ([0e0b8de](https://github.com/sanity-io/sanity/commit/0e0b8deda3b6907d6a70b8ebcb2ecce0ec453b10))
* **sanity:** add missing v-prefix in link to release tag ([#10241](https://github.com/sanity-io/sanity/issues/10241)) ([f5e4de7](https://github.com/sanity-io/sanity/commit/f5e4de78e4b6e34a0ad840b40f2f33663eb2512a))
* **sanity:** explicitly unset legacy inspect parameter ([#10208](https://github.com/sanity-io/sanity/issues/10208)) ([6f636d0](https://github.com/sanity-io/sanity/commit/6f636d0bce0b8c0340cbb9e4d3cb80eb21fcd3ed))
* **sanity:** presentation navigation issues and initial value handling ([#10207](https://github.com/sanity-io/sanity/issues/10207)) ([34fba7d](https://github.com/sanity-io/sanity/commit/34fba7d6c4d821e31acc4f898c0b6b282311783c))
* **sanity:** unexpected type narrowing when array passed to `defineConfig` ([#10275](https://github.com/sanity-io/sanity/issues/10275)) ([93fed00](https://github.com/sanity-io/sanity/commit/93fed00da027cf73412eacfc9e09fc7633a999d0))
* **structure:** render actions menu if sideMenuItems has actions ([#10196](https://github.com/sanity-io/sanity/issues/10196)) ([62272a8](https://github.com/sanity-io/sanity/commit/62272a81a6d06d3e960699719621a15b6078292f))
* update engines to require node >=22.12.0 ([#10227](https://github.com/sanity-io/sanity/issues/10227)) ([c1b9fe2](https://github.com/sanity-io/sanity/commit/c1b9fe2b70ccbb9ff4bce0845dfaad25cafcd35a))

## [4.3.0](https://github.com/sanity-io/sanity/compare/v4.2.0...v4.3.0) (2025-08-05)

### Features

* **core:** allow all fields group customizations ([#10094](https://github.com/sanity-io/sanity/issues/10094)) ([f3237e1](https://github.com/sanity-io/sanity/commit/f3237e1203bdab30b3ee86c8ce2ea29f216100de))
* **core:** media library full app dialog and selection validation ([#10153](https://github.com/sanity-io/sanity/issues/10153)) ([57b7db1](https://github.com/sanity-io/sanity/commit/57b7db14bfab0813089f5415fb82e2b3b26f4876))

### Bug Fixes

* **app server:** stop spinner before printing url ([#10114](https://github.com/sanity-io/sanity/issues/10114)) ([84e7eb6](https://github.com/sanity-io/sanity/commit/84e7eb6ad07868cbbd20089add8c1e51fe3b7404))
* **ci:** add workflow to tag as latest ([#10110](https://github.com/sanity-io/sanity/issues/10110)) ([10db838](https://github.com/sanity-io/sanity/commit/10db838c7cb64284c501cf1d3a47121a4b91a018))
* **ci:** enable tag latest workflow for production ([#10112](https://github.com/sanity-io/sanity/issues/10112)) ([8268d23](https://github.com/sanity-io/sanity/commit/8268d23a11c4717287f60d3c6376399191dd24c0))
* **ci:** rewrite tagged version for all packages ([#10120](https://github.com/sanity-io/sanity/issues/10120)) ([31cddbb](https://github.com/sanity-io/sanity/commit/31cddbb0646be027d21b15cb8ebc55b8f331f749))
* **ci:** set correct version for next packages and publish all packages in concert ([#10108](https://github.com/sanity-io/sanity/issues/10108)) ([92b13c9](https://github.com/sanity-io/sanity/commit/92b13c9683ea553bb24f6aa9ed8abf6ef3c20529))
* **ci:** set SANITY_INTERNAL_ENV=staging when building esm bundles for staging ([#10118](https://github.com/sanity-io/sanity/issues/10118)) ([b757108](https://github.com/sanity-io/sanity/commit/b75710805b8e9bc7b377ae4e181fd33a92e4e7c5))
* **ci:** tag latest in production manifest ([#10122](https://github.com/sanity-io/sanity/issues/10122)) ([9e7d17c](https://github.com/sanity-io/sanity/commit/9e7d17ca6aa17f3dc7feb680b841efb2268e5696))
* **cli:** Add missing flag to blueprints add example ([#10089](https://github.com/sanity-io/sanity/issues/10089)) ([10c001a](https://github.com/sanity-io/sanity/commit/10c001aa5e394ddd17d7e7914760978594058e66))
* **cli:** mark @sanity/ui@3 as supported ([#10154](https://github.com/sanity-io/sanity/issues/10154)) ([6030a93](https://github.com/sanity-io/sanity/commit/6030a93928bdf625746c8670fae25778bbb62f82))
* **cli:** remove workspace version specifier ([#10109](https://github.com/sanity-io/sanity/issues/10109)) ([6a84ff7](https://github.com/sanity-io/sanity/commit/6a84ff7593f5b03b466770efb8fa1869adb112e5))
* **deps:** Update CodeMirror ([#10130](https://github.com/sanity-io/sanity/issues/10130)) ([97da856](https://github.com/sanity-io/sanity/commit/97da8568dfa14bca492098a1294eadb66e6ca6f9))
* **deps:** update dependency @portabletext/block-tools to ^2.0.2 ([#10167](https://github.com/sanity-io/sanity/issues/10167)) ([c75c002](https://github.com/sanity-io/sanity/commit/c75c002b594276c4e8fff070a2e7274f2dc0a576))
* **deps:** update dependency @portabletext/block-tools to ^2.0.5 ([#10172](https://github.com/sanity-io/sanity/issues/10172)) ([7ca6103](https://github.com/sanity-io/sanity/commit/7ca610389464bf1d94e0285c92d3b27c7090e7f3))
* **deps:** update dependency @portabletext/editor to ^2.1.2 ([#10168](https://github.com/sanity-io/sanity/issues/10168)) ([ced80f4](https://github.com/sanity-io/sanity/commit/ced80f4177b10b0c0a45885e7ddcda79d69612d7))
* **deps:** update dependency @portabletext/editor to ^2.1.4 ([#10173](https://github.com/sanity-io/sanity/issues/10173)) ([bdff34c](https://github.com/sanity-io/sanity/commit/bdff34c72de8cd60e7dc946cfd606bd37fce8eed))
* **deps:** update dependency @portabletext/editor to ^2.1.7 ([#10177](https://github.com/sanity-io/sanity/issues/10177)) ([d30c781](https://github.com/sanity-io/sanity/commit/d30c78120e10957fb5c8224c0e86f409b761af41))
* **deps:** update dependency @sanity/client to ^7.8.1 ([#10102](https://github.com/sanity-io/sanity/issues/10102)) ([8951cd2](https://github.com/sanity-io/sanity/commit/8951cd285914c1c073ba7de5a848933b81ace964))
* **deps:** update dependency @sanity/client to ^7.8.2 ([#10181](https://github.com/sanity-io/sanity/issues/10181)) ([f63be89](https://github.com/sanity-io/sanity/commit/f63be89404282e45a64b18acc2dee7585bd3dcf1))
* **deps:** update dependency @sanity/comlink to ^3.0.9 ([#10187](https://github.com/sanity-io/sanity/issues/10187)) ([3ab6222](https://github.com/sanity-io/sanity/commit/3ab62221fe8c65ba7c53b1e46b8463851c00559c))
* **deps:** update dependency @sanity/insert-menu to v2.0.1 ([#10160](https://github.com/sanity-io/sanity/issues/10160)) ([42c43e3](https://github.com/sanity-io/sanity/commit/42c43e31c75ec91e13892111c822e2547c087503))
* **deps:** update dependency @sanity/presentation-comlink to ^1.0.27 ([#10162](https://github.com/sanity-io/sanity/issues/10162)) ([842bd90](https://github.com/sanity-io/sanity/commit/842bd9066eece2696cbc1c2371da62962a0e2bcb))
* **deps:** update dependency @sanity/ui to ^3.0.3 ([#10098](https://github.com/sanity-io/sanity/issues/10098)) ([05cd42c](https://github.com/sanity-io/sanity/commit/05cd42ccc965d41bd67c188860802f118e23f349))
* **deps:** update dependency @sanity/ui to ^3.0.5 ([#10115](https://github.com/sanity-io/sanity/issues/10115)) ([82703e1](https://github.com/sanity-io/sanity/commit/82703e1f60df532cf8c8af37eb70ddabd303dd82))
* **deps:** update dependency framer-motion to ^12.23.12 ([#10131](https://github.com/sanity-io/sanity/issues/10131)) ([256e334](https://github.com/sanity-io/sanity/commit/256e33493ce3f4518b7a55a65d9af56423d74309))
* **deps:** Update dev-non-major ([#10185](https://github.com/sanity-io/sanity/issues/10185)) ([7a5255e](https://github.com/sanity-io/sanity/commit/7a5255e203c7c58329e0ced7e1d6724a300f3427))
* issue where a slimple slug in an array was auto closing when focusing on it ([#10175](https://github.com/sanity-io/sanity/issues/10175)) ([dfb704d](https://github.com/sanity-io/sanity/commit/dfb704dd17e233a7155e5d9d464b0d0c8d384524))
* **sanity:** ensure `useDocumentForm` uses provided release id ([1abac9f](https://github.com/sanity-io/sanity/commit/1abac9f684a7158e1e3aa3c815d9772b8bb97653))
* **sanity:** hide new version if up to date ([#10165](https://github.com/sanity-io/sanity/issues/10165)) ([acc988f](https://github.com/sanity-io/sanity/commit/acc988f7e3a7fe64ed56a8399932f874c2380a11))
* **sanity:** remove own presence avatar from list of users ([#10179](https://github.com/sanity-io/sanity/issues/10179)) ([0657751](https://github.com/sanity-io/sanity/commit/06577511228e5d1d1dabf4ee4707bfd2e2f379f5))
* unpin rollup ([#10113](https://github.com/sanity-io/sanity/issues/10113)) ([48400c4](https://github.com/sanity-io/sanity/commit/48400c4433b6efbe468baa0b9ee3e2f8623a9847))
* upgrade react-is to 19 ([#10141](https://github.com/sanity-io/sanity/issues/10141)) ([d7acd6c](https://github.com/sanity-io/sanity/commit/d7acd6cf5476a08b32d0350acff6f832dabca7af))
* workaround rollup@4.46.0 regression ([#10103](https://github.com/sanity-io/sanity/issues/10103)) ([a3c44ce](https://github.com/sanity-io/sanity/commit/a3c44cea205d28ba431c7e58628cb208e414e693))

## [4.2.0](https://github.com/sanity-io/sanity/compare/v4.1.1...v4.2.0) (2025-07-29)

### Features

* add default headers for studio client requests ([#9473](https://github.com/sanity-io/sanity/issues/9473)) ([ee1e2f4](https://github.com/sanity-io/sanity/commit/ee1e2f41981f94d2af73256267d18ddced400ca9))
* **cli:** add openapi command group with list and get subcommands ([#9924](https://github.com/sanity-io/sanity/issues/9924)) ([9fa20e9](https://github.com/sanity-io/sanity/commit/9fa20e91afb911b5d913af08677fa87f86e6b143))
* **core:** add media library field groq filters ([#9900](https://github.com/sanity-io/sanity/issues/9900)) ([fd837ab](https://github.com/sanity-io/sanity/commit/fd837aba647ccd7757a159c000833c90001f350c))

### Bug Fixes

* **ci:** build with a valid semver for pkg.pr.new releases ([#10083](https://github.com/sanity-io/sanity/issues/10083)) ([b8dcc3d](https://github.com/sanity-io/sanity/commit/b8dcc3df31b776f585035fea1ff0d8dd8269ffbe))
* **core:** add perspectiveStack to tasks for preview title ([#10067](https://github.com/sanity-io/sanity/issues/10067)) ([d6892a7](https://github.com/sanity-io/sanity/commit/d6892a7bdfbb894cb5d8aaa9af5f7a9600da2ffe))
* **core:** upgrade refractor to 5.0.0 and react-refractor to 4.0.0 and @sanity/ui to 3.0.0 ([#10068](https://github.com/sanity-io/sanity/issues/10068)) ([cf42627](https://github.com/sanity-io/sanity/commit/cf42627649b0ebc968eb22c588ec3abe967cc388))
* **deps:** pin rollup to 4.45.3 ([#10099](https://github.com/sanity-io/sanity/issues/10099)) ([45dc487](https://github.com/sanity-io/sanity/commit/45dc487399534f3c575d65ae108d368330e2676c))
* **deps:** Update babel monorepo ([#10045](https://github.com/sanity-io/sanity/issues/10045)) ([a47ceea](https://github.com/sanity-io/sanity/commit/a47ceea64da2afd82133a16008cdfdb7890af782))
* **deps:** update dependency @sanity/client to ^7.8.1 ([#10066](https://github.com/sanity-io/sanity/issues/10066)) ([4e0d1c5](https://github.com/sanity-io/sanity/commit/4e0d1c53856b2e6bf6c61b3609fa8ba6fcd011dc))
* **deps:** update dependency @sanity/insert-menu to v2 ([#10087](https://github.com/sanity-io/sanity/issues/10087)) ([7f7b821](https://github.com/sanity-io/sanity/commit/7f7b82198257202362aab024652cd0594ccab35b))
* **deps:** update dependency @sanity/presentation-comlink to ^1.0.26 ([#10086](https://github.com/sanity-io/sanity/issues/10086)) ([ce1c301](https://github.com/sanity-io/sanity/commit/ce1c3016a12f8937c17f14e5b2870ac67e9eeb81))
* **deps:** update dependency @sanity/ui to ^3.0.1 ([#10079](https://github.com/sanity-io/sanity/issues/10079)) ([63e81eb](https://github.com/sanity-io/sanity/commit/63e81eba52b9014c58745776ddecc973ae5530b2))
* **deps:** update dependency groq-js to ^1.17.3 ([#10069](https://github.com/sanity-io/sanity/issues/10069)) ([d74c4fb](https://github.com/sanity-io/sanity/commit/d74c4fb87eeae2bd18cd99a5df725c8469b8f8e7))
* **deps:** update dependency next-sanity to v10 ([#9998](https://github.com/sanity-io/sanity/issues/9998)) ([226ab14](https://github.com/sanity-io/sanity/commit/226ab1460f763c89507401a38f59f005d7fbcfde))
* **deps:** Update dev-non-major ([#10046](https://github.com/sanity-io/sanity/issues/10046)) ([cd7dc5c](https://github.com/sanity-io/sanity/commit/cd7dc5c04b2cf9f9dab1ebfb5e0066ca3c512fba))
* **functions:** update help docs ([#10070](https://github.com/sanity-io/sanity/issues/10070)) ([02e95dd](https://github.com/sanity-io/sanity/commit/02e95dd0061fadfa312ee840e1cc715dcdd49397))
* **schema:** preserve object for inline types ([#10030](https://github.com/sanity-io/sanity/issues/10030)) ([ba73ac0](https://github.com/sanity-io/sanity/commit/ba73ac09cbb203fd502e7ef779319978ac5a5af8))

## [4.1.1](https://github.com/sanity-io/sanity/compare/v4.1.0...v4.1.1) (2025-07-22)

### Bug Fixes

* **core:** typo in "asset not found" message ([#10039](https://github.com/sanity-io/sanity/issues/10039)) ([cc05b44](https://github.com/sanity-io/sanity/commit/cc05b4447bce08e702d6052848ff25613a62f23d))
* **deps:** update dependency @sanity/comlink to ^3.0.8 ([#10034](https://github.com/sanity-io/sanity/issues/10034)) ([f007778](https://github.com/sanity-io/sanity/commit/f0077783463ea71738c34444e843242d88acb8d0))
* **deps:** update dependency @sanity/insert-menu to v1.1.13 ([#10035](https://github.com/sanity-io/sanity/issues/10035)) ([320b6b0](https://github.com/sanity-io/sanity/commit/320b6b03b4b842511d8fa0acef3d25dda1326652))
* **deps:** update dependency @sanity/presentation-comlink to ^1.0.25 ([#10036](https://github.com/sanity-io/sanity/issues/10036)) ([7b1dd78](https://github.com/sanity-io/sanity/commit/7b1dd7831a61bae36270e2af011eefa730cb9b39))
* **deps:** update dependency @sanity/preview-url-secret to ^2.1.14 ([#10037](https://github.com/sanity-io/sanity/issues/10037)) ([6fdb75f](https://github.com/sanity-io/sanity/commit/6fdb75f447016f9bd2b021fb85bf4e73e1bfc11d))
* **sanity:** do not attempt to provision media library ([524a107](https://github.com/sanity-io/sanity/commit/524a10728aca0e3062b565fa19b6dd12b690a12a))

## [4.1.0](https://github.com/sanity-io/sanity/compare/v4.0.1...v4.1.0) (2025-07-21)

### Features

* **sanity:** adopt stable GROQ API for `groq2024` search strategy ([#9980](https://github.com/sanity-io/sanity/issues/9980)) ([d37e051](https://github.com/sanity-io/sanity/commit/d37e0519829113dde81040b4f8b5b022ab053522))
* **sanity:** allow `groq2024` search strategy to match on referenced `_id` ([#10001](https://github.com/sanity-io/sanity/issues/10001)) ([416d34a](https://github.com/sanity-io/sanity/commit/416d34a906b1fbdeb24b9913492678a11437db7b))
* swapping to use baseId for createVersion server actions ([#9977](https://github.com/sanity-io/sanity/issues/9977)) ([5dfee31](https://github.com/sanity-io/sanity/commit/5dfee317f1166dd9342dcf319f67ccc4fddede42))
* **typegen:** add support for vue ([#9979](https://github.com/sanity-io/sanity/issues/9979)) ([76a0022](https://github.com/sanity-io/sanity/commit/76a0022ff8447f8c254275a677880e9333a370ce))

### Bug Fixes

* **core:** handle tasks with undefined dates ([#10029](https://github.com/sanity-io/sanity/issues/10029)) ([7c39903](https://github.com/sanity-io/sanity/commit/7c399031b7e46711ebce7cf0e462bf507e4610e3))
* **deps:** update dependency @portabletext/block-tools to v2 ([#10002](https://github.com/sanity-io/sanity/issues/10002)) ([eb050e7](https://github.com/sanity-io/sanity/commit/eb050e7ed7cf3273c0431039fd386142f4066d25))
* **deps:** update dependency @portabletext/editor to v2 ([#10003](https://github.com/sanity-io/sanity/issues/10003)) ([5dda18f](https://github.com/sanity-io/sanity/commit/5dda18f1a082122b585eae95ac5ccd5a5e67025b))
* **deps:** update dependency @sanity/client to ^7.8.0 ([#9974](https://github.com/sanity-io/sanity/issues/9974)) ([abca37f](https://github.com/sanity-io/sanity/commit/abca37f07db11a1b97c53e6718f293542237a1ca))
* **deps:** update dependency @sanity/presentation-comlink to ^1.0.24 ([#10018](https://github.com/sanity-io/sanity/issues/10018)) ([7c6d157](https://github.com/sanity-io/sanity/commit/7c6d157b5aa04562de36c964d25ec31046b16f47))
* **deps:** update dependency @sanity/preview-url-secret to ^2.1.13 ([#10019](https://github.com/sanity-io/sanity/issues/10019)) ([eb04dcf](https://github.com/sanity-io/sanity/commit/eb04dcf7c771db99b0dac2eb440f947805e0995b))
* **deps:** update dependency framer-motion to ^12.23.6 ([#10004](https://github.com/sanity-io/sanity/issues/10004)) ([06868f2](https://github.com/sanity-io/sanity/commit/06868f218d6ba58ab73225621f02db667108942d))
* **deps:** update dependency groq-js to ^1.17.2 ([#10020](https://github.com/sanity-io/sanity/issues/10020)) ([1c2dcb0](https://github.com/sanity-io/sanity/commit/1c2dcb096a8874e72bbc35e4a9fb7e1de7526eb0))
* **deps:** update dependency react-rx to ^4.1.31 ([#10013](https://github.com/sanity-io/sanity/issues/10013)) ([c2754de](https://github.com/sanity-io/sanity/commit/c2754de648fedb9992898495764342c24bb5196c))
* **deps:** update dependency xstate to ^5.20.1 ([#10005](https://github.com/sanity-io/sanity/issues/10005)) ([509b554](https://github.com/sanity-io/sanity/commit/509b5543e88ee90ada059ca8086f3767e5883f11))
* **deps:** Update dev-non-major ([#9995](https://github.com/sanity-io/sanity/issues/9995)) ([4050e54](https://github.com/sanity-io/sanity/commit/4050e5476520085bd79318054933c01d714ee820))
* **sanity:** deduplicate global search results ([#10015](https://github.com/sanity-io/sanity/issues/10015)) ([2cb8671](https://github.com/sanity-io/sanity/commit/2cb86715bcfacc6778b4f77ec346e8737c13625e))
* **sanity:** prevent undefined weights occurring in groq2024 search query ([416e53d](https://github.com/sanity-io/sanity/commit/416e53d44515dba7feffec12b1e272135947f2b7))
* **structure:** show the values of the deleted documents in the document pane ([#9975](https://github.com/sanity-io/sanity/issues/9975)) ([ebde28e](https://github.com/sanity-io/sanity/commit/ebde28ec212c228377ac228c8f7065e3041a4c5f))

## [4.0.1](https://github.com/sanity-io/sanity/compare/v4.0.0...v4.0.1) (2025-07-16)

### Bug Fixes

* do not release next when releasing latest ([#9970](https://github.com/sanity-io/sanity/issues/9970)) ([ba5d287](https://github.com/sanity-io/sanity/commit/ba5d28736bb0789bd19f47c2953fb54d14b18f55))
* **sanity:** poll asset state after linking without failing cors ([#9965](https://github.com/sanity-io/sanity/issues/9965)) ([5bafb44](https://github.com/sanity-io/sanity/commit/5bafb44cf1702080ed5406ea1294142429f019c0))

## [4.0.0](https://github.com/sanity-io/sanity/compare/v3.99.0...v4.0.0) (2025-07-14)

### ⚠ BREAKING CHANGES

* remove node 18, make base 20 (#9804)

### Features

* **cli): feat(cli:** add docs search and read commands ([#9910](https://github.com/sanity-io/sanity/issues/9910)) ([d2742dd](https://github.com/sanity-io/sanity/commit/d2742dd38013c3f5516ba15886471f0b89d786b8))

### Bug Fixes

* **deps:** update dependency @portabletext/editor to ^1.58.0 ([#9954](https://github.com/sanity-io/sanity/issues/9954)) ([662eadf](https://github.com/sanity-io/sanity/commit/662eadf9f097f83ab7ef94b8b74dfed030a540ca))
* **deps:** update dependency @sanity/comlink to ^3.0.6 ([#9943](https://github.com/sanity-io/sanity/issues/9943)) ([4c64287](https://github.com/sanity-io/sanity/commit/4c642873525212bedbf6d0866f6de78086038b07))
* **deps:** update dependency @sanity/comlink to ^3.0.7 ([#9957](https://github.com/sanity-io/sanity/issues/9957)) ([31876da](https://github.com/sanity-io/sanity/commit/31876da2fb30fb82ac60c34cadc7362e7544287f))
* **deps:** update dependency @sanity/import to ^3.38.3 ([#9937](https://github.com/sanity-io/sanity/issues/9937)) ([ce13bc1](https://github.com/sanity-io/sanity/commit/ce13bc16a50c87b85b58b505c850afa66048523f))
* **deps:** update dependency @sanity/presentation-comlink to ^1.0.22 ([#9945](https://github.com/sanity-io/sanity/issues/9945)) ([19eaa1f](https://github.com/sanity-io/sanity/commit/19eaa1f0299a980b568804ec74f0c871fc765729))
* **deps:** update dependency @sanity/presentation-comlink to ^1.0.23 ([#9958](https://github.com/sanity-io/sanity/issues/9958)) ([f8ddff1](https://github.com/sanity-io/sanity/commit/f8ddff1239bf4cc9099ef3913545e7f7b65b48d8))
* **deps:** update dependency @sanity/preview-url-secret to ^2.1.12 ([#9946](https://github.com/sanity-io/sanity/issues/9946)) ([df90799](https://github.com/sanity-io/sanity/commit/df907993458f02fef88385b1a93b4c57c7571c35))
* **deps:** update dependency @sanity/ui to ^2.16.7 ([#9953](https://github.com/sanity-io/sanity/issues/9953)) ([57f922a](https://github.com/sanity-io/sanity/commit/57f922a1535ed2f9629486a9d985e79ea658a311))
* feedback on algolia example ([#9964](https://github.com/sanity-io/sanity/issues/9964)) ([0c63bd2](https://github.com/sanity-io/sanity/commit/0c63bd2e34c0761ef2961bce003e3e764d97e802))
* remove node 18, make base 20 ([#9804](https://github.com/sanity-io/sanity/issues/9804)) ([8fa2157](https://github.com/sanity-io/sanity/commit/8fa2157bf7d5f1390f0e1663cb32bb1ffd361188))
* **sanity:** ensure global document reference preview configuration is present for serialized `sanity.video` schema type ([b1cfbb6](https://github.com/sanity-io/sanity/commit/b1cfbb613dd5b527d826b46dccf3f1a66f2bab2e))

## [3.99.0](https://github.com/sanity-io/sanity/compare/v3.98.1...v3.99.0) (2025-07-11)

### Features

* **core:** keep values when clicking off create release modal ([#9871](https://github.com/sanity-io/sanity/issues/9871)) ([fe8330e](https://github.com/sanity-io/sanity/commit/fe8330eb8fe214b4ca575a7ac367171708278713))
* **examples:** Algolia-Sync to the function recipes  ([#9731](https://github.com/sanity-io/sanity/issues/9731)) ([fed1a8d](https://github.com/sanity-io/sanity/commit/fed1a8da2e1725f39cbfae3ada53936f3bf7da70))
* **examples:** generate a summary with ai-agents functions recipe ([#9758](https://github.com/sanity-io/sanity/issues/9758)) ([95d60fe](https://github.com/sanity-io/sanity/commit/95d60feb6d927dd57dd6a187d10fc90f5525b7b9))
* Media Library video integration ([#9909](https://github.com/sanity-io/sanity/issues/9909)) ([5342858](https://github.com/sanity-io/sanity/commit/534285836c3f1c7a5fe9772ed732731adc16992b))

### Bug Fixes

* **cli:** add document-id flag to functions test ([#9944](https://github.com/sanity-io/sanity/issues/9944)) ([b9e7fcd](https://github.com/sanity-io/sanity/commit/b9e7fcd9c017a2051b09e299e1d21ad1cb7eb37b))
* **deps:** update dependency @portabletext/block-tools to ^1.1.38 ([#9940](https://github.com/sanity-io/sanity/issues/9940)) ([3dd90d5](https://github.com/sanity-io/sanity/commit/3dd90d539e2287162f7d5cf98fde53b868f17285))
* **deps:** update dependency @portabletext/editor to ^1.57.5 ([#9941](https://github.com/sanity-io/sanity/issues/9941)) ([892da2b](https://github.com/sanity-io/sanity/commit/892da2b9304ac9bbfd3842fa199bccd5f6e78f35))
* **deps:** update dependency @sanity/ui to ^2.16.4 ([#9934](https://github.com/sanity-io/sanity/issues/9934)) ([3967361](https://github.com/sanity-io/sanity/commit/39673611a02253d2ea4c2a6cdc018431b9353130))
* pinning conventional-commits to v7 for CJS compatibility with lerna@8 ([#9951](https://github.com/sanity-io/sanity/issues/9951)) ([97c80b8](https://github.com/sanity-io/sanity/commit/97c80b8f4430e31cbfc0ed036238a422742ce80e))

## <small>3.98.1 (2025-07-09)</small>

* fix: add commit-message field to release PR workflow (#9922) ([23b4a3a](https://github.com/sanity-io/sanity/commit/23b4a3a)), closes [#9922](https://github.com/sanity-io/sanity/issues/9922)
* fix: correcting yaml syntax to git tag on publish (#9914) ([b9f0224](https://github.com/sanity-io/sanity/commit/b9f0224)), closes [#9914](https://github.com/sanity-io/sanity/issues/9914)
* fix: handling where no templates available and not showing create doc button (#9933) ([d2f9810](https://github.com/sanity-io/sanity/commit/d2f9810)), closes [#9933](https://github.com/sanity-io/sanity/issues/9933)
* fix(deps): update dependency @portabletext/block-tools to ^1.1.36 (#9918) ([46a7d9d](https://github.com/sanity-io/sanity/commit/46a7d9d)), closes [#9918](https://github.com/sanity-io/sanity/issues/9918)
* fix(deps): update dependency @portabletext/block-tools to ^1.1.37 (#9927) ([c545a1b](https://github.com/sanity-io/sanity/commit/c545a1b)), closes [#9927](https://github.com/sanity-io/sanity/issues/9927)
* fix(deps): update dependency @portabletext/editor to ^1.57.0 (#9913) ([e124c21](https://github.com/sanity-io/sanity/commit/e124c21)), closes [#9913](https://github.com/sanity-io/sanity/issues/9913)
* fix(deps): update dependency @portabletext/editor to ^1.57.1 (#9919) ([32ebd0c](https://github.com/sanity-io/sanity/commit/32ebd0c)), closes [#9919](https://github.com/sanity-io/sanity/issues/9919)
* fix(deps): update dependency @portabletext/editor to ^1.57.3 (#9928) ([ea2b66d](https://github.com/sanity-io/sanity/commit/ea2b66d)), closes [#9928](https://github.com/sanity-io/sanity/issues/9928)
* fix(deps): update dependency @sanity/ui to ^2.16.3 (#9931) ([d2b3cf5](https://github.com/sanity-io/sanity/commit/d2b3cf5)), closes [#9931](https://github.com/sanity-io/sanity/issues/9931)
* test: remove flag from cli token tests (#9925) ([6b4088a](https://github.com/sanity-io/sanity/commit/6b4088a)), closes [#9925](https://github.com/sanity-io/sanity/issues/9925)
* test(cli): update to use pnpm to install instead of npm  (#9929) ([ebba8b0](https://github.com/sanity-io/sanity/commit/ebba8b0)), closes [#9929](https://github.com/sanity-io/sanity/issues/9929)
* chore: fix vercel pnpm install issues with recast (#9930) ([c1041cd](https://github.com/sanity-io/sanity/commit/c1041cd)), closes [#9930](https://github.com/sanity-io/sanity/issues/9930)
* chore: using lerna full for creating release PR (#9917) ([82b3fbc](https://github.com/sanity-io/sanity/commit/82b3fbc)), closes [#9917](https://github.com/sanity-io/sanity/issues/9917)
* chore(deps): update dependency esbuild to v0.25.6 (#9908) ([90821b1](https://github.com/sanity-io/sanity/commit/90821b1)), closes [#9908](https://github.com/sanity-io/sanity/issues/9908)
* docs: Marketing/add function examples (#9760) ([ca1d50e](https://github.com/sanity-io/sanity/commit/ca1d50e)), closes [#9760](https://github.com/sanity-io/sanity/issues/9760)

## [3.98.0](https://github.com/sanity-io/sanity/compare/v3.97.1...v3.98.0) (2025-07-07)

### Features

* synchronize schema to the server ([#9622](https://github.com/sanity-io/sanity/issues/9622)) ([2d6d901](https://github.com/sanity-io/sanity/commit/2d6d9014029b30616fb82da9b992dbc6c7f87e65)) by Magnus Holm (judofyr@gmail.com)

### Bug Fixes

* **actions:** add write permissions to actions ([#9894](https://github.com/sanity-io/sanity/issues/9894)) ([8797698](https://github.com/sanity-io/sanity/commit/879769839acef9f31ff47ad672a229e8fe395d57)) by Pedro Bonamin (46196328+pedrobonamin@users.noreply.github.com)
* **core:** actions flickering- remove cleanup step for hook states on change ([#9885](https://github.com/sanity-io/sanity/issues/9885)) ([2ab9505](https://github.com/sanity-io/sanity/commit/2ab95059b09d4b4b922879f98297878d9eb5b631)) by Pedro Bonamin (46196328+pedrobonamin@users.noreply.github.com)
* **deps:** update dependency @portabletext/block-tools to ^1.1.35 ([#9897](https://github.com/sanity-io/sanity/issues/9897)) ([d21610b](https://github.com/sanity-io/sanity/commit/d21610bb51e925632ab3141811db0fd0bb7b3b39)) by renovate[bot] (29139614+renovate[bot]@users.noreply.github.com)
* **deps:** update dependency @portabletext/editor to ^1.56.0 ([#9889](https://github.com/sanity-io/sanity/issues/9889)) ([9cfd35d](https://github.com/sanity-io/sanity/commit/9cfd35dd5965c476ea6d91818cd3835444265e97)) by renovate[bot] (29139614+renovate[bot]@users.noreply.github.com)

## [3.97.1](https://github.com/sanity-io/sanity/compare/v3.97.0...v3.97.1) (2025-07-04)

**Note:** Version bump only for package sanity-root

## [3.97.0](https://github.com/sanity-io/sanity/compare/v3.96.0...v3.97.0) (2025-07-04)

### Features

* **cli:** add --project-id as alias of --project to init ([#9799](https://github.com/sanity-io/sanity/issues/9799)) ([af00ad2](https://github.com/sanity-io/sanity/commit/af00ad21343f9b93da1890c8d2be6c627726fd1f)) by Rune Botten (rbotten@gmail.com)
* **cli:** add `sanity projects create` command ([#9830](https://github.com/sanity-io/sanity/issues/9830)) ([af20bbf](https://github.com/sanity-io/sanity/commit/af20bbf4af983f60e1a57c1a8c01ba2a7a90b597)) by Rune Botten (rbotten@gmail.com)
* **cli:** add API tokens management commands ([#9821](https://github.com/sanity-io/sanity/issues/9821)) ([6494f59](https://github.com/sanity-io/sanity/commit/6494f59c505e9bafa69a01db09c1f0ebf4c93a62)) by Rune Botten (rbotten@gmail.com)

### Bug Fixes

* add with user token option to functions test command ([#9881](https://github.com/sanity-io/sanity/issues/9881)) ([fd2aa4c](https://github.com/sanity-io/sanity/commit/fd2aa4c9d25018ba66ada5b13d1e51b0d6f0a0dd)) by Simon MacDonald (simon.macdonald@gmail.com)
* **codegen:** fix tsTypeOperator declaration ([#9882](https://github.com/sanity-io/sanity/issues/9882)) ([37d298d](https://github.com/sanity-io/sanity/commit/37d298d90e7595649fb6deb544c7bb2d74473a02)) by Sindre Gulseth (sgulseth@gmail.com)
* **deps:** update dependency @portabletext/block-tools to ^1.1.34 ([#9874](https://github.com/sanity-io/sanity/issues/9874)) ([c7f16f0](https://github.com/sanity-io/sanity/commit/c7f16f0d645305e787561b589e11fa6156466f39)) by renovate[bot] (29139614+renovate[bot]@users.noreply.github.com)
* **deps:** update dependency @portabletext/editor to ^1.55.15 ([#9875](https://github.com/sanity-io/sanity/issues/9875)) ([41afd49](https://github.com/sanity-io/sanity/commit/41afd49906895a8b7cf4fc4468b13a6e2c5cf604)) by renovate[bot] (29139614+renovate[bot]@users.noreply.github.com)

## [3.96.0](https://github.com/sanity-io/sanity/compare/v3.95.0...v3.96.0) (2025-07-02)

### Features

* **sanity:** account for draft model being switched off in `isPerspectiveWriteable` ([3d68545](https://github.com/sanity-io/sanity/commit/3d68545b2d818f136155958c5289b0eaf464332c)) by Ash (ash@sanity.io)
* **sanity:** add `document.drafts.enabled` configuration option ([a06c4a5](https://github.com/sanity-io/sanity/commit/a06c4a5d088d46ca7799d065ac1b115a7cb6ff8c)) by Ash (ash@sanity.io)
* **sanity:** add draft model switched off message to `ChooseNewDocumentDestinationBanner` ([1337002](https://github.com/sanity-io/sanity/commit/1337002f8bca8cf78b04dbbeb2bb7bd840c78430)) by Ash (ash@sanity.io)
* **sanity:** add option to compare draft to `ObsoleteDraftBanner` ([0f6c350](https://github.com/sanity-io/sanity/commit/0f6c350d69abecf5c7d6bcd10e41344b6cb51ae5)) by Ash (ash@sanity.io)
* **sanity:** do not render draft status indicators if draft model is not switched on ([453e102](https://github.com/sanity-io/sanity/commit/453e102efd597e5ff9a12f5c8044efd8f5b4ed6d)) by Ash (ash@sanity.io)
* **sanity:** enable dynamic default perspective ([508c736](https://github.com/sanity-io/sanity/commit/508c73673cd26f0a6f1b3da3fa34de821dc58f23)) by Ash (ash@sanity.io)
* **sanity:** exclude drafts from perspective stack when draft model is not switched on ([242c878](https://github.com/sanity-io/sanity/commit/242c878cee9be6fac74462c938e414aa5b0c8be6)) by Ash (ash@sanity.io)
* **sanity:** make global perspective picker compatible with any default perspective ([45a6712](https://github.com/sanity-io/sanity/commit/45a67126328166e05fd60d16986d01b07dce8ef3)) by Ash (ash@sanity.io)
* **sanity:** prevent non-live-edit-document creation when the draft model is not switched on ([20c6a6f](https://github.com/sanity-io/sanity/commit/20c6a6f49aba9a0dd54d51be2b1f968d20ce7662)) by Ash (ash@sanity.io)
* **sanity:** refine obsolete draft copy ([af4c563](https://github.com/sanity-io/sanity/commit/af4c563f36c6b899eac2885041ffbeaf3f6ff837)) by Ash (ash@sanity.io)
* **sanity:** warn of obsolete drafts when draft model is switched off ([1fd984a](https://github.com/sanity-io/sanity/commit/1fd984afdffe2ba05968120e763e97f909138ebb)) by Ash (ash@sanity.io)
* **vision:** adds datasets config option for vision ([#9837](https://github.com/sanity-io/sanity/issues/9837)) ([e3a105e](https://github.com/sanity-io/sanity/commit/e3a105ed1eb2e8ae2ae27b5725be7454302da754)) by Pedro Bonamin (46196328+pedrobonamin@users.noreply.github.com)

### Bug Fixes

* add visual indicator when text is removed ([#9832](https://github.com/sanity-io/sanity/issues/9832)) ([ae8c0c1](https://github.com/sanity-io/sanity/commit/ae8c0c19bdb7953b6da1b8e39b7760db9784e181)) by RitaDias (rita@sanity.io)
* **cli:** fixes dev command message ([#9856](https://github.com/sanity-io/sanity/issues/9856)) ([27f0d0c](https://github.com/sanity-io/sanity/commit/27f0d0cc972c3cfe8ac0cbef6828e0cc4a11d373)) by Binoy Patel (me@binoy.io)
* **core:** add 10th text level in PTE ([#9783](https://github.com/sanity-io/sanity/issues/9783)) ([da4dc30](https://github.com/sanity-io/sanity/commit/da4dc305cc1397d3c0ebd046c41a0ae22d0872ee)) by Christian Grøngaard (christian.groengaard@sanity.io)
* **core:** PTE open referenced documents from annotation popup ([#9643](https://github.com/sanity-io/sanity/issues/9643)) ([d4af0c8](https://github.com/sanity-io/sanity/commit/d4af0c8c5a761661b789d34a71afc1b6ee6dc5fc)) by Pedro Bonamin (46196328+pedrobonamin@users.noreply.github.com)
* **core:** reverts dev engine requirement ([#9865](https://github.com/sanity-io/sanity/issues/9865)) ([f58ed8b](https://github.com/sanity-io/sanity/commit/f58ed8baae47e1a56b36569ee6e648de9b87337a)) by Pedro Bonamin (46196328+pedrobonamin@users.noreply.github.com)
* **core:** set `_updateAt` to the creation time in version documents ([#9861](https://github.com/sanity-io/sanity/issues/9861)) ([4d354aa](https://github.com/sanity-io/sanity/commit/4d354aaa63d1e2aaa1c1549593d317bfd00448a4)) by Pedro Bonamin (46196328+pedrobonamin@users.noreply.github.com)
* **core:** tasks active tool animation ([#9840](https://github.com/sanity-io/sanity/issues/9840)) ([27d3390](https://github.com/sanity-io/sanity/commit/27d33905a9da9b3131f57cb85dddcebf6c2201c8)) by Pedro Bonamin (46196328+pedrobonamin@users.noreply.github.com)
* **core:** use `data-list-index` on PTE blocks to improve list counts ([#9784](https://github.com/sanity-io/sanity/issues/9784)) ([de51f45](https://github.com/sanity-io/sanity/commit/de51f4535d9b3d059a359c90f101ca6884ca2764)) by Christian Grøngaard (christian.groengaard@sanity.io)
* **core:** version chip disables context menu when releases are disabled ([#9815](https://github.com/sanity-io/sanity/issues/9815)) ([2b39112](https://github.com/sanity-io/sanity/commit/2b39112d0c6ec9a0aff88f9d114b518a6665ab95)) by Jordan Lawrence (jordanl17@me.com)
* **deps:** update dependency @portabletext/block-tools to ^1.1.33 ([#9835](https://github.com/sanity-io/sanity/issues/9835)) ([2349c0d](https://github.com/sanity-io/sanity/commit/2349c0dca29dd6fec0565307fb0beaff62fdbbe0)) by renovate[bot] (29139614+renovate[bot]@users.noreply.github.com)
* **deps:** update dependency @portabletext/editor to ^1.55.10 ([#9852](https://github.com/sanity-io/sanity/issues/9852)) ([0b5b051](https://github.com/sanity-io/sanity/commit/0b5b051a625ef2520d28db6ba04a91eb1e3590eb)) by renovate[bot] (29139614+renovate[bot]@users.noreply.github.com)
* **deps:** update dependency @portabletext/editor to ^1.55.11 ([#9855](https://github.com/sanity-io/sanity/issues/9855)) ([f1056cb](https://github.com/sanity-io/sanity/commit/f1056cb6254266ca27b92d4cfbcd1a3c37884f71)) by renovate[bot] (29139614+renovate[bot]@users.noreply.github.com)
* **deps:** update dependency @portabletext/editor to ^1.55.6 ([#9823](https://github.com/sanity-io/sanity/issues/9823)) ([73df0cc](https://github.com/sanity-io/sanity/commit/73df0cce7ea850f93de43216571c104df6da3e4b)) by renovate[bot] (29139614+renovate[bot]@users.noreply.github.com)
* **deps:** update dependency @portabletext/editor to ^1.55.7 ([#9836](https://github.com/sanity-io/sanity/issues/9836)) ([1f575ec](https://github.com/sanity-io/sanity/commit/1f575ec2ca39cda578c65bafabed2e11d878aa31)) by renovate[bot] (29139614+renovate[bot]@users.noreply.github.com)
* **deps:** update dependency @portabletext/editor to ^1.55.8 ([#9845](https://github.com/sanity-io/sanity/issues/9845)) ([979723c](https://github.com/sanity-io/sanity/commit/979723c453547381cb8651d8ca7631a1dec940a6)) by renovate[bot] (29139614+renovate[bot]@users.noreply.github.com)
* **deps:** update dependency @portabletext/editor to ^1.55.9 ([#9848](https://github.com/sanity-io/sanity/issues/9848)) ([e64a97a](https://github.com/sanity-io/sanity/commit/e64a97a66c30a8180b68fe65856aa215682a959b)) by renovate[bot] (29139614+renovate[bot]@users.noreply.github.com)
* **deps:** update dependency @sanity/export to ^3.45.1 ([#9809](https://github.com/sanity-io/sanity/issues/9809)) ([c1d0a72](https://github.com/sanity-io/sanity/commit/c1d0a7253ca030e2dc6d6be2b61a59f38b34d2cd)) by renovate[bot] (29139614+renovate[bot]@users.noreply.github.com)
* **deps:** update dependency @sanity/export to ^3.45.2 ([#9831](https://github.com/sanity-io/sanity/issues/9831)) ([95e7cb5](https://github.com/sanity-io/sanity/commit/95e7cb561da08e144199d6e38ee2a8c861a29b95)) by renovate[bot] (29139614+renovate[bot]@users.noreply.github.com)
* **deps:** update dependency framer-motion to ^12.19.2 ([#9844](https://github.com/sanity-io/sanity/issues/9844)) ([f7775ed](https://github.com/sanity-io/sanity/commit/f7775ed97082192b9f84e17605bd3b3e734b1c74)) by renovate[bot] (29139614+renovate[bot]@users.noreply.github.com)
* **deps:** update dependency get-it to ^8.6.10 ([#9859](https://github.com/sanity-io/sanity/issues/9859)) ([3185e41](https://github.com/sanity-io/sanity/commit/3185e41f4a4044e3de78a6ffae81c20e008465a4)) by renovate[bot] (29139614+renovate[bot]@users.noreply.github.com)
* **deps:** update dependency scrollmirror to ^1.2.4 ([#9817](https://github.com/sanity-io/sanity/issues/9817)) ([d41f202](https://github.com/sanity-io/sanity/commit/d41f20209f2693eaacd999bc5966d998dedbcbc4)) by renovate[bot] (29139614+renovate[bot]@users.noreply.github.com)
* Update runtime-cli dependency ([#9857](https://github.com/sanity-io/sanity/issues/9857)) ([45cf8f0](https://github.com/sanity-io/sanity/commit/45cf8f05a7cd81b5be7a3fce6a23b04e4928cb2d)) by Simon MacDonald (simon.macdonald@gmail.com)

## [3.95.0](https://github.com/sanity-io/sanity/compare/v3.94.2...v3.95.0) (2025-06-25)

### Features

* **sanity:** activate the create document buttons for all perspectives ([c0b5a0c](https://github.com/sanity-io/sanity/commit/c0b5a0c3a27e346e5bb1cb0bf6c9046956e0e832)) by Ash (ash@sanity.io)
* **sanity:** add document panel banner for choosing new document destination ([95e7ad7](https://github.com/sanity-io/sanity/commit/95e7ad7c45c9abdede380fec131c838c18967720)) by Ash (ash@sanity.io)

### Bug Fixes

* **deps:** update dependency @portabletext/block-tools to ^1.1.32 ([#9805](https://github.com/sanity-io/sanity/issues/9805)) ([96c0193](https://github.com/sanity-io/sanity/commit/96c01937ad0c2abfa6c90128da03c8568aed7908)) by renovate[bot] (29139614+renovate[bot]@users.noreply.github.com)
* **deps:** update dependency @portabletext/editor to ^1.55.5 ([#9806](https://github.com/sanity-io/sanity/issues/9806)) ([275b7a1](https://github.com/sanity-io/sanity/commit/275b7a19e61287b6e28f7b88f7231e364348a6e4)) by renovate[bot] (29139614+renovate[bot]@users.noreply.github.com)
* **structure:** fix issue where the versions were being slowly loaded and so the last chip was the wrong one giving us the wrong element ([#9803](https://github.com/sanity-io/sanity/issues/9803)) ([5c48abb](https://github.com/sanity-io/sanity/commit/5c48abba7616ee205e6f60cce85f0081beca075a)) by RitaDias (rita@sanity.io)

## [3.94.2](https://github.com/sanity-io/sanity/compare/v3.94.1...v3.94.2) (2025-06-24)

**Note:** Version bump only for package sanity-root

## [3.94.1](https://github.com/sanity-io/sanity/compare/v3.94.0...v3.94.1) (2025-06-24)

### Bug Fixes

* **cli:** init unattended mode ([#9481](https://github.com/sanity-io/sanity/issues/9481)) ([feb8c15](https://github.com/sanity-io/sanity/commit/feb8c151ebdf4cae01e5f126936fe68238b02f41)) by Rune Botten (rbotten@gmail.com)

## [3.94.0](https://github.com/sanity-io/sanity/compare/v3.93.0...v3.94.0) (2025-06-24)

### Features

* add support for tagging auto update bundles ([#9654](https://github.com/sanity-io/sanity/issues/9654)) ([7cabaea](https://github.com/sanity-io/sanity/commit/7cabaeaf785d1d46d0a886d9c825137063616b87)) by Bjørge Næss (bjoerge@gmail.com)
* **core:** media validator ([#9648](https://github.com/sanity-io/sanity/issues/9648)) ([2e3d18b](https://github.com/sanity-io/sanity/commit/2e3d18b278d9127ff40fed6ce6d12a0098f9f4f1)) by Per-Kristian Nordnes (per.kristian.nordnes@gmail.com)
* **sanity:** add `isNewDocument` function ([1a05454](https://github.com/sanity-io/sanity/commit/1a054542db8a4a00b82b9a3ed773a43f74395e74)) by Ash (ash@sanity.io)
* **sanity:** add `isPerspectiveWriteable` function ([253c508](https://github.com/sanity-io/sanity/commit/253c5084e516c7118e200fe6e7bf91814753e666)) by Ash (ash@sanity.io)
* **sanity:** allow new, unpersisted, documents to move between perspectives seamlessly ([a71f330](https://github.com/sanity-io/sanity/commit/a71f3309f845329d88b6ceda79c841ed7657dc2b)) by Ash (ash@sanity.io)

### Bug Fixes

* **actions:** fix e2e UI test ([#9718](https://github.com/sanity-io/sanity/issues/9718)) ([3919f50](https://github.com/sanity-io/sanity/commit/3919f5097842e32fc60a66b15761e903a8f3eade)) by Pedro Bonamin (46196328+pedrobonamin@users.noreply.github.com)
* **build:** fixes bundle build script failing ([#9719](https://github.com/sanity-io/sanity/issues/9719)) ([7508e51](https://github.com/sanity-io/sanity/commit/7508e513d21ac661fe95e69513076ee27215f645)) by Binoy Patel (me@binoy.io)
* **ci:** upload modules after releasing next ([#9751](https://github.com/sanity-io/sanity/issues/9751)) ([a49ed83](https://github.com/sanity-io/sanity/commit/a49ed83721a9b3b3e440696477bf93295a6fec8e)) by Bjørge Næss (bjoerge@gmail.com)
* **core:** fix handle of change of dates ([#9732](https://github.com/sanity-io/sanity/issues/9732)) ([23b8016](https://github.com/sanity-io/sanity/commit/23b801691351642afd2e1649d6a6a7aff69b4b66)) by RitaDias (rita@sanity.io)
* **core:** fix issues with ML uploads ([#9745](https://github.com/sanity-io/sanity/issues/9745)) ([8bce663](https://github.com/sanity-io/sanity/commit/8bce663f64a848ebaa3363296e7638bf535060c5)) by Per-Kristian Nordnes (per.kristian.nordnes@gmail.com)
* **core:** update error tooltip for copypaste ([#9696](https://github.com/sanity-io/sanity/issues/9696)) ([7b16d65](https://github.com/sanity-io/sanity/commit/7b16d653b711629302eec8a6991ceb5b9069e167)) by RitaDias (rita@sanity.io)
* **deps:** bump `vitejs/plugin-react` to v4.6 ([#9779](https://github.com/sanity-io/sanity/issues/9779)) ([346d9fc](https://github.com/sanity-io/sanity/commit/346d9fcfe6af28fd8032819aa8dcf3f6a6909c60)) by Cody Olsen (81981+stipsan@users.noreply.github.com)
* **deps:** unpin `scrollmirror` now that it's MIT licensed ([#9786](https://github.com/sanity-io/sanity/issues/9786)) ([5dd3876](https://github.com/sanity-io/sanity/commit/5dd3876f4282574f7e71b0045a4dfad3353a3abc)) by Cody Olsen (81981+stipsan@users.noreply.github.com)
* **deps:** update dependency @portabletext/block-tools to ^1.1.31 ([#9728](https://github.com/sanity-io/sanity/issues/9728)) ([d37cf06](https://github.com/sanity-io/sanity/commit/d37cf06c179d7f0de70f90d420b30f33f29c4751)) by renovate[bot] (29139614+renovate[bot]@users.noreply.github.com)
* **deps:** update dependency @portabletext/editor to ^1.53.1 ([#9729](https://github.com/sanity-io/sanity/issues/9729)) ([cf0bf85](https://github.com/sanity-io/sanity/commit/cf0bf8550a1aab59257166dfb0a353ea9a7fab3f)) by renovate[bot] (29139614+renovate[bot]@users.noreply.github.com)
* **deps:** update dependency @portabletext/editor to ^1.54.2 ([#9736](https://github.com/sanity-io/sanity/issues/9736)) ([dfff499](https://github.com/sanity-io/sanity/commit/dfff499c50896a323ffc7ae208cffbbd71875b69)) by renovate[bot] (29139614+renovate[bot]@users.noreply.github.com)
* **deps:** update dependency @portabletext/editor to ^1.54.3 ([#9746](https://github.com/sanity-io/sanity/issues/9746)) ([af9f8fa](https://github.com/sanity-io/sanity/commit/af9f8fa054c33a6b1d4e8058f046269c29c543bc)) by renovate[bot] (29139614+renovate[bot]@users.noreply.github.com)
* **deps:** update dependency @portabletext/editor to ^1.54.4 ([#9762](https://github.com/sanity-io/sanity/issues/9762)) ([3b22192](https://github.com/sanity-io/sanity/commit/3b2219203186a748a460a8b1b9fe0f45560d121e)) by renovate[bot] (29139614+renovate[bot]@users.noreply.github.com)
* **deps:** update dependency @portabletext/editor to ^1.55.0 ([#9767](https://github.com/sanity-io/sanity/issues/9767)) ([87ebf9f](https://github.com/sanity-io/sanity/commit/87ebf9f00d144dd4e4cff7b4ce81a58f3f6e7440)) by renovate[bot] (29139614+renovate[bot]@users.noreply.github.com)
* **deps:** update dependency @portabletext/editor to ^1.55.2 ([#9781](https://github.com/sanity-io/sanity/issues/9781)) ([a8f4d4c](https://github.com/sanity-io/sanity/commit/a8f4d4c9feb10bda40dab9e55a22464933870157)) by renovate[bot] (29139614+renovate[bot]@users.noreply.github.com)
* **deps:** update dependency @portabletext/editor to ^1.55.3 ([#9790](https://github.com/sanity-io/sanity/issues/9790)) ([4776574](https://github.com/sanity-io/sanity/commit/4776574fb0510b91f175f0ba92b39a904b4e0618)) by renovate[bot] (29139614+renovate[bot]@users.noreply.github.com)
* **deps:** update dependency @sanity/export to ^3.45.0 ([#9717](https://github.com/sanity-io/sanity/issues/9717)) ([61f7421](https://github.com/sanity-io/sanity/commit/61f74216185cbe0673909c8506f47790dc569785)) by renovate[bot] (29139614+renovate[bot]@users.noreply.github.com)
* **deps:** update dependency @sanity/icons to ^3.7.3 ([#9737](https://github.com/sanity-io/sanity/issues/9737)) ([198ab74](https://github.com/sanity-io/sanity/commit/198ab74452aab8569bc1a1f7924471732347bd55)) by renovate[bot] (29139614+renovate[bot]@users.noreply.github.com)
* **deps:** update dependency @sanity/icons to ^3.7.4 ([#9756](https://github.com/sanity-io/sanity/issues/9756)) ([ac74b4d](https://github.com/sanity-io/sanity/commit/ac74b4dd0c776b84582f728126469dd4a679d3e5)) by renovate[bot] (29139614+renovate[bot]@users.noreply.github.com)
* **deps:** update dependency @sanity/ui to ^2.16.0 ([#9716](https://github.com/sanity-io/sanity/issues/9716)) ([2586169](https://github.com/sanity-io/sanity/commit/258616905c0a522cbc7990877c7b37cbc9417f61)) by renovate[bot] (29139614+renovate[bot]@users.noreply.github.com)
* **deps:** update dependency @sanity/ui to ^2.16.2 ([#9726](https://github.com/sanity-io/sanity/issues/9726)) ([74d5316](https://github.com/sanity-io/sanity/commit/74d5316fb474a8c94a4ecac54d21bfc58c4a6370)) by renovate[bot] (29139614+renovate[bot]@users.noreply.github.com)
* **deps:** update dependency @xstate/react to v6 ([#9743](https://github.com/sanity-io/sanity/issues/9743)) ([2c77e7d](https://github.com/sanity-io/sanity/commit/2c77e7d358e8a3eeb64957637f89936d9c76fe5d)) by renovate[bot] (29139614+renovate[bot]@users.noreply.github.com)
* **deps:** update dependency framer-motion to ^12.19.1 ([#9778](https://github.com/sanity-io/sanity/issues/9778)) ([40af063](https://github.com/sanity-io/sanity/commit/40af063ccee1fead375734c3278bde42cc75dc3c)) by renovate[bot] (29139614+renovate[bot]@users.noreply.github.com)
* **deps:** update dependency groq-js to ^1.17.1 ([#9766](https://github.com/sanity-io/sanity/issues/9766)) ([f915231](https://github.com/sanity-io/sanity/commit/f915231339443a233f4ff981dc7632dc8a0106aa)) by renovate[bot] (29139614+renovate[bot]@users.noreply.github.com)
* **deps:** update dependency xstate to ^5.20.0 ([#9742](https://github.com/sanity-io/sanity/issues/9742)) ([586a638](https://github.com/sanity-io/sanity/commit/586a638358b5bc73e68cfc16c8d0abaa6a14b966)) by renovate[bot] (29139614+renovate[bot]@users.noreply.github.com)
* **deps:** Update dev-non-major ([#9741](https://github.com/sanity-io/sanity/issues/9741)) ([d233393](https://github.com/sanity-io/sanity/commit/d23339374641a9a6b7a2a95e0e47773f7c30461a)) by renovate[bot] (29139614+renovate[bot]@users.noreply.github.com)
* **deps:** Update dev-non-major ([#9755](https://github.com/sanity-io/sanity/issues/9755)) ([17c8ae5](https://github.com/sanity-io/sanity/commit/17c8ae5b20173dad6e522832a55f1e8442456469)) by renovate[bot] (29139614+renovate[bot]@users.noreply.github.com)
* **examples:** auto tag config ([#9722](https://github.com/sanity-io/sanity/issues/9722)) ([afab857](https://github.com/sanity-io/sanity/commit/afab857d2d6d7599b37ced9a0d866042a02cd4cd)) by Knut Melvær (knut@sanity.io)
* manifest extract now correctly handles inline array.of item types that has a name conflicting with a global type ([#9664](https://github.com/sanity-io/sanity/issues/9664)) ([6c1896c](https://github.com/sanity-io/sanity/commit/6c1896c6dfcc2379cd2a5bf9040c8707d10ffc07)) by Snorre Eskeland Brekke (snorre.e.brekke@gmail.com)
* pin `scrollmirror` to MIT licensed version ([#9777](https://github.com/sanity-io/sanity/issues/9777)) ([6da4675](https://github.com/sanity-io/sanity/commit/6da467518820d53761f71914ada4fb80fdba6f08)) by Cody Olsen (81981+stipsan@users.noreply.github.com)
* print available workspaces for easier debugging ([#9377](https://github.com/sanity-io/sanity/issues/9377)) ([6377c06](https://github.com/sanity-io/sanity/commit/6377c06e671004c3857f9232a332949bd5f78e2e)) by Simeon Griggs (simeon@hey.com)
* **sanity:** be more resilient to process.env not being processed ([#9769](https://github.com/sanity-io/sanity/issues/9769)) ([91c1afb](https://github.com/sanity-io/sanity/commit/91c1afb84b2dd045b7c58ecffd8e873954ee842e)) by Magnus Holm (judofyr@gmail.com)
* stop publishing src folders to npm ([#9744](https://github.com/sanity-io/sanity/issues/9744)) ([e9296c1](https://github.com/sanity-io/sanity/commit/e9296c12d1c68ea912a309a6bfe6cb752172ba07)) by Cody Olsen (81981+stipsan@users.noreply.github.com)

## [3.93.0](https://github.com/sanity-io/sanity/compare/v3.92.0...v3.93.0) (2025-06-17)

### Features

* Add comprehensive examples directory structure ([#9651](https://github.com/sanity-io/sanity/issues/9651)) ([3548bd0](https://github.com/sanity-io/sanity/commit/3548bd0d6fd14e6d5c36ece8dcf880b1c5c0ae8d)) by Knut Melvær (knut@sanity.io)
* **ci:** optimize workflows to skip examples-only changes ([#9680](https://github.com/sanity-io/sanity/issues/9680)) ([92b1fa5](https://github.com/sanity-io/sanity/commit/92b1fa5c51d104c8075b04a7204118356903cb7d)) by Knut Melvær (knut@sanity.io)
* **cli:** Improve guidance after SDK app init ([#9640](https://github.com/sanity-io/sanity/issues/9640)) ([52ea1d6](https://github.com/sanity-io/sanity/commit/52ea1d6df9f4ada9eb472d1cea718ac5aedbc929)) by Cole Peters (cole@colepeters.com)
* **cli:** report error cause after catching CLI error ([b137973](https://github.com/sanity-io/sanity/commit/b1379735325373d96a7a11ad05ac2a91648b8979)) by Ash (ash@sanity.io)
* **cli:** update runtime-cli and enable example flag ([#9652](https://github.com/sanity-io/sanity/issues/9652)) ([2daf089](https://github.com/sanity-io/sanity/commit/2daf089745f2556d35f0380279d441ee6d10c92b)) by Taylor Beseda (tbeseda@gmail.com)
* **core:** add one line portable text editor option ([#9625](https://github.com/sanity-io/sanity/issues/9625)) ([f64bd68](https://github.com/sanity-io/sanity/commit/f64bd6823ef00b09bf9dd6ccaac702723918dd8b)) by Pedro Bonamin (46196328+pedrobonamin@users.noreply.github.com)
* **schema:** serialize schema in debug mode ([#9503](https://github.com/sanity-io/sanity/issues/9503)) ([d9d9d67](https://github.com/sanity-io/sanity/commit/d9d9d673919dcdb95acc78fd117d36c4382d6b6f)) by Magnus Holm (judofyr@gmail.com)

### Bug Fixes

* **actions:** Vercel deployment failure when PR titles "contain" double quotes ([#9630](https://github.com/sanity-io/sanity/issues/9630)) ([a0c9889](https://github.com/sanity-io/sanity/commit/a0c9889063c806735225ce3076711e3c5ea0158e)) by Pedro Bonamin (46196328+pedrobonamin@users.noreply.github.com)
* **ci:** remove @conventional-changelog/git-client version override ([#9653](https://github.com/sanity-io/sanity/issues/9653)) ([093bcb6](https://github.com/sanity-io/sanity/commit/093bcb6a023c98e6f22fb74ab797b7bb8ff3b78f)) by Bjørge Næss (bjoerge@gmail.com)
* **core:** ensure virtualized array items are rendered before scroll ([#9611](https://github.com/sanity-io/sanity/issues/9611)) ([8d8cfa2](https://github.com/sanity-io/sanity/commit/8d8cfa2aeecded328547a46a86c1d1ae8514378b)) by Rupert Dunk (rupert@rupertdunk.com)
* **deps:** bump react virtual to v3.13.6 ([#9705](https://github.com/sanity-io/sanity/issues/9705)) ([85eacd8](https://github.com/sanity-io/sanity/commit/85eacd8a4803572010e40b5799fc9166bf507740)) by Cody Olsen (81981+stipsan@users.noreply.github.com)
* **deps:** bump react-virtual to v3.13.10 ([#9711](https://github.com/sanity-io/sanity/issues/9711)) ([6bbf3bd](https://github.com/sanity-io/sanity/commit/6bbf3bda4252399cf4cb48e1db1f8b87cea859b8)) by Cody Olsen (81981+stipsan@users.noreply.github.com)
* **deps:** pin react-virtual to v3.13.2 ([#9700](https://github.com/sanity-io/sanity/issues/9700)) ([aa28847](https://github.com/sanity-io/sanity/commit/aa28847ed9833224b5e1d58c59cadf1682b99133)) by Cody Olsen (81981+stipsan@users.noreply.github.com)
* **deps:** Update babel monorepo ([#9690](https://github.com/sanity-io/sanity/issues/9690)) ([6d52330](https://github.com/sanity-io/sanity/commit/6d523302ffa0232653baacde84bbf6244953f599)) by renovate[bot] (29139614+renovate[bot]@users.noreply.github.com)
* **deps:** Update CodeMirror ([#9691](https://github.com/sanity-io/sanity/issues/9691)) ([6538309](https://github.com/sanity-io/sanity/commit/6538309add507cb38257b43be5d6fece2021a14f)) by renovate[bot] (29139614+renovate[bot]@users.noreply.github.com)
* **deps:** update dependency @portabletext/block-tools to ^1.1.29 ([#9602](https://github.com/sanity-io/sanity/issues/9602)) ([8d6ac7c](https://github.com/sanity-io/sanity/commit/8d6ac7cf267195659721a7dee4a5167a296f7df9)) by renovate[bot] (29139614+renovate[bot]@users.noreply.github.com)
* **deps:** update dependency @portabletext/block-tools to ^1.1.30 ([#9619](https://github.com/sanity-io/sanity/issues/9619)) ([408c5e3](https://github.com/sanity-io/sanity/commit/408c5e3892ffd1846ae3ab357f0c9e39da272fc4)) by renovate[bot] (29139614+renovate[bot]@users.noreply.github.com)
* **deps:** update dependency @portabletext/editor to ^1.52.0 ([#9603](https://github.com/sanity-io/sanity/issues/9603)) ([7bdcbcb](https://github.com/sanity-io/sanity/commit/7bdcbcb39a178b74fce51905c7d5c47c93e4aec9)) by renovate[bot] (29139614+renovate[bot]@users.noreply.github.com)
* **deps:** update dependency @portabletext/editor to ^1.52.7 ([#9620](https://github.com/sanity-io/sanity/issues/9620)) ([6673c7f](https://github.com/sanity-io/sanity/commit/6673c7fe309f057e744e3a2c19cdaa1fb87e9ead)) by renovate[bot] (29139614+renovate[bot]@users.noreply.github.com)
* **deps:** update dependency @portabletext/editor to ^1.53.0 ([#9642](https://github.com/sanity-io/sanity/issues/9642)) ([8b60220](https://github.com/sanity-io/sanity/commit/8b602207abead2eaa4d06edb437ac929ecaa71a1)) by renovate[bot] (29139614+renovate[bot]@users.noreply.github.com)
* **deps:** update dependency @sanity/client to ^7.6.0 ([#9649](https://github.com/sanity-io/sanity/issues/9649)) ([e41e814](https://github.com/sanity-io/sanity/commit/e41e8140d2de74151228f535181d368407aa9111)) by renovate[bot] (29139614+renovate[bot]@users.noreply.github.com)
* **deps:** update dependency framer-motion to ^12.18.1 ([#9674](https://github.com/sanity-io/sanity/issues/9674)) ([3969445](https://github.com/sanity-io/sanity/commit/39694453147d50198d565d96b39fc512d58fe63f)) by renovate[bot] (29139614+renovate[bot]@users.noreply.github.com)
* **deps:** update dependency react-rx to ^4.1.30 ([#9693](https://github.com/sanity-io/sanity/issues/9693)) ([0f09c4c](https://github.com/sanity-io/sanity/commit/0f09c4c430f242c3f5f49a3f955a1935bdd4cc4c)) by renovate[bot] (29139614+renovate[bot]@users.noreply.github.com)
* **deps:** Update dnd-kit monorepo ([#9692](https://github.com/sanity-io/sanity/issues/9692)) ([571808d](https://github.com/sanity-io/sanity/commit/571808d07b90034bfa99113ee79e275ded53782d)) by renovate[bot] (29139614+renovate[bot]@users.noreply.github.com)
* manifest extract now correctly serializes global document references ([#9604](https://github.com/sanity-io/sanity/issues/9604)) ([5b15f40](https://github.com/sanity-io/sanity/commit/5b15f40a543d9285925ad5ca33c5922ebb060121)) by Snorre Eskeland Brekke (snorre.e.brekke@gmail.com)
* **presentation:** hide locations banner if location is empty ([#9655](https://github.com/sanity-io/sanity/issues/9655)) ([f636721](https://github.com/sanity-io/sanity/commit/f6367213fff469f5edf312d96a0ae6ca98ceffa2)) by Pedro Bonamin (46196328+pedrobonamin@users.noreply.github.com)
* **sanity:** avoid writing to `message` property of unknown caught value ([cedda92](https://github.com/sanity-io/sanity/commit/cedda92b038b013d6c3380fcfc72c9f39b6e052d)) by Ash (ash@sanity.io)
* update link to join community ([#9646](https://github.com/sanity-io/sanity/issues/9646)) ([608e0a2](https://github.com/sanity-io/sanity/commit/608e0a2db57391a57fe16cd1b79818ff46ac5811)) by Bjørge Næss (bjoerge@gmail.com)
* update readme broken links ([#9618](https://github.com/sanity-io/sanity/issues/9618)) ([b1f95e8](https://github.com/sanity-io/sanity/commit/b1f95e883d04b179bfa08d79f012a82d9de44421)) by David T (73550581+JoanCTO@users.noreply.github.com)

## [3.92.0](https://github.com/sanity-io/sanity/compare/v3.91.0...v3.92.0) (2025-06-10)

### Features

* add timeZone settings to datetime input ([#8181](https://github.com/sanity-io/sanity/issues/8181)) ([1ca2568](https://github.com/sanity-io/sanity/commit/1ca25683166f1801846b29085b20169027850c33)) by Eoin Falconer (eoin.falc@gmail.com)
* **cli:** update React and friends for Studios created via init ([#9576](https://github.com/sanity-io/sanity/issues/9576)) ([0ebfbfe](https://github.com/sanity-io/sanity/commit/0ebfbfe4f5313141b38f7092ff198d564d1eb328)) by Bjørge Næss (bjoerge@gmail.com)
* **core:** allow configuring PTE plugins ([#8785](https://github.com/sanity-io/sanity/issues/8785)) ([57b8dc5](https://github.com/sanity-io/sanity/commit/57b8dc5df8c5bb9142fd953ab93733325ae2e282)) by Christian Grøngaard (christian.groengaard@sanity.io)
* **core:** versions primary action ([#9596](https://github.com/sanity-io/sanity/issues/9596)) ([c0d9efa](https://github.com/sanity-io/sanity/commit/c0d9efa395f4e71f6830c8751f623e14860dcec1)) by Pedro Bonamin (46196328+pedrobonamin@users.noreply.github.com)
* **sanity:** add display names to middleware components ([f7f756b](https://github.com/sanity-io/sanity/commit/f7f756b30c872022103e178278fc5af48b9e5846)) by Ash (ash@sanity.io)
* **sanity:** add suspense boundaries to middleware components ([3fbca9c](https://github.com/sanity-io/sanity/commit/3fbca9cc082b52b471a38e424338494f8cfc410c)) by Ash (ash@sanity.io)
* **sanity:** allow `ReleasesNav` inner `MenuItem` props to be customised ([7fd6773](https://github.com/sanity-io/sanity/commit/7fd6773015d6c296b2e031fad839d5d408a1c35a)) by Ash (ash@sanity.io)
* **sanity:** allow `ReleasesNav` to be rendered without releases tool button ([07359c8](https://github.com/sanity-io/sanity/commit/07359c84cb6b2b5e27c26996f59986a7917cd345)) by Ash (ash@sanity.io)
* **sanity:** allow workspace switching in Dashboard ([#9569](https://github.com/sanity-io/sanity/issues/9569)) ([6e43480](https://github.com/sanity-io/sanity/commit/6e43480f72b0f553e0288cc5d6737031b35f8e87)) by Ash (ash@sanity.io)
* **sanity:** export `ReleasesNav` ([7aeb253](https://github.com/sanity-io/sanity/commit/7aeb253af870d27510c55317f7d2a6c1d12649df)) by Ash (ash@sanity.io)
* Support Portable Text object deprecation  ([#9590](https://github.com/sanity-io/sanity/issues/9590))  ([08204e1](https://github.com/sanity-io/sanity/commit/08204e17ed43ff41a68bd13cfc7cd080218d2be0)) by Saskia (72471533+bobinska-dev@users.noreply.github.com)

### Bug Fixes

* `duplicate context` error for media library ([#9580](https://github.com/sanity-io/sanity/issues/9580)) ([8fcb587](https://github.com/sanity-io/sanity/commit/8fcb58713ed1e1d78ff199af3c277e20d75d6424)) by Cody Olsen (81981+stipsan@users.noreply.github.com)
* **ci:** skip creating release pr for release commit ([#9555](https://github.com/sanity-io/sanity/issues/9555)) ([0c62475](https://github.com/sanity-io/sanity/commit/0c62475c85555df7d7bc5e44a6a95512161d5d1e)) by Bjørge Næss (bjoerge@gmail.com)
* **ci:** use pnpm for pkg.pr.new ([#9554](https://github.com/sanity-io/sanity/issues/9554)) ([8e8a224](https://github.com/sanity-io/sanity/commit/8e8a224f4df5053d7dcbb0b2315eb3dab8ae000c)) by Bjørge Næss (bjoerge@gmail.com)
* **cli:** bring back the continue option for auto-update prompts ([#9578](https://github.com/sanity-io/sanity/issues/9578)) ([762b668](https://github.com/sanity-io/sanity/commit/762b6683ee4127b8bac102e862fb351fb90849ab)) by Bjørge Næss (bjoerge@gmail.com)
* **cli:** do not create projects with undefined organizations ([#9548](https://github.com/sanity-io/sanity/issues/9548)) ([3717582](https://github.com/sanity-io/sanity/commit/37175828033f8c6a7e3302fa5e39d8a19b35c11a)) by Carolina Gonzalez (carolina@sanity.io)
* **cli:** skip auto update prompt for non-interactive sessions ([#9577](https://github.com/sanity-io/sanity/issues/9577)) ([19ebe8f](https://github.com/sanity-io/sanity/commit/19ebe8f22fecc7afc327d40c9579e1ad31191305)) by Bjørge Næss (bjoerge@gmail.com)
* **core:** get correct document title when creating comments ([#9560](https://github.com/sanity-io/sanity/issues/9560)) ([e9b861a](https://github.com/sanity-io/sanity/commit/e9b861a7e34572c3b2326155fb2197bef831eea3)) by Pedro Bonamin (46196328+pedrobonamin@users.noreply.github.com)
* **core:** history cleared event should be the last event in the even… ([#9559](https://github.com/sanity-io/sanity/issues/9559)) ([1dc766a](https://github.com/sanity-io/sanity/commit/1dc766a75023597272143a72392248bdcedca29d)) by Pedro Bonamin (46196328+pedrobonamin@users.noreply.github.com)
* **core:** restore delete document uses `lastRevision` ([#9552](https://github.com/sanity-io/sanity/issues/9552)) ([8832126](https://github.com/sanity-io/sanity/commit/88321264dd315df9ecb66d3103218dc773c98987)) by Jordan Lawrence (jordanl17@me.com)
* **core:** update buildCommentBreadCrumb recursivity ([#9525](https://github.com/sanity-io/sanity/issues/9525)) ([70815e6](https://github.com/sanity-io/sanity/commit/70815e623d4e58a56b5d091085e021b9445e5e56)) by Pedro Bonamin (46196328+pedrobonamin@users.noreply.github.com)
* **deps:** update dependency @portabletext/block-tools to ^1.1.28 ([#9424](https://github.com/sanity-io/sanity/issues/9424)) ([b366fcd](https://github.com/sanity-io/sanity/commit/b366fcdfbc28ec5f81feaf6cc3682da19426cdf5)) by renovate[bot] (29139614+renovate[bot]@users.noreply.github.com)
* **deps:** update dependency @portabletext/editor to ^1.50.8 ([#9508](https://github.com/sanity-io/sanity/issues/9508)) ([f6357db](https://github.com/sanity-io/sanity/commit/f6357dbe1e19076286c06de8d2c272058c0dc01e)) by renovate[bot] (29139614+renovate[bot]@users.noreply.github.com)
* **deps:** update dependency @sanity/client to ^7.4.1 ([#9563](https://github.com/sanity-io/sanity/issues/9563)) ([28995c1](https://github.com/sanity-io/sanity/commit/28995c11d7e920467e50116a5be97f215ab85fd2)) by renovate[bot] (29139614+renovate[bot]@users.noreply.github.com)
* **deps:** update dependency @sanity/client to ^7.5.0 ([#9591](https://github.com/sanity-io/sanity/issues/9591)) ([f33154b](https://github.com/sanity-io/sanity/commit/f33154ba7336299ee0969a0a8db5bf106c3a7825)) by renovate[bot] (29139614+renovate[bot]@users.noreply.github.com)
* **deps:** Update xstate monorepo ([#9586](https://github.com/sanity-io/sanity/issues/9586)) ([cd358b0](https://github.com/sanity-io/sanity/commit/cd358b0b09910e2c0161e838041fb6d49bd51d2a)) by renovate[bot] (29139614+renovate[bot]@users.noreply.github.com)
* DevEx improvements when using functions cli commands ([#9595](https://github.com/sanity-io/sanity/issues/9595)) ([844b3d4](https://github.com/sanity-io/sanity/commit/844b3d4b3a0cbfe1020b0815d67100a62f1841e1)) by Simon MacDonald (simon.macdonald@gmail.com)
* fixing search for timezones ([#9579](https://github.com/sanity-io/sanity/issues/9579)) ([8af6f8d](https://github.com/sanity-io/sanity/commit/8af6f8d288d3ddc1d9a60f4b1430a33e48b18fdb)) by Eoin Falconer (eoin.falc@gmail.com)
* handle imperative focus state in slug input correctly ([#9581](https://github.com/sanity-io/sanity/issues/9581)) ([672fba8](https://github.com/sanity-io/sanity/commit/672fba8b84083052e1f9553fe9ce311835bacc7b)) by Cody Olsen (81981+stipsan@users.noreply.github.com)
* resolve `getAttribute` is not a function errors in PTE on next.js ([#9571](https://github.com/sanity-io/sanity/issues/9571)) ([db63fa1](https://github.com/sanity-io/sanity/commit/db63fa15098794b54d8d24d8bbae66ea3334af97)) by Cody Olsen (81981+stipsan@users.noreply.github.com)
* **sanity:** perspective menu vertical alignment ([aaa5db2](https://github.com/sanity-io/sanity/commit/aaa5db21cf0657650fe547cdc8b2b8a29f99f2ef)) by Ash (ash@sanity.io)
* speedup `sanity dev` by warming up the entry file ([#9567](https://github.com/sanity-io/sanity/issues/9567)) ([10dc15d](https://github.com/sanity-io/sanity/commit/10dc15df6a2d86515f53d3950dafb8462fac4073)) by Cody Olsen (81981+stipsan@users.noreply.github.com)

## [3.91.0](https://github.com/sanity-io/sanity/compare/v3.90.0...v3.91.0) (2025-06-03)

### Features

* duplicate release ([#9445](https://github.com/sanity-io/sanity/issues/9445)) ([f9d03da](https://github.com/sanity-io/sanity/commit/f9d03da5fb9546a349408de2721249dc9e707bbc)) by Jordan Lawrence (jordanl17@me.com)
* **sanity:** add ability to map document upon duplication ([#9517](https://github.com/sanity-io/sanity/issues/9517)) ([25e5bfd](https://github.com/sanity-io/sanity/commit/25e5bfdb3308ae10a1d59628bcddbcbbfc7ac9ab)) by Ash (ash@sanity.io)
* **sanity:** add workspace release count limit ([3268a01](https://github.com/sanity-io/sanity/commit/3268a0197fba819bf738750f69ee109e61698f69)) by Ash (ash@sanity.io)
* **sanity:** make `releases.enabled` configuration optional ([505631c](https://github.com/sanity-io/sanity/commit/505631cf678ebf0a8d0141f07e78798cb859d1ae)) by Ash (ash@sanity.io)

### Bug Fixes

* **ci:** add token requirement for npm provenance ([#9549](https://github.com/sanity-io/sanity/issues/9549)) ([2ac64d1](https://github.com/sanity-io/sanity/commit/2ac64d1ff0408565196d5a0d9bed91a2a3185b4b)) by Bjørge Næss (bjoerge@gmail.com)
* **ci:** fix efps document references ([#9542](https://github.com/sanity-io/sanity/issues/9542)) ([d9ca72d](https://github.com/sanity-io/sanity/commit/d9ca72dfc752589f63482c04c6c3c64764f0d222)) by Bjørge Næss (bjoerge@gmail.com)
* **cli:** check if is interactive before prompting to upgrade ([#9530](https://github.com/sanity-io/sanity/issues/9530)) ([5aa3c1d](https://github.com/sanity-io/sanity/commit/5aa3c1de553c37d148481d02cf30bde285f4f58a)) by Pedro Bonamin (46196328+pedrobonamin@users.noreply.github.com)
* **core:** add condition in useDocumentTitle to allow for unpublished preview title ([#9489](https://github.com/sanity-io/sanity/issues/9489)) ([45fbd31](https://github.com/sanity-io/sanity/commit/45fbd310626fb1e84f0ebeb0bd6a60ce7cba7df3)) by RitaDias (rita@sanity.io)
* **core:** hide `getAddonDataset` error ([#9520](https://github.com/sanity-io/sanity/issues/9520)) ([ee3eda6](https://github.com/sanity-io/sanity/commit/ee3eda635275f44c7e487eb096951e12e60c6131)) by Pedro Bonamin (46196328+pedrobonamin@users.noreply.github.com)
* **core:** updates to change indicators in review changes ([#9516](https://github.com/sanity-io/sanity/issues/9516)) ([633b489](https://github.com/sanity-io/sanity/commit/633b48969721cf42f5c7f1587b1d16159169c404)) by Pedro Bonamin (46196328+pedrobonamin@users.noreply.github.com)
* **deps:** update dependency @sanity/client to ^7.4.0 ([#9527](https://github.com/sanity-io/sanity/issues/9527)) ([1184899](https://github.com/sanity-io/sanity/commit/1184899e50bf559e0f47db0e94df942a7fa7be3a)) by renovate[bot] (29139614+renovate[bot]@users.noreply.github.com)
* **deps:** update dependency @sanity/comlink to ^3.0.5 ([#9522](https://github.com/sanity-io/sanity/issues/9522)) ([50ff007](https://github.com/sanity-io/sanity/commit/50ff0070d708f4617d05a578d4e4597c661e0202)) by renovate[bot] (29139614+renovate[bot]@users.noreply.github.com)
* **deps:** update dependency @sanity/insert-menu to v1.1.12 ([#9523](https://github.com/sanity-io/sanity/issues/9523)) ([897eaae](https://github.com/sanity-io/sanity/commit/897eaaefd621b77395123ed4e271b109075bbb2a)) by renovate[bot] (29139614+renovate[bot]@users.noreply.github.com)
* **deps:** update dependency @sanity/presentation-comlink to ^1.0.20 ([#9468](https://github.com/sanity-io/sanity/issues/9468)) ([0814c03](https://github.com/sanity-io/sanity/commit/0814c03ca8def017f498b7d3154787a0b8d21ad9)) by renovate[bot] (29139614+renovate[bot]@users.noreply.github.com)
* **deps:** update dependency @sanity/presentation-comlink to ^1.0.21 ([#9524](https://github.com/sanity-io/sanity/issues/9524)) ([70e5d40](https://github.com/sanity-io/sanity/commit/70e5d40fa41000103c95f71ec62989f13f612230)) by renovate[bot] (29139614+renovate[bot]@users.noreply.github.com)
* **deps:** update dependency groq-js to ^1.17.0 ([#9507](https://github.com/sanity-io/sanity/issues/9507)) ([ceb86ec](https://github.com/sanity-io/sanity/commit/ceb86ecd0d98f5028f81d2909a92c94ad15e89c5)) by renovate[bot] (29139614+renovate[bot]@users.noreply.github.com)
* **deps:** update dependency react-rx to ^4.1.29 ([#9513](https://github.com/sanity-io/sanity/issues/9513)) ([b77cc08](https://github.com/sanity-io/sanity/commit/b77cc08518c8187d1a7869e67b3f0e5ec205828c)) by renovate[bot] (29139614+renovate[bot]@users.noreply.github.com)
* **presentation:** fix multiple resolver document location state ([#9428](https://github.com/sanity-io/sanity/issues/9428)) ([fb3a956](https://github.com/sanity-io/sanity/commit/fb3a956f0194984833733cb740109de7d527b0d0)) by Rupert Dunk (rupert@rupertdunk.com)
* **releases:** optimize document availability subscription ([#9373](https://github.com/sanity-io/sanity/issues/9373)) ([6987830](https://github.com/sanity-io/sanity/commit/69878300ba363f505a8d47a4c8e4a8bf2f6a8c9a)) by Bjørge Næss (bjoerge@gmail.com)

### Reverts

* publish v3.91.0 ([#9546](https://github.com/sanity-io/sanity/issues/9546)) ([#9550](https://github.com/sanity-io/sanity/issues/9550)) ([d191e4c](https://github.com/sanity-io/sanity/commit/d191e4cdbccc68cda01f864c0290528df91d9571)) by Bjørge Næss (bjoerge@gmail.com)
