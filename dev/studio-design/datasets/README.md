# Datasets the studio owns

Three businesses, one dataset each. None of them exists yet: until each is created and seeded
(with the user's go), every workspace reads `variants-2-0` read-only, and the build stamp says
`variants-2-0 (stopgap)`.

| Dataset           | Business                               | Seeded from       |
| ----------------- | -------------------------------------- | ----------------- |
| `ds-nordic-books` | Nordic Books, a publisher              | `variants-2-0`    |
| `ds-northfold`    | Northfold, an outdoor retailer         | `frame-northfold` |
| `ds-sanetti`      | Sanetti, a cycling brand at real scale | `frame-sanetti`   |

## Seeding, once the go is given

1. Create the dataset by hand: `pnpm exec sanity dataset create ds-nordic-books --visibility private`.
2. Dry run: `pnpm exec tsx datasets/seed.mts ds-nordic-books`. It reads the source and prints counts.
3. Write: `SANITY_SEED_TOKEN=… pnpm exec tsx datasets/seed.mts ds-nordic-books --write`.
4. Point the workspace at it: `SANITY_STUDIO_DATASET_PERSONALIZATION=ds-nordic-books`.
5. Open the health page and check it is green.

The seed writes with `createOrReplace` under the same ids, so running it again resets the dataset to
the seed. It never creates or deletes a dataset and never writes to its source.

The schema for each business lives beside its seed (`nordic-books/schema.ts`). Northfold's and
Sanetti's schemas come over from the Frame Studio when their workspaces are added.
