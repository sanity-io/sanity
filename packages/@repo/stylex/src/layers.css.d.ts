// The `types` condition of the `./layers.css` export: a side-effect import of the stylesheet
// type-checks without the `*.css` module declaration of `vite/client`, which not every app has.
// oxlint-disable-next-line unicorn/require-module-specifiers -- the stub declares nothing, so removing its only statement leaves a file that unicorn/no-empty-file rejects
export {}
