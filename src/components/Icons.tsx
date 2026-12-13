/** Inline icons (currentColor), always decorative (aria-hidden). */
import type { ReactNode } from 'react'

type IconProps = { className?: string; size?: number }

function Svg({
  className,
  size = 18,
  children,
  fill = 'none',
  viewBox = '0 0 24 24',
}: IconProps & { children: ReactNode; fill?: string; viewBox?: string }) {
  return (
    <svg
      className={['icon', className].filter(Boolean).join(' ')}
      width={size}
      height={size}
      viewBox={viewBox}
      fill={fill}
      stroke={fill === 'none' ? 'currentColor' : 'none'}
      strokeWidth={fill === 'none' ? 1.8 : undefined}
      strokeLinecap="square"
      strokeLinejoin="miter"
      aria-hidden="true"
      focusable="false"
    >
      {children}
    </svg>
  )
}

export function ArrowRight(p: IconProps) {
  return (
    <Svg {...p}>
      <path d="M4 12h15M13 6l6 6-6 6" />
    </Svg>
  )
}

export function ArrowLeft(p: IconProps) {
  return (
    <Svg {...p}>
      <path d="M20 12H5M11 6l-6 6 6 6" />
    </Svg>
  )
}

export function ArrowUpRight(p: IconProps) {
  return (
    <Svg {...p}>
      <path d="M7 17 17 7M8.5 7H17v8.5" />
    </Svg>
  )
}

export function PlayIcon(p: IconProps) {
  return (
    <Svg {...p} fill="currentColor">
      <path d="M7 4.5v15l13-7.5z" />
    </Svg>
  )
}

export function PauseIcon(p: IconProps) {
  return (
    <Svg {...p} fill="currentColor">
      <path d="M6.5 4.5h4v15h-4zM13.5 4.5h4v15h-4z" />
    </Svg>
  )
}

/** Brand mark: viewfinder corners around a tally dot. */
export function ObsMark({ className, size = 26 }: IconProps) {
  return (
    <svg
      className={className}
      width={size}
      height={size}
      viewBox="0 0 26 26"
      aria-hidden="true"
      focusable="false"
    >
      <path
        d="M1.5 8V1.5H8M18 1.5h6.5V8M24.5 18v6.5H18M8 24.5H1.5V18"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.2"
      />
      <circle className="mark-dot" cx="13" cy="13" r="4.2" fill="var(--live)" />
    </svg>
  )
}

export function CloseIcon(p: IconProps) {
  return (
    <Svg {...p}>
      <path d="m5 5 14 14M19 5 5 19" />
    </Svg>
  )
}

export function ShuffleIcon(p: IconProps) {
  return (
    <Svg {...p}>
      <path d="M16 4h4v4M4 20 20 4M20 16v4h-4M14.5 14.5 20 20M4 4l5 5" />
    </Svg>
  )
}

export function CopyIcon(p: IconProps) {
  return (
    <Svg {...p}>
      <path d="M9 9h11v11H9z" />
      <path d="M5 15H4V4h11v1" />
    </Svg>
  )
}

export function CheckIcon(p: IconProps) {
  return (
    <Svg {...p}>
      <path d="m4.5 12.5 5 5 10-11" />
    </Svg>
  )
}

export function StarIcon(p: IconProps) {
  return (
    <Svg {...p} fill="currentColor">
      <path d="m12 2.8 2.7 6 6.5.6-4.9 4.3 1.5 6.4L12 16.8l-5.8 3.3 1.5-6.4-4.9-4.3 6.5-.6z" />
    </Svg>
  )
}

export function MailIcon(p: IconProps) {
  return (
    <Svg {...p}>
      <path d="M3.5 5.5h17v13h-17z" />
      <path d="m4 6 8 7 8-7" />
    </Svg>
  )
}

/** X (formerly Twitter) mark. */
export function XLogo(p: IconProps) {
  return (
    <Svg {...p} fill="currentColor">
      <path d="M18.9 1.15h3.68l-8.04 9.19L24 22.85h-7.4l-5.8-7.58-6.64 7.58H.47l8.6-9.83L0 1.15h7.6l5.24 6.93zm-1.29 19.5h2.04L6.49 3.24H4.3z" />
    </Svg>
  )
}

export function LinkedInLogo(p: IconProps) {
  return (
    <Svg {...p} fill="currentColor">
      <path d="M20.45 20.45h-3.56v-5.57c0-1.33-.02-3.04-1.85-3.04-1.85 0-2.14 1.45-2.14 2.94v5.67H9.35V9h3.41v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.46zM5.34 7.43a2.06 2.06 0 1 1 0-4.13 2.06 2.06 0 0 1 0 4.13zM7.12 20.45H3.56V9h3.56zM22.22 0H1.77C.79 0 0 .77 0 1.73v20.54C0 23.23.79 24 1.77 24h20.45c.98 0 1.78-.77 1.78-1.73V1.73C24 .77 23.2 0 22.22 0z" />
    </Svg>
  )
}

