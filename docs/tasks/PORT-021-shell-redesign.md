# PORT-021 — Make the first screen useful on every device

Status: ACCEPTED (local implementation only)

[PRD §§7, 9–10](../PRD.md) · [DESIGN §§3–6, 9–11](../DESIGN.md)

Visitors can identify Ben's role and migration result immediately and navigate with a keyboard, mouse or touch.

The shell developer owns shared styles, shell, state, window geometry, utilities, public identity assets and the initial About and Featured Work composition. Expanded Work and Projects belong to PORT-022. No framework changes or new professional claims.

- [x] Match the approved lavender, yellow, orange and off-white roles with high-contrast black edges.
- [x] Repeat the bismuth identity in the menu and favicon. Provide a fine-pointer cursor with native fallback and recognisable icons for five apps.
- [x] Show the role, impact and migration action on desktop and phone without moving windows or typing.
- [x] Make focus, minimisation, recovery and the single-app mobile view understandable and operable.

Independent of PORT-022 through the existing app and route contracts. PORT-023 owns verification.

Tester baseline on the working tree based on d298deb

`npm test -- tests/component/Desktop.test.tsx` failed 2 and passed 5. The old dock lacked SVGs and the initial mobile view lacked the flagship result.

Product Owner decision — accepted for local use based on implementation review and [independent verification](PORT-023-redesign-verification.md). Firefox and Linux visual verification remain open. This decision does not cover release.
