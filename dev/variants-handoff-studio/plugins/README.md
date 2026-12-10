# Variants tooling plugins (branch `tooling/variants-tools`)

The Localization and Personalization tools, built on everything Open Beta Next ships (branched from
`preview/pre-main-2026-12-09` @ 888d0f1508, 10 Dec 2026). Run with `SANITY_STUDIO_TOOLING=1`. Deploy with
`SANITY_STUDIO_TOOLING=1 REVIEW_DEPLOY=tooling pnpm exec sanity deploy -y` → variants-tooling.sanity.studio.

| Workspace     | Dataset                                               | Tools                                                                                                                   |
| ------------- | ----------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------- |
| `/enterprise` | `tooling-enterprise` (copy of variants-2-0)           | Structure, Presentation, Variants, **Localization** (plan enterprise), **Personalization** (Tests inside), Releases     |
| `/growth`     | `tooling-growth` (copy, to be reseeded: locales only) | Structure, Presentation, Variants, **Localization** (plan growth). Releases off. Definition dialog offers `locale` only |

## Folders and owners

| Folder                  | Owner                                                           | What                                                                                                                                                          |
| ----------------------- | --------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `shell/`                | Personalisation agent drafts, Localisation agent reviews (S-T1) | `ToolShell`: left sidebar sections, `/tool/:view` routing, planned-view card                                                                                  |
| `personalization/`      | Personalisation agent                                           | Work · Tests · Set up views (P-T#, X-T#)                                                                                                                      |
| `localization/`         | **Localisation agent**                                          | One plugin, `localization({plan})`; plan gates only the differences                                                                                           |
| `_mock-lake/fieldSync/` | joint (all three)                                               | Field-level sync contract and browser mock, copied from `design-studio/cv-t5.2-field-sync` b7ff6eceb8. Build against `contract.ts`, never raw `_system` reads |
| `_mock-lake/releases/`  | **Content Releases agent**                                      | Release object mock and fixtures: the campaign dimension plus the release object (option R-D)                                                                 |

Every mock field carries a label: today / OB / GA / new / CL, so nobody reads the mock as shipped behaviour.
Commits are local to this branch. A push needs Faheem's go, because the remote is the public sanity-io/sanity.
