# PORT-025 — Equal billing for Work and accurate Dashboard ownership

Status: ACCEPTED (local implementation only)

[PRD §§2, 6–9](../PRD.md) · [DESIGN §§5, 8–9, 15](../DESIGN.md)

Visitors can choose a study without a featured recommendation and understand Ben’s responsibilities for SKA Dashboard Tool.

Use the existing typed Work catalogue and shell. Update the initial window state, About, Work catalogue, dashboard detail and relevant verification. Remove the desktop Work preview. Preserve the three detail routes, migration evidence in its own study, the profile and the separate personal Projects catalogue.

- [x] Desktop and mobile open only About by default. About contains profile text without links, featured content or actions.
- [x] Keep app shortcuts on capable screens, the dock, Command and standalone Download CV outside About. Honour existing direct links.
- [x] No Work preview opens on Desktop. The Work catalogue gives all three entries equal treatment.
- [x] Credit Ben as project lead, sole architect and developer of SKA Dashboard Tool. Include demos, stakeholder liaison and deployment without exposing private material.
- [x] Check wide and compact navigation, direct links, keyboard access and Back behaviour.

## Decision log

The user clarified that the default layout opens About alone. This supersedes the interim proposal for a neutral three-entry preview and a compact About link.

This user correction supersedes the earlier migration prominence requirements in PORT-021, PORT-022 and PORT-024 and the original desktop flagship guidance. The migration remains available as an ordinary study. The dashboard description replaces the earlier “helped build” attribution with Ben’s stated responsibilities.

## Local verification and decision

The Tester confirmed that About opens alone and that Work gives all three entries equal treatment. The coordinator reported 318 passing unit and component tests, 74 passing browser checks and a separate successful rerun of eight window checks after a selector correction. Four Darwin visual comparisons passed. Type checking, lint, build and bundle budget checks passed on the working tree based on d298deb.

The Product Owner reviewed the initial state, text-only About component, shared Work entry template and Dashboard ownership statement against the corrected requirements. The Dashboard entry credits Ben with project leadership, stakeholder liaison, architecture, implementation, demos and deployment.

Local implementation accepted. Linux visual baselines still need CI review. The Firefox limitation remains tracked in [PORT-023](PORT-023-redesign-verification.md). This decision does not authorise release.
