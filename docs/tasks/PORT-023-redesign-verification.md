# PORT-023 — Verify the responsive OS redesign

Status: IN_TEST

[PRD §§10, 13](../PRD.md) · [DESIGN §§9–11, 15](../DESIGN.md)

Visitors can use the redesign reliably across supported sizes and input methods. The Tester owns tests and independent reporting only. Begin against the previous implementation, then verify PORT-021 and PORT-022 together.

- [ ] Capture focused failing evidence before development and preserve the intended user journeys.
- [ ] Check small and large screens, resizing, keyboard, reduced motion, navigation, accessibility, coverage and the GitHub Pages base path.
- [ ] Review visual differences before updating baselines. Preserve existing quality thresholds.

Tester baseline on the working tree based on d298deb

See PORT-021 and PORT-022 for the initial focused checks.

## Local verification

The coordinator reported the following results for the working tree based on d298deb.

- All 316 component and unit tests passed. Coverage reached 97.43% statements, 92.03% branches, 98.55% functions and 99.01% lines. Build, type checking, lint and bundle checks passed.
- The Tester reviewed the refreshed Darwin visual references at 1440 × 1000 and 390 × 844 and reported 20 passing applicable browser checks across Chromium and WebKit, including accessibility and earlier failures.
- Firefox stopped before navigation, consistent with the [previous launch issue](../testing/2026-10-20-projects-and-command-suggestions.md). Linux visual references still require recapture and review in CI.

The Product Owner accepts the implementation locally. Keep this verification packet open for Firefox and Linux. No full browser matrix or release approval is implied.

## Decision log

- The user approved the [design review](../design-review/index.html) with explicit colour and identity changes. Lavender replaces the proposed sky wallpaper. Orange replaces coral for primary actions. The stepped square crystal replaces the B mark. Yellow remains the active colour.
- PORT-021 and PORT-022 can proceed concurrently as they own separate components and share the existing route contract. PORT-023 verifies both without changing production files.

- About returns to `#desktop`. Compact routes other than Desktop and Contact expose Download CV in the header so the action remains accessible with a five-app dock.
