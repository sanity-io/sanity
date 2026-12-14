# Studio kit (UI stack eval, arm 2: StyleX on UI SDK)

The components every Studio surface on this branch renders with: behaviour from `@ui-sdk/react`,
styles from StyleX, values from the shared Sanity theme. The conventions are in the
`eval-stylex-uisdk` skill (`.agents/skills/eval-stylex-uisdk/SKILL.md`).

| Area          | Owns                                                                                                                                     |
| ------------- | ---------------------------------------------------------------------------------------------------------------------------------------- |
| `primitives/` | layout (Box, Flex, Stack, Grid, Inline, Container), Card, Text, Heading, Code, Label, KBD, Button, Badge, Spinner, Avatar, Skeleton      |
| `inputs/`     | TextInput, TextArea, Select, Checkbox, Switch, Radio, Autocomplete                                                                       |
| `overlays/`   | Popover, Tooltip, Dialog, Toast and `useToast`, Layer and Portal equivalents                                                             |
| `menu/`       | Menu, MenuButton, MenuItem, MenuDivider, MenuGroup                                                                                       |
| `navigation/` | TabList, Tab, TabPanel                                                                                                                   |
| `hooks/`      | replacements for v4 hooks and utilities (`useTheme`, `rem`, `useMediaIndex`, `useClickOutside`, `useElementRect`, `useGlobalKeyDown`, …) |

## v4 / ui5 → kit

The kit's authors fill this table in phase A, one row per v4 or ui5 export a call site uses.

| v4 / ui5 export | Kit export | Notes |
| --------------- | ---------- | ----- |
