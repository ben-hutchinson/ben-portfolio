# Portfolio OS Design Specification

Date: 2026-08-11

Status: Approved visual and interaction direction

## 1. Design Summary

The portfolio is a modern operating-system interface built from semantic web content.

The operating system is the primary visual language. It is not a replica of a real desktop environment and not a wrapper around a conventional portfolio page. The Desktop, windows, five applications, identity bar, dock, and Micro terminal form one coherent product.

Career is a distinct application inside that system. It opens maximized on desktop with the menu and dock still visible. Its kinetic colour and typography are allowed to be more expressive than the desktop because it represents movement over time.

## 2. Design Principles

### Tactile, not ornamental

Controls should look operable and respond with clear state changes. Hard shadows, borders, focus, and movement create tactility.

### Bounded complexity

The shell can support overlapping windows, but the default composition is intentional. Opening an application should reduce chaos, not add to it.

### Content before simulation

The desktop metaphor must not simulate unnecessary computer behaviour. There is no boot screen, filesystem puzzle, fake network delay, or hidden directory required to find content.

### Applications have distinct jobs

Each application owns one content domain and one interaction pattern.

### Mobile is a translation

Narrow layouts keep the application model but replace overlapping drag surfaces with one clear active view.

## 3. Visual Tokens

### Core palette

| Token | Value | Use |
| --- | --- | --- |
| Black | #000000 | Text, borders and hard shadows |
| Off-White | #FFFDF5 | Windows, menu and dock |
| Bold Yellow | #FFD23F | Active application and selection |
| Coral Pink | #FF6B6B | Secondary accent |
| Sky Blue | #74B9FF | Supporting artwork |
| Soft Green | #88D498 | Success |
| Orange | #FFA552 | Primary actions |
| Lavender | #B8A9FA | Desktop wallpaper |

