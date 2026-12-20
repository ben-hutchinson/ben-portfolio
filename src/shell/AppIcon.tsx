import type { AppId } from '../data/models';

const artwork = {
  command: <>
    <rect x="2" y="5" width="36" height="30" rx="4" fill="var(--color-ink)" />
    <path d="m9 14 6 6-6 6m11 0h10" stroke="var(--color-green)" strokeWidth="3.5" />
  </>,
  about: <>
    <rect x="2" y="9" width="36" height="28" rx="4" fill="var(--color-paper)" />
    <rect x="15" y="2" width="10" height="10" rx="2" fill="var(--color-coral)" />
    <g fill="var(--color-blue)">
      <circle cx="13" cy="20" r="4" />
      <path d="M6 31a7 7 0 0 1 14 0Z" />
    </g>
    <path d="M24 18h9m-9 6h9m-9 6h6" />
  </>,
  work: <>
    <rect x="12" y="3" width="16" height="14" rx="4" fill="var(--color-yellow)" />
    <path d="M17 12V8h6v4" />
    <rect x="2" y="10" width="36" height="26" rx="4" fill="var(--color-orange)" />
    <path d="M2 17q0 6 6 6h24q6 0 6-6" />
    <rect x="16" y="20" width="8" height="7" rx="1" fill="var(--color-yellow)" />
  </>,
  career: <>
    <path d="M2 36V26h9V16h10V6h17v30Z" fill="var(--color-green)" />
    <path d="M2 26h22V16h10l4-10M11 16h23M17 36V26" />
  </>,
  projects: <g fill="var(--color-coral)">
    <path d="M2 28l18-9 18 9-18 9Z" />
    <path d="M2 20l18-9 18 9-18 9Z" />
    <path d="M2 12l18-9 18 9-18 9Z" />
  </g>,
  contact: <>
    <rect x="2" y="7" width="36" height="26" rx="3" fill="var(--color-blue)" />
    <path d="M4 9l16 13L36 9" />
  </>,
};

export function AppIcon({ appId }: { readonly appId: AppId }) {
  return (
    <svg viewBox="0 0 40 40" width="26" height="26" fill="none" stroke="currentColor"
      strokeWidth="2.6" strokeLinejoin="round" strokeLinecap="round" aria-hidden="true">
      {artwork[appId]}
    </svg>
  );
}
