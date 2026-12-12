import type { SVGProps } from 'react';

const PATHS = {
  check: <path d="M5 12.5l4.2 4.2L19 7" />,
  close: <path d="M6 6l12 12M18 6L6 18" />,
  search: (
    <>
      <circle cx="11" cy="11" r="6.5" />
      <path d="M16 16l4.5 4.5" />
    </>
  ),
  cart: (
    <>
      <path d="M3 4h2.2l2.1 11.2a1.6 1.6 0 0 0 1.6 1.3h8.4a1.6 1.6 0 0 0 1.6-1.2L21 8H6.1" />
      <circle cx="9.5" cy="20" r="1.2" />
      <circle cx="17" cy="20" r="1.2" />
    </>
  ),
  menu: <path d="M4 7h16M4 12h16M4 17h10" />,
  user: (
    <>
      <circle cx="12" cy="8.2" r="3.7" />
      <path d="M4.8 20a7.2 7.2 0 0 1 14.4 0" />
    </>
  ),
  logout: <path d="M10 4.5H6.5A1.5 1.5 0 0 0 5 6v12a1.5 1.5 0 0 0 1.5 1.5H10M14.5 8l4 4-4 4M18.5 12H10" />,
  phone: (
    <path d="M6.6 3.5h2.6l1.4 4-2 1.3a11.5 11.5 0 0 0 6.6 6.6l1.3-2 4 1.4v2.6A2.1 2.1 0 0 1 18.4 19.5 15.9 15.9 0 0 1 4.5 5.6 2.1 2.1 0 0 1 6.6 3.5z" />
  ),
  instagram: (
    <>
      <rect x="3.5" y="3.5" width="17" height="17" rx="4.8" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.2" cy="6.8" r="0.6" fill="currentColor" />
    </>
  ),
  arrowRight: <path d="M4 12h15m-6-6l6 6-6 6" />,
  arrowLeft: <path d="M20 12H5m6-6l-6 6 6 6" />,
  plus: <path d="M12 5v14M5 12h14" />,
  minus: <path d="M5 12h14" />,
  trash: <path d="M4.5 7h15M10 11v6M14 11v6M6.5 7l.9 11.2A2 2 0 0 0 9.4 20h5.2a2 2 0 0 0 2-1.8L17.5 7M9 7V4.8h6V7" />,
  grain: (
    <>
      <path d="M12 21V8" />
      <path d="M12 8c0-2.6 1.3-4.4 3-5-.1 2.6-1.3 4.4-3 5zM12 8c0-2.6-1.3-4.4-3-5 .1 2.6 1.3 4.4 3 5z" />
      <path d="M12 13c1.8-2 3.6-2.6 5.5-2.3-.6 2-2.7 3-5.5 2.3zM12 13c-1.8-2-3.6-2.6-5.5-2.3.6 2 2.7 3 5.5 2.3zM12 17.5c1.8-2 3.6-2.6 5.5-2.3-.6 2-2.7 3-5.5 2.3zM12 17.5c-1.8-2-3.6-2.6-5.5-2.3.6 2 2.7 3 5.5 2.3z" />
    </>
  ),
  flavor: (
    <>
      <circle cx="12" cy="12" r="8" />
      <circle cx="9" cy="10" r="1.2" />
      <circle cx="14.5" cy="9" r="1" />
      <circle cx="13" cy="14.5" r="1.3" />
      <circle cx="8.8" cy="14.6" r="0.8" />
    </>
  ),
  shield: (
    <>
      <path d="M12 3l7.5 3v5.4c0 4.6-3.1 8.4-7.5 9.6-4.4-1.2-7.5-5-7.5-9.6V6z" />
      <path d="M8.6 12.2l2.4 2.4 4.5-4.6" />
    </>
  ),
  people: (
    <>
      <circle cx="12" cy="8" r="3" />
      <path d="M6.5 19.5c.4-3.2 2.6-5.2 5.5-5.2s5.1 2 5.5 5.2" />
      <circle cx="5.2" cy="9.8" r="2" />
      <circle cx="18.8" cy="9.8" r="2" />
      <path d="M2.5 18c.2-2 1.2-3.3 2.8-3.6M21.5 18c-.2-2-1.2-3.3-2.8-3.6" />
    </>
  ),
  leaf: (
    <>
      <path d="M5 19c0-8 5-13.5 15-14-.2 9.8-5.8 15-14 14z" />
      <path d="M5 19c3.5-4.5 6.5-7.5 10-9.5" />
    </>
  ),
  fire: <path d="M12 21c-3.9 0-6.5-2.6-6.5-6.1 0-3.4 2.6-5.3 3.6-8.4 1.5 1.3 2 2.8 2 4.2 1.3-1.2 2.3-3.4 2.1-6.7 3.4 2.3 5.3 6.2 5.3 10.4 0 3.7-2.6 6.6-6.5 6.6z" />,
  smoke: <path d="M8 20c-2-2.4 2-4.2 0-6.6s2-4.2 0-6.6M12.5 20c-2-2.4 2-4.2 0-6.6s2-4.2 0-6.6M17 20c-2-2.4 2-4.2 0-6.6s2-4.2 0-6.6" />,
  bowl: (
    <>
      <path d="M3.5 11.5h17a8.5 8.5 0 0 1-17 0z" />
      <path d="M9 8.5c0-1.4 1.2-2.5 3-2.5s3 1.1 3 2.5M12 6V4" />
    </>
  ),
  thumb: <path d="M7.5 10.5V20h-3v-9.5zM7.5 10.5l3.6-6.5c1.6.2 2.3 1.3 2 2.9l-.6 2.8h5.7a1.8 1.8 0 0 1 1.7 2.2l-1.6 6.6a2.4 2.4 0 0 1-2.3 1.5H7.5" />,
  globe: (
    <>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M3.5 12h17M12 3.5c2.4 2.4 3.5 5.2 3.5 8.5s-1.1 6.1-3.5 8.5c-2.4-2.4-3.5-5.2-3.5-8.5s1.1-6.1 3.5-8.5z" />
    </>
  ),
  truck: (
    <>
      <path d="M2.5 6h11v10h-11zM13.5 9.5h4l3 3.3V16h-7" />
      <circle cx="6.5" cy="17.5" r="1.7" />
      <circle cx="17" cy="17.5" r="1.7" />
    </>
  ),
  store: (
    <>
      <path d="M4 9.5V20h16V9.5" />
      <path d="M3 9.5L5 4h14l2 5.5c0 1.4-1.1 2.4-2.5 2.4S16 10.9 16 9.5c0 1.4-1.1 2.4-2.5 2.4S11 10.9 11 9.5c0 1.4-1.1 2.4-2.5 2.4S6 10.9 6 9.5c0 1.4-1.1 2.4-2.5 2.4" />
      <path d="M10 20v-5h4v5" />
    </>
  ),
  basket: (
    <>
      <path d="M3 10h18l-1.8 9.2a1.6 1.6 0 0 1-1.6 1.3H6.4a1.6 1.6 0 0 1-1.6-1.3z" />
      <path d="M7.5 10L11 4M16.5 10L13 4M9 14v3M12 14v3M15 14v3" />
    </>
  ),
  box: (
    <>
      <path d="M12 3l8.5 4.5v9L12 21l-8.5-4.5v-9z" />
      <path d="M3.5 7.5L12 12l8.5-4.5M12 12v9M7.8 5.2l8.5 4.6" />
    </>
  ),
  copy: (
    <>
      <rect x="8.5" y="8.5" width="11" height="11" rx="2" />
      <path d="M15.5 8.5V6.5a2 2 0 0 0-2-2h-7a2 2 0 0 0-2 2v7a2 2 0 0 0 2 2h2" />
    </>
  ),
  download: <path d="M12 4v11m-5-5l5 5 5-5M5 19.5h14" />,
  tv: (
    <>
      <rect x="3" y="7" width="18" height="12" rx="2" />
      <path d="M8.5 3l3.5 4 3.5-4" />
    </>
  ),
  chevronDown: <path d="M6 9.5l6 6 6-6" />,
  alert: (
    <>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M12 7.5v5.5M12 16.2v.3" />
    </>
  ),
  sparkle: <path d="M12 3c.6 4.6 2.4 6.4 7 7-4.6.6-6.4 2.4-7 7-.6-4.6-2.4-6.4-7-7 4.6-.6 6.4-2.4 7-7z" />,
  milk: (
    <>
      <path d="M9 3h6v3l2 3v11a1.5 1.5 0 0 1-1.5 1.5h-7A1.5 1.5 0 0 1 7 20V9l2-3z" />
      <path d="M7 12h10" />
    </>
  ),
  icecream: (
    <>
      <path d="M8 11l4 10 4-10" />
      <path d="M7.2 11a4.8 4.8 0 1 1 9.6 0z" />
    </>
  ),
  yogurt: (
    <>
      <path d="M5 9h14l-1.6 10.4a1.8 1.8 0 0 1-1.8 1.6H8.4a1.8 1.8 0 0 1-1.8-1.6z" />
      <path d="M8 9c.5-2.3 2-3.5 4-3.5s3.5 1.2 4 3.5M5.8 13.5h12.4" />
    </>
  ),
} as const;

export type IconName = keyof typeof PATHS;

interface Props extends SVGProps<SVGSVGElement> {
  name: IconName;
  size?: number;
}

export function Icon({ name, size = 22, ...rest }: Props) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.6}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      {...rest}
    >
      {PATHS[name]}
    </svg>
  );
}
