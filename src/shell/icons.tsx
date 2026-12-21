import type { SVGProps } from 'react'

/** Original line icons, 24×24, drawn with currentColor. Add one by adding a path. */
const paths = {
  home: 'M3 11.5 12 4l9 7.5M6 9.5V20h12V9.5M10 20v-6h4v6',
  crosshair: 'M12 2v5M12 17v5M2 12h5M17 12h5M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8Z',
  manual: 'M4 4h7a2 2 0 0 1 2 2v14a2 2 0 0 0-2-2H4ZM20 4h-5a2 2 0 0 0-2 2v14a2 2 0 0 1 2-2h5Z',
  drills: 'M7 3h12v14H7ZM4 6v15h12',
  briefing: 'M5 21V4M5 4h12l-2 4 2 4H5',
  soundOn: 'M4 9h4l5-4v14l-5-4H4ZM16 9a4 4 0 0 1 0 6M18.5 6.5a8 8 0 0 1 0 11',
  soundOff: 'M4 9h4l5-4v14l-5-4H4ZM17 9l5 6M22 9l-5 6',
  lock: 'M6 11h12v10H6ZM8.5 11V8a3.5 3.5 0 0 1 7 0v3',
  check: 'M4 12.5 9.5 18 20 6',
  radar: 'M12 12 19 5M12 3a9 9 0 1 0 9 9M12 7a5 5 0 1 0 5 5',
  dossier: 'M5 3h10l4 4v14H5ZM9 12h6M9 16h6M9 8h2',
  clock: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18ZM12 7v5l3 2',
  agents: 'M8 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6ZM16 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6ZM2 20c0-3 3-5 6-5s6 2 6 5M14 15.5c3-.5 8 .5 8 4.5',
  signal: 'M3 12h4l3-7 4 14 3-7h4',
  chip: 'M7 7h10v10H7ZM10 3v4M14 3v4M10 17v4M14 17v4M3 10h4M3 14h4M17 10h4M17 14h4',
  widget: 'M4 4h7v7H4ZM13 4h7v7h-7ZM4 13h7v7H4ZM13 13h7v7h-7Z',
  tablet: 'M5 3h14v18H5ZM10 18h4M15 7l-6 6',
  rocket: 'M12 3c4 2 6 6 5 11l-2 3H9l-2-3C6 9 8 5 12 3ZM12 9a1.5 1.5 0 1 0 0 3 1.5 1.5 0 0 0 0-3ZM9 17l-2 4M15 17l2 4',
  back: 'M15 5 8 12l7 7',
  next: 'M9 5l7 7-7 7',
  index: 'M4 6h16M4 12h16M4 18h16',
  glyph: 'M9 4H7.5A2.5 2.5 0 0 0 5 6.5V9l-2 3 2 3v2.5A2.5 2.5 0 0 0 7.5 20H9M15 4h1.5A2.5 2.5 0 0 1 19 6.5V9l2 3-2 3v2.5a2.5 2.5 0 0 1-2.5 2.5H15',
  question: 'M9 9a3 3 0 1 1 4.2 2.75c-.7.32-1.2 1-1.2 1.77V15M12 18.5v1',
  cube: 'M12 3 20 7.5v9L12 21l-8-4.5v-9ZM12 12l8-4.5M12 12v9M12 12 4 7.5',
  branch: 'M6 4v16M18 4v4a4 4 0 0 1-4 4H6',
  bolt: 'M13 2 4 14h7l-1 8 9-12h-7Z',
  cycle: 'M20 12a8 8 0 0 1-14.3 4.9M4 12a8 8 0 0 1 14.3-4.9M18.5 3v4h-4M5.5 21v-4h4',
  layout: 'M4 4h16v16H4ZM4 10h16M10 10v10',
  shield: 'M12 3 20 6v6c0 5-4 8-8 9-4-1-8-4-8-9V6Z',
  target: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18ZM12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8ZM12 11.5v1',
  retry: 'M4 12a8 8 0 1 0 2.3-5.7M4 4v4h4',
  flip: 'M4 8h13l-3-3M20 16H7l3 3',
  shuffle: 'M3 7h4l10 10h4M3 17h4l3-3M14 10l3-3h4M18 4l3 3-3 3M18 14l3 3-3 3',
  close: 'M5 5l14 14M19 5 5 19',
  deck: 'M8 3h12v15H8ZM5 6v15h12',
} as const

export type IconName = keyof typeof paths

export function Icon({ name, size = 22, ...rest }: { name: IconName; size?: number } & SVGProps<SVGSVGElement>) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.6}
      strokeLinecap="square"
      strokeLinejoin="miter"
      aria-hidden
      {...rest}
    >
      <path d={paths[name]} />
    </svg>
  )
}
