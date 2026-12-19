# PORT-026 — Discover commands directly on Desktop

Status: ACCEPTED (local implementation only)

[PRD §§7, 9–10](../PRD.md) · [DESIGN §§5, 8–9, 11](../DESIGN.md)

Visitors can discover and activate commands without memorising syntax or opening a separate panel.

Use the existing Desktop shell, dock, Micro terminal and strict command registry. Preserve the text-only About window, application navigation, detailed Work and Project commands, and Contact. Use the user-supplied CV PDF. No changes to professional claims or unrelated application layouts.

- [x] Show one persistent Download CV link in the header across desktop and mobile routes. Remove standalone CV and Command launchers and the dock CV action.
- [x] Start with the terminal open and help visible on desktop and mobile. Keep About as the only initial application window.
- [x] Offer plain-language choices that work with click, touch and keyboard. Preserve typed input, clear focus and useful feedback.
- [x] Keep help, choices and results inline without a popup obscuring content. Verify narrow, short and wide viewports.
- [x] Use the same supplied PDF from the header, the `cv` command result and Contact.

## Decision log

This correction supersedes PORT-025’s standalone download and launch controls on the About route. The terminal is a Desktop utility. Its visibility does not require opening a second application or focusing a text field.

The user clarified that the CV should remain available through one shared header link across desktop and mobile. Contact and the explicit `cv` command still offer the same file at `public/cv/ben-hutchinson-cv.pdf`.

## Local acceptance

The Product Owner reviewed the header, dock, Contact and terminal implementations. The terminal opens with inline help, uses arrow keys to navigate matches, runs the selected command on Enter and dismisses suggestions on Escape. The header remains the only persistent CV control in the shell.

The coordinator reported 318 passing unit and component tests and successful build, lint, bundle and manual checks. The Tester confirmed all four visual comparisons passed. The final browser log recorded 84 passes and 208 skips across 292 scheduled checks. No browser checks failed in that run.

Local implementation accepted. Linux visual references still need CI review. Firefox remains unverified following the earlier startup issue tracked in [PORT-023](PORT-023-redesign-verification.md). This decision does not authorise release.
