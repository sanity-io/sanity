// Declares the side-effect-only stylesheet for apps whose TypeScript setup has no `*.css` module
// declaration (TypeScript checks side-effect imports).
// oxlint-disable-next-line unicorn/require-module-specifiers -- the stub declares nothing, so removing its only statement leaves a file that unicorn/no-empty-file rejects
export {}
