# PORT-024 — Update About and add SKA Dashboard Tool

Status: ACCEPTED (local implementation only)

[PRD §§2, 7, 9](../PRD.md) · [DESIGN §§5, 8–9](../DESIGN.md)

Visitors can learn about Ben’s interests, see his availability for DevOps opportunities and read a third professional case study.

Build on the locally accepted PORT-021 and PORT-022 components. Update the typed profile and Work data, About and compact Featured Work presentation, and associated checks. No new app, unverified claims, changes to the wide migration label or unrelated redesign.

- [x] Show Ben’s supplied introduction, interests and DevOps availability on wide and compact layouts.
- [x] Omit “SKAO / Python tooling” only inside compact About. Retain the migration impact, action and wide label.
- [x] Put SKA Dashboard Tool third in Work. Preserve both existing routes, typed detail navigation, Back and command discovery.
- [x] Verify the compact and wide presentation without clipping or losing the migration action.

## Decision log

The user requested a content update following the responsive redesign. SKA Dashboard Tool belongs in professional Work. The migration remains the flagship. This packet supersedes the previous two-entry count.

## Local verification

The coordinator reported 318 passing unit and component tests, 71 passing applicable Chromium and mobile Chrome browser checks, and successful build, lint and bundle budget checks on the working tree based on d298deb.

The coordinator checked About at nine viewport sizes from 320 × 700 to 1440 × 1000, including short laptop layouts. After adjusting scrolling, no overflow remained. The coordinator also reviewed the Dashboard detail in the browser.

The Product Owner reviewed the typed profile, conditional migration label and action, Work catalogue and coverage for the new detail. About includes platform, backend and DevOps availability and names security, automation, AI development and developer experience as interests. The third case study opens at `#work/ska-dashboard-tool` and keeps internal data private.

Local implementation accepted. [PORT-023](PORT-023-redesign-verification.md) retains the Firefox startup and Linux visual verification caveats. This decision does not authorise release.