Use the [canonical palette](https://neubrutalism.com/) with black foregrounds on flat fills. Keep original media colours intact. Use one dominant fill per Career stage and distinguish the selected year by shape as well as colour.

### Borders and shadows

Use 3px window frames, 2px control outlines and thin row dividers. Give the focused window a stronger hard black shadow than background windows. Pressing a button moves it towards its shadow. Avoid diffuse elevation.

### Radius

- OS shell: 12 to 16 pixels
- Windows: 0 to 4 pixels
- Dock controls: 4 pixels
- Pills: reserved for compact status or year controls

## 4. Typography

Use the bundled Inter variable family for headlines, controls and prose. Give the name and result a 900 weight, about 1.02 line height and roughly −0.04em tracking. Use 26–40px for project titles and 16–18px body text with about 1.5 line height. Reserve 12–13px system mono for file labels, metadata and commands. Career years may scale beyond headline sizes.

## 5. Shell Anatomy

The desktop shell contains:

1. Menu bar
2. Work area
3. Desktop shortcuts
4. Initial About and Command windows
5. Application layer
6. Dock

### Menu bar

The menu bar remains at the top of the shell. Share the stepped square spiral between menu and favicon. Version the SVG favicon URL to refresh cached icons. Include a matching PNG fallback under the GitHub Pages base path. Use a sharply outlined, high-contrast custom cursor for fine pointers with native fallbacks. Preserve meaningful text, zoom and drag affordances.

The menu shows the bismuth crystal mark, Ben Hutchinson and Manchester, UK. Always include Download CV in the header. Hide the location on phones.

### Dock

The dock remains visible at the bottom of the shell on desktop.

Required items:

- About
- Work
- Career
- Projects
- Contact

Utility actions:

- Command on desktop to focus, restore or reopen the terminal
- GitHub
- LinkedIn

About returns to `#desktop`. The dock provides a predictable recovery path when windows overlap or an application is closed. Use a labelled icon for each app. Distinguish the focused app with yellow and a non-colour cue. Show open and minimised states. On phones retain compact app switching and CV access, with social links in Contact.

### Desktop shortcuts

Desktop shortcuts provide a secondary path to About, Work, Career, Projects and Contact. Use the same recognisable app silhouettes in shortcut tiles, the dock and title bars.

### Default composition

On desktop, float About and Command on the default route. Place Command at the bottom right, clear of the dock. Keep all five shortcuts and both title bars reachable. On compact screens, use one About window with the terminal in flow beneath it. Keep the CV link in the header. Keep dragging optional and honour direct app and detail routes.

## 6. Window System

### Window anatomy

Each window has:

- Accessible application title
- Title bar
- Traffic-light-style controls
- Bounded content region
- Strong border and hard shadow

The traffic controls borrow the general idea of close, minimize, and maximize without copying a specific operating system.

### Window behaviour

- Pointer dragging uses the title bar.
- Focusing a window raises its stack order.
- Closing hides the window but preserves a dock route.
- Minimizing returns it to the dock.
- All desktop windows share pointer and keyboard resize controls. Keep the control labelled and visibly focusable. Arrow keys adjust size when the resize control has focus.
- Work, Career, Projects and Contact launch maximized on desktop, whether opened through the shell, a command or a direct route.
- Maximize any window edge to edge, including About and Command. Leave no wallpaper gutter between the window and the menu, dock or viewport edges.
- Restore the preceding floating bounds. For a first launch in maximized mode, use sensible default floating bounds. Revalidate the size and position when the viewport changes.
- Escape exits a maximized application when focus is inside it.
- Reset Layout restores the intentional default positions.

Window movement is an enhancement. Keyboard users can focus, open, close, minimize, maximize, and reset without repositioning windows.

### Position constraints

- At least the full title bar remains recoverable.
- Windows cannot be permanently moved outside the shell.
- Shell resize revalidates positions and dimensions.
- Arbitrary positions do not persist across breakpoints.
- Layout persistence is omitted from the initial release.

### Semantics

Non-modal desktop windows are labelled sections, not modal dialogs. A maximized application remains part of the page shell and does not trap focus unless it presents a true modal subtask.

## 7. Career.app

Career.app is the signature application.

### Launch behaviour

Career can open from:

- Dock
- Desktop shortcut
- Micro terminal
- Direct #career hash

The application opens maximized on desktop. Visitors can restore, resize, minimize or close it.

### Layout

Title bar:

- Window controls
- Path label such as ~/portfolio/Career.app
- Scrub Mode state

Main content:

- Stage number and role label
- Dominant year
- Large outcome-led headline
- Evidence card
- Supporting description

Bottom controls:

- Stage count
- Native range input
- Direct year buttons

### Interaction

Changing stage transforms:

- Background colour
- Geometric colour field
- Year
- Role label
- Headline
- Evidence
- Description

The stage change should snap with brief, intentional motion. Use opacity, small translation, and colour interpolation. Do not scroll-jack the overall page.

### Career stages

#### 2022

- Role: Technology Graduate
- Headline: Learning to operate production systems
- Evidence theme: Build. Observe. Improve.

#### 2024

- Role: Distinction project or observability work
- Headline: Turning evidence into better reliability
- Evidence theme: Measure. Signal. Respond.

#### 2025

- Role: Associate Software Engineer
- Headline: Owning delivery across changing stacks
- Evidence theme: Adapt. Ship. Support.

#### Now

- Role: SKAO platform tooling
- Headline: Building paved roads for engineering teams
- Evidence: 50+ repositories. Four minutes saved per build.

Final production wording must come from the canonical career data file.

## 8. Other Applications

### About

About presents:

- Concise identity and positioning
- Location
- Working style
- Platform-engineering direction and availability for DevOps roles
- A short line about Ben’s interests

Keep About content text-only, with no links, calls to action, featured studies or previews. Standard window controls belong to the shell.

### Work

SKA Dashboard Tool follows Python Dependency Migration and SKAO Software Catalogue as the third professional case study. Use consistent heading sizes, spacing, actions and Back navigation across all three entries. Remove featured labels and special migration treatments. In the dashboard detail, explain Ben’s leadership, sole architecture and development work, demonstrations, stakeholder liaison and deployment.

Work is a typed `workItems` catalogue with reusable detail and stable `#work/<work-id>` hashes, including `#work/uv-ruff-migration`. Its detail foregrounds Problem, ownership, approach, rollout, outcome, result, and public-detail boundaries; it has no Work technologies, technology pills, or inventory.

Use diagrams only when they can be truthful without exposing confidential details.

### Projects

Show one featured TRIVIALISE! preview and aligned rows for the rest of the typed catalogue. Keep titles, summaries and actions in consistent columns. Stack content on narrow screens. Preserve natural image proportions, keyboard-accessible full-size media, captioned video and distinct case-study evidence. Keep exact project hashes, Back navigation and independent media failure recovery.

### Contact

Contact is deliberately simple. It surfaces direct external actions with obvious labels and does not mimic an email client.

### Micro terminal

Command uses the shared desktop window controls and can be moved, resized, maximized, restored, minimized or closed. Its dock utility remains available after close. Compact layouts keep the inline terminal and five-app dock. Show help as soon as Desktop opens, without stealing focus or opening a phone keyboard. Supported commands include

- help
- about
- work
- career
- projects
- project followed by a known project identifier
- contact
- cv
- reset
- clear

Unknown commands return a helpful suggestion. Commands dispatch the same application actions used by the visible UI.

Pair each example command with a brief description of what it does. Keep these hints visible inline without hover, directional arrows or button styling. Use plain text and code formatting. Autocomplete matches remain interactive by keyboard and pointer. Keep visible focus, Tab exit and allow-listed commands for app names, projects and Work details. Avoid accidental execution during IME composition and announce the latest result politely.

Keep help, choices and results in the terminal layout. Do not use a floating list or popup. Reserve sufficient space for the input and keep long choices readable with wrapping or scrolling. On compact screens, place the open terminal in normal flow after About. Keep the profile, dock and focused controls reachable without overlap.

## 9. Responsive Behaviour

### Desktop from 1000 pixels with a fine pointer

- Full menu bar
- About and Command open as floating windows initially.
- Dragging enabled
- Dock spans the bottom edge
- Career uses two-column content

### Compact tablet from 768 to 999 pixels or a coarse pointer

- A single active app, initially About
- The identity bar remains compact
- Dock remains primary
- Use the dock to switch applications without dragging
- Career evidence card reduces in size

### Mobile: below 768 pixels

- One active application at a time
- No required window dragging
- Applications fill the work area
- Dock becomes a compact application switcher
- Show help in the open terminal outside About. Keep the CV link in the header.
- Menu identity remains secondary
- Desktop shortcuts may be omitted
- Career uses a single content column
- Range input remains, with year buttons above or below
- Body content uses normal document scrolling

Mobile must feel like Ben OS, not like a squeezed desktop screenshot.

## 10. Motion

Use Motion for React through LazyMotion for:

- Application open and close
- Minimize and maximize
- Window focus feedback
- Career content transitions
- Dock activation
- Project-detail transitions

Use CSS for:

- Hover states
- Focus states
- Small control presses
- Colour tokens

Do not use:

- Continuous parallax
- Background particle loops
- Mouse-following effects
- Page-wide scroll hijacking
- Artificial loading
- Autoplay audio

## 11. Accessibility

### Keyboard

- Skip link enters primary portfolio content.
- Dock controls use ordinary buttons or links.
- Tab order follows application and content order, not visual z-index.
- Window title bars are not the only focus target.
- Career range supports arrow keys.
- Year buttons provide direct alternatives.
- Escape exits maximized applications.
- Reset Layout is keyboard accessible.

### Screen readers

- Shell, desktop, navigation, and applications have clear labels.
- Application state changes are announced sparingly.
- Window position is not announced because it is not meaningful content.
- Decorative desktop pattern is hidden.
- Project and career content exists as text in the document.

### Reduced motion

- Open and close become immediate visibility changes.
- Career stage content changes without spatial travel.
- Colour changes may remain if contrast is maintained.
- No essential cue depends on motion.

### Contrast and targets

- All production tokens must pass WCAG AA for their intended text size.
- Focus indicators must be visible on lavender, yellow, orange, blue, and paper surfaces.
- Interactive targets should be at least 44 by 44 CSS pixels where practical.

## 12. Application Architecture

Recommended composition:

PortfolioRoot
  PortfolioShell
    MenuBar
    Desktop
      DesktopShortcuts
      WindowLayer
        ApplicationWindow
        CommandWindow (desktop)
      MicroTerminal (compact home)
    Dock
    LiveRegion

ApplicationWindow renders one of:

- AboutApp
- WorkApp
- CareerApp
- ProjectsApp
- ProjectDetailApp
- ContactApp

### State

Use one reducer for:

- Active application
- Open applications
- Focused window
- Minimized windows
- Maximized window
- Desktop floating positions and sizes for each window, retained across maximize and restore
- Active career stage
- Active project
- activeWorkId

Do not distribute shell state across unrelated local hooks.

### URL state

Map supported hashes to application state:

- #desktop
- #work
- #work/<work-id>
- #work/uv-ruff-migration
- #work/skao-software-catalogue
- #work/ska-dashboard-tool
- #career
- #projects
- #projects/pokeleximon
- #projects/safelog
- #projects/trivialise
- #projects/taskmon
- #projects/annot8
- #projects/contour
- #projects/retropie-console-hub
- #projects/jotter
- #contact

Unknown hashes fall back to Desktop and may show a non-blocking message.

### Data

Keep professional content in typed data modules:

- profile
- careerStages
- workItems
- projects
- externalLinks
- commandRegistry

Components render these models. They do not own canonical copy.

## 13. Error Handling

- Unknown command: show help and closest supported commands.
- Unknown hash: return to Desktop without a blank screen.
- Missing project image: retain title, summary, and links with a designed fallback surface.
- Invalid window position: reset that window to its default.
- Local-storage failure: continue with in-memory defaults.
- Motion-library failure or disabled JavaScript animation: content remains present and usable.

## 14. Performance and Delivery

- Use no WebGL engine in the approved initial design.
- Lazy-load non-default applications where it reduces initial JavaScript.
- Keep About in the initial bundle.
- Prefer system or self-hosted subset fonts.
- Optimise project screenshots to AVIF or WebP with useful fallbacks.
- Use import.meta.env.BASE_URL for public asset paths.
- Keep all core content in the build.
- Preserve GitHub Pages project base path /ben-portfolio/.

## 15. Visual Acceptance Checklist

- The first view unmistakably reads as a designed operating system.
- The interface does not copy a specific commercial OS.
- Lavender, paper, ink, orange, and yellow dominate the shell.
- Hard shadows and crisp borders create tactility.
- Body copy is comfortably readable at production scale.
- Desktop opens About and Command. Compact layouts open About with the terminal inline.
- Career.app feels bolder while remaining part of the same product.
- About contains no links or promotions. The Work catalogue treats all three professional studies equally.
- Mobile uses the application metaphor without overlapping chaos.
- No legacy pixel-game or command-centre styling remains.
