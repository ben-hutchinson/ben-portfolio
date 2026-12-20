# PORT-028 — Manage windows consistently on desktop

Status: ACCEPTED (local implementation only)

[PRD §§7, 9–11](../PRD.md) · [DESIGN §§5–7, 9, 11–12, 15](../DESIGN.md)

Visitors can arrange desktop windows, focus on an application and recover their previous layout. Mobile retains its existing single-app navigation.

Update shared window geometry, shell state, window controls, desktop launchers, Command placement, favicon links and relevant checks. Preserve typed routes, portfolio content, terminal hints, autocomplete and the shared header CV. No new application or persistent layout storage.

- [x] Desktop starts with floating About and Command windows. Command opens at bottom right and can be moved, closed and reopened from its dock utility.
- [x] Resize every floating desktop window with a pointer or keyboard. Keep controls reachable after viewport changes.
- [x] Maximize each window edge to edge below the menu and above the dock. Restore the previous floating position and dimensions within the current workspace.
- [x] Work, Career, Projects and Contact launch maximized on desktop. All five primary apps have desktop shortcuts, including Projects and Contact.
- [x] Compact home keeps the terminal inline with passive hints. The mobile dock has five applications and no extra Command control.
- [x] Version the bismuth SVG favicon URL and ship a matching PNG fallback. Verify both under the static hosting base path.

## Decision log

The user’s desktop correction supersedes earlier About-only desktop defaults and the fixed terminal treatment. Command remains a utility. Its desktop window shares the same interaction model as the five application windows. Mobile retains the earlier inline layout.

Switching away from a maximized Work, Career, Projects or Contact window minimizes it to the dock. This prevents an unexpected floating window from appearing behind the next application. The rule excludes About and Command.

## Local acceptance

The Product Owner reviewed the window controls, switching logic and generated favicon references. The built page references both the versioned SVG and PNG under `/ben-portfolio/`, and both assets are present.

On the working tree based on 3efa494, the final `npm run test:coverage` log showed 326 passing tests across 24 files. Coverage reached 97.7% statements, 92.69% branches, 98.56% functions and 99.25% lines. The nonvisual browser run recorded 82 passes and 202 skips. The coordinator confirmed four passing Darwin visual checks, successful build, lint and bundle checks, and manual inspection including smaller desktops. Browser verification covered desktop and mobile Command behaviour, maximizing and restoring windows, and both keyboard and pointer resizing.

Local implementation accepted. Linux visual verification remains pending in CI. This decision does not authorise release.
