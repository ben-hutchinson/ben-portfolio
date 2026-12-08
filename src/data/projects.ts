import type { Project, ProjectId } from './models';

export const projects = [
  {
    id: 'trivialise',
    kind: 'personal',
    category: 'Featured build',
    title: 'TRIVIALISE!',
    repositoryPending: true,
    blurb:
      'An online trivia board game where knowledge earns movement, branching routes create choices, and tactical cards add chaos. A shared display and private phone controllers connect to authoritative realtime rooms, with reconnect recovery and deterministic game rules.',
    image: 'assets/ui/project-trivialise.webp',
    tags: ['React', 'TypeScript', 'PixiJS', 'Cloudflare Durable Objects', 'WebSockets'],
    links: [],
    trailer: {
      src: 'assets/video/trivialise-trailer.mp4',
      poster: 'assets/ui/project-trivialise-trailer-poster.webp',
      captions: 'assets/video/trivialise-trailer.en.vtt',
      description:
        'Upbeat instrumental music accompanies this 20-second animated trailer. “Trivia was too calm” appears on purple, followed by the TRIVIALISE! logo and three mascot tokens. “Pick your question” introduces easy, medium and hard offers worth one, three and five spaces. Under “Trivia earns progress,” a token hops along a branching board. “Everyone else · buzz now” leads into “Steal!” and four buzzer symbols. A Double Draw card flips into view beside “One card can change the story.” The trailer ends with the logo and “Tension. Answer. Reveal. Hop. Chaos.”',
    },
  },
  {
    id: 'pokeleximon',
    repositoryUrl: 'https://github.com/ben-hutchinson/pokeleximon',
    kind: 'personal',
    category: 'Full-stack puzzle app',
    title: 'Pokeleximon Daily',
    blurb:
      'Pokeleximon is a full-stack daily puzzle app for Pokemon fans, with crosswords, cryptic clues, and Connections-style games. Built with React, TypeScript, Vite, FastAPI, PostgreSQL, Redis, and Docker, it includes custom puzzle-generation pipelines, publishing workflows, admin tooling, and player analytics.',
    image: 'assets/ui/project-pokeleximon.webp',
    tags: ['React', 'FastAPI', 'PostgreSQL', 'Redis', 'Docker'],
    links: [{ label: 'Overview', href: 'https://github.com/ben-hutchinson/pokeleximon' }],
  },
  {
    id: 'safelog',
    repositoryUrl: 'https://github.com/ben-hutchinson/safelog',
    kind: 'personal',
    category: 'Focused utility',
    title: 'Safelog',
    blurb:
      'Privacy-first log analysis for developers. Detect, redact, and analyze logs locally so you can debug without leaking sensitive data.',
    image: 'assets/ui/project-safelog.webp',
    tags: ['Python', 'CLI', 'Privacy', 'Log Analysis'],
    links: [{ label: 'GitHub', href: 'https://github.com/ben-hutchinson/safelog' }],
  },
  {
    id: 'taskmon',
    repositoryUrl: 'https://github.com/ben-hutchinson/taskmon',
    kind: 'personal',
    category: 'Mini project',
    title: 'Taskmon',
    blurb:
      'A small habit tracker that turns everyday tasks into Pokémon encounters. An installable React and TypeScript PWA with offline play, local IndexedDB saves, catching and Pokédex progression.',
    image: 'assets/ui/project-taskmon.webp',
    tags: ['React', 'TypeScript', 'PWA', 'IndexedDB'],
    links: [{ label: 'Live app', href: 'https://taskmon.pages.dev' }],
  },
  {
    id: 'annot8',
    kind: 'personal',
    category: 'Working prototype / 5 November 2026',
    title: 'annot8',
    repositoryPending: true,
    blurb: "I didn't like the terminal text editors out there....so I built my own",
    image: 'assets/ui/project-annot8.svg',
    tags: ['Python', 'Textual', 'Rich', 'Git', 'HTML / CSS / JavaScript', 'Cloudflare Pages'],
    links: [{ label: 'Live documentation', href: 'https://annot8.pages.dev/' }],
  },
  {
    id: 'contour',
    kind: 'personal',
    category: 'Custom watch face',
    title: 'Contour',
    blurb:
      'I couldn’t find a free Connect IQ watch face that put the stats I cared about at a glance, so I built and sideloaded one for my Garmin Instinct 2 Solar Tactical Edition. Contour shows the time, date, steps, daily distance, battery, stress, and vigorous minutes on a 176 × 176 monochrome display, with custom bitmap lettering and topographic artwork. I tested it in Garmin’s simulator, where the face redraws just the seconds between minute-by-minute data refreshes.',
    image: 'assets/ui/project-contour.png',
    imageAlt: 'Contour running in the Garmin Instinct 2 simulator, showing a five-digit step count, local activity metrics, and topographic artwork',
    tags: ['Monkey C', 'Garmin Connect IQ SDK', 'Device simulator'],
    links: [],
  },
  {
    id: 'retropie-console-hub',
    kind: 'personal',
    category: 'EmulationStation theme',
    title: 'RetroPie Console Hub',
    blurb:
      'I built a controller-friendly, 8-bit interface for EmulationStation on my Raspberry Pi 3. It makes my emulated game library easier to browse from the sofa, with original pixel art, clearer selection, and room for cover art, descriptions, release years, and genres. I also built an optional catalogue for my physical N64, GameCube, and Wii games, with onscreen setup instructions. Python tools package the theme and support configuration backups and rollback.',
    image: 'assets/ui/project-retropie-console-hub.png',
    imageAlt: 'RetroPie Console Hub layout preview showing an 8-bit game list beside cover art and game details',
    imageCaption: 'Layout preview with sample game data.',
    tags: ['RetroPie', 'EmulationStation', 'Raspberry Pi', 'Python'],
    links: [],
  },
  {
    id: 'jotter',
    kind: 'personal',
    category: 'Native macOS app',
    title: 'Jotter',
    blurb:
      'I built Jotter because I wanted a focused place to write and format notes on my Mac without a subscription or uploading sensitive material. It’s a native, local-only app with rich-text editing, nested folders, and search. I can attach an existing meeting transcript to a note, and library search includes the transcript text so I can find a discussion alongside my own notes.',
    image: 'assets/ui/project-jotter-native.jpg',
    imageAlt: 'Native Jotter in the Space theme, with meeting notes and a timestamped transcript open side by side',
    imageCaption: 'Jotter on macOS with a sample meeting transcript open.',
    tags: ['Swift', 'SwiftUI', 'AppKit'],
    links: [],
    nextSteps: 'I plan to build a Dot-inspired AI assistant to help recall details from past notes and follow up on action items.',
  },
] as const satisfies readonly Project[];

export const projectIds: readonly ProjectId[] = projects.map(({ id }) => id);

export function isProjectId(value: string): value is ProjectId {
  return projectIds.some((id) => id === value);
}
