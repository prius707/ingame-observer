import { CONTROLLER_EMAIL, MAILTO } from './contact.ts'

export { CONTROLLER_EMAIL, MAILTO }
const mail = MAILTO
const liquid = 'https://liquipedia.net/valorant/Prius'

export const SITE = {
  taglineRole: 'Freelance VALORANT & Counter-Strike observer',
  taglineCreds: 'Sports Emmy winner — Los Angeles, California',
  availability: 'Booking international LANs & league stages',
  positioning:
    'Observer for series, playoffs, internationals. LA, will travel.',
  legalName: 'David Kuntz',
} as const

export const SITE_TAGLINE = `${SITE.taglineRole} · ${SITE.taglineCreds}`

export { PAGE_TITLES } from './siteMeta.ts'

export const DISCORD_INVITE = 'https://discord.gg/yEPsKWqVbK' as const

export const SOCIAL = {
  twitter: 'https://x.com/priusOBS',
  linkedin: 'https://www.linkedin.com/in/david-kuntz-3521847a',
  email: 'dj@ingame.observer',
  mailto: mail,
  location: 'Los Angeles, California',
  liquipedia: liquid,
  discord: DISCORD_INVITE,
  /** Discord username for DMs (the invite above is a server link). */
  discordName: 'prius',
} as const

export const PAGE_LINKS = [
  { label: 'Events', href: '/events' },
  { label: 'Clips', href: '/clips' },
  { label: 'CV', href: '/cv' },
] as const

export const CV_SECTIONS = [
  {
    title: 'Freelance',
    lines: ['2010 – Present', 'VALORANT & Counter-Strike observer'],
  },
  {
    title: 'Partners',
    lines: [
      'Riot Games (consulting, current)',
      'ESL FACEIT Group',
      'BLAST',
      'Turner Sports (TBS)',
      'Raidiant',
    ],
  },
  {
    title: 'Stages',
    lines: [
      'Counter-Strike Majors · ESL One · ELEAGUE · IEM · BLAST',
      'VCT Champions · Masters · LOCK//IN · Americas',
    ],
  },
  {
    title: 'Recognition',
    lines: [
      'Sports Emmy Winner (2025) — Outstanding Esports Championship Coverage — VALORANT Champions Seoul 2024',
      'Sports Emmy Nominated — Champions Istanbul · Los Angeles · Paris · BLAST Fall Finals 2022',
      'Riot patch 3.04 observing toolkit shoutout (with sapphiRe)',
    ],
  },
] as const

/** Who prius has observed for (CV "Partners"), for the home page. */
export const PARTNERS = [
  { name: 'Riot Games', note: 'Consulting · current' },
  { name: 'ESL FACEIT Group', note: null },
  { name: 'BLAST', note: null },
  { name: 'Turner Sports', note: 'TBS' },
  { name: 'Raidiant', note: null },
] as const

/** Riot patch-notes credit, worded as on the CV. */
export const TOOLKIT_CREDIT = {
  patch: '3.04',
  with: 'sapphiRe',
} as const
