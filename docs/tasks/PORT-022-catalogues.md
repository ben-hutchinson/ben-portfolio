# PORT-022 — Compare projects and open evidence

Status: ACCEPTED (local implementation only)

[PRD §§7–9](../PRD.md) · [DESIGN §§8–11](../DESIGN.md)

Visitors can compare the two professional stories and eight personal builds, then open a specific case study.

Content development owns the expanded Work and Projects views, their details, media presentation and supporting typed data. The shell and its state remain in PORT-021. No new project claims, fabricated links or confidential material.

- [x] Align summaries and actions along consistent edges. Feature TRIVIALISE! with a usable primary action in the first phone viewport.
- [x] Retain every existing deep link and keyboard route, verified public actions and the public-detail boundary.
- [x] Keep media readable, preserve trailer captions and missing-image recovery, and make Back easy to find.
- [x] Keep both SKAO entries easy to discover and the migration result accurate.

Independent of PORT-021 through existing app and route contracts. PORT-023 owns verification.

Tester baseline on the working tree based on d298deb

`npm test -- tests/component/ProjectsApp.test.tsx tests/component/WorkApp.test.tsx` failed 1 and passed 15. The Work outline failed. The Projects changes were already present, so this run cannot establish a failing baseline for Projects.

Product Owner decision — accepted for local use based on implementation review and [independent verification](PORT-023-redesign-verification.md). Firefox and Linux visual verification remain open. This decision does not cover release.