/** Liquipedia mark, monochrome: outer piece in currentColor, inner marks knocked out. */
export function LiquipediaLogo(p: IconProps) {
  return (
    <Svg {...p} fill="currentColor" viewBox="1408 0 485 362">
      <path fillRule="evenodd" d="M1756.3 0h-.8c-4.5.5-95.5 9-109.3 13.4-6.1 1.9-15.8 7.2-11.6 21.6 1.4 4.8 7.4 15.2 12.8 24.5.8 1.4 1.5 2.6 1.9 3.3 10.7 18.8 7.3 32.2 3.1 41.8-8.4 19.3-26.7 26.2-41.1 26.2-8.5 0-16.9-2.3-23.5-6.4-20.6-12.9-27.9-30.8-22.4-54.7 2.8-12.9 3.9-22.2 3.3-28.5-.5-4.8-2.8-8.5-6.6-10.8-2.9-1.7-6.6-2.6-11.2-2.6-9.1 0-18.8 3.5-19.9 3.9l-71 23.6c-2.5.8-4.4 2.4-5.5 4.5-.7 1.5-1.4 3.9-.3 7.1l18.9 56.7c4.3 12.8 3.1 18.3 1.4 20.7-1.4 2-4.3 3-8.4 3-1 0-2-.1-3.2-.2l-11.7-1.2-22.7-2.3c-1.4-.1-2.8-.2-4.2-.2-12.5 0-24.9 5.8-34.1 15.9-10.2 11.4-15.4 27.2-14 43.3 2.1 22.7 14.1 35.6 23.7 42.4 11.4 8.1 24.3 11.1 31.8 11.2h.9c10.8 0 22.1-3.2 35.6-10.1 13.8-7.1 19.4-8.2 21.5-8.2h.4c7.7.8 7.5 17.1 7.5 17.2v.2l1.2 96.7v.4c.8 6.3 5.2 8.5 8.8 8.5h.8c4.5-.4 95.5-9 109.2-13.3 6.1-1.9 15.8-7.2 11.6-21.6-1.4-4.8-7.4-15.2-12.8-24.5-.8-1.4-1.5-2.6-1.9-3.3-10.7-18.8-7.3-32.2-3.1-41.8 8.4-19.3 26.7-26.2 41.1-26.2 8.5 0 16.9 2.3 23.5 6.4 20.6 12.9 27.9 30.8 22.4 54.7-2.8 12.9-3.9 22.2-3.3 28.5.5 4.8 2.8 8.5 6.6 10.8 2.9 1.7 6.6 2.6 11.2 2.6 9.1 0 18.8-3.5 19.9-3.9l71-23.6c2.5-.8 4.4-2.4 5.5-4.5.7-1.5 1.4-3.9.3-7.1l-18.9-56.7c-4.3-12.8-3.1-18.3-1.4-20.7 1.4-2 4.3-3 8.4-3 1 0 2 .1 3.2 .2l11.7 1.2 22.7 2.3c1.4.1 2.8.2 4.2.2 12.5 0 24.9-5.8 34.1-15.9 10.5-11.5 15.7-27.4 14.2-43.5-2.1-22.7-14.1-35.6-23.7-42.4-11.4-8.1-24.3-11.1-31.8-11.2h-.9c-10.8 0-22.1 3.2-35.6 10.1-13.8 7.1-19.4 8.2-21.5 8.2h-.4c-7.7-.8-7.5-17.1-7.5-17.2v-.2L1765.1 9v-.4c-.8-6.4-5.2-8.6-8.8-8.6z M1702.6 292.4c-.4 2.1-.9 4.1-1.3 6.2 8.7.1 22-3.1 22-3.1l-19.2-24.4c.8 7 .1 14.2-1.5 21.3z M1625.3 327.4c-1.7-5.7-11.9-22.5-14.4-26.9-11.5-20.3-7.7-35.4-3.3-45.6 1.6-3.7 3.5-6.9 5.7-9.9-8.1-26.2-4.6-54.6-4.6-54.6 1.4 20.5 10.7 35.8 16.5 43.6 16.3-10.4 38-10.1 53-.7 16 10.1 23.5 22.5 25.5 35.7l38.3 16.4 22.6-33.5-62.4-94.2c-4.6-11.8-2.8-26.4-2.8-26.4-2.4-.8-24.5-12.7-44-23.3-13.5 28.2-48.5 33.3-69.9 19.9-15.7-9.8-23.1-21.9-25.4-34.8-7.2 4.1-14.9 9.4-22.9 15.8-12.1-15.2-27.6-36.9-41.2-61.3l-34.5 11.5c-2.7.9-4.2 3.1-3.1 6.3 0 0 .9 2.8 2.4 7.2 19.3 22.7 40.5 42.2 56.4 55.3-5.9 6.3-11.7 13.3-17.1 21-5.9-3.1-12.5-6.7-19.6-10.8 0 8.5-4.3 14.5-17.8 13.2-9.6-1-31-3.2-34.4-3.5-3-.3-5.9-.2-8.8.2 24.4 11 48.5 19.1 66.5 24.1-4.1 7.9-7.8 16.3-10.9 25.2-23.9-1.5-59-5.7-92.6-15.4-1.9 6.3-2.7 13.3-2 20.5 1 11.4 4.7 20.3 9.7 27.3 29.2.7 57.4-2 77.4-5-1.2 6-2.1 12.2-2.8 18.6.5-.3 1-.5 1.6-.8 9.6-4.9 19.2-9 24.2-8.6 12 1.2 11.3 21.6 11.3 21.6l1.2 96.7c.7 5.4 5 4.8 5 4.8s95-8.9 108.4-13.2c12-3.7 9.9-12.6 8.8-16.4zm110.3-75.5l13 3.5-16.8 3.1-7.6-13.9 11.4 7.3zm-60.9-100.7l9.2 8.8s-10.9 4.5-15.6 1.5c-4.7-3.1-12.3-19.9-12.3-19.9l18.7 9.6z M1559.8 89.6c-.7-6.9 0-13.9 1.6-20.9 2.2-10.2 3.8-20.4 3.2-27.2-1.4-13.2-19.1-9.8-27.6-7.4 7.2 21.3 15.6 40.7 22.8 55.5z" />
    </Svg>
  )
}
