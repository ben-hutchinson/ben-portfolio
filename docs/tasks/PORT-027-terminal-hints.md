# PORT-027 — Show what to type in the terminal

Status: ACCEPTED (local implementation only)

[PRD §9](../PRD.md) · [DESIGN §8](../DESIGN.md)

Visitors can learn what to type from a few short examples without mistaking the help for navigation.

The user’s correction replaces only PORT-026’s clickable help rows. Limit changes to the Micro terminal’s default help, its styles and relevant checks. Keep command handling, shell navigation and the rest of the layout intact.

- [x] Show inline commands with plain-language explanations on desktop and mobile.
- [x] Remove shortcut arrows, links and tab stops from the examples. They remain readable without hovering or focusing.
- [x] Preserve typed navigation, interactive autocomplete, keyboard selection and execution.

## Local acceptance

The Product Owner reviewed the terminal help and autocomplete markup. The default help pairs commands and descriptions in a plain definition list. Only the interactive suggestions use the selection controls.

The coordinator reviewed desktop and mobile screenshots and reported 322 passing unit and component tests and 29 passing applicable browser checks, including accessibility, navigation, zoom and visual comparisons. Build, lint and diff checks passed.

Local implementation accepted. Linux visual references still require CI review. This decision does not authorise release.
