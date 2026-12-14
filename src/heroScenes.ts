/**
 * Hero 'cameras', newest first: pinned copies of stills from EVENT_YEARS so the home
 * page's first chunk does not pull in the whole events list. A test keeps
 * these in sync with the data (image, album link, credit).
 */
export type HeroScene = {
  year: number
  name: string
  /** Switcher label. */
  short: string
  game: 'VALORANT' | 'CS'
  imageUrl: string
  pageUrl: string
  credit: string
  alt: string
  /** Where the auto camera drifts around, as fractions of the frame (x, y). */
  focus: readonly [number, number]
}

export const HERO_SCENES: readonly HeroScene[] = [
  {
    year: 2026,
    name: 'VALORANT Champions Shanghai',
    short: 'Champions Shanghai',
    game: 'VALORANT',
    imageUrl: 'event-photos/55596701736.jpg',
    pageUrl: 'https://www.flickr.com/photos/valorantesports/55596701736/',
    credit: 'VALORANT Champions Tour Photos / Riot Games',
    alt: 'VALORANT Champions Shanghai 2026: the champions lift the trophy on stage',
    focus: [0.5, 0.3],
  },
  {
    year: 2025,
    name: 'VALORANT Champions Paris',
    short: 'Champions Paris',
    game: 'VALORANT',
    imageUrl: 'event-photos/54833446232.jpg',
    pageUrl: 'https://www.flickr.com/photos/valorantesports/54833446232/',
    credit: 'VALORANT Champions Tour Photos / Riot Games',
    alt: 'VALORANT Champions Paris 2025: the winning team lifts the trophy under the stage lights',
    focus: [0.56, 0.3],
  },
  {
    year: 2024,
    name: 'VALORANT Champions Seoul',
    short: 'Champions Seoul',
    game: 'VALORANT',
    imageUrl: 'event-photos/53946817988.jpg',
    pageUrl: 'https://www.flickr.com/photos/valorantesports/53946817988/',
    credit: 'VALORANT Champions Tour Photos / Riot Games',
    alt: 'VALORANT Champions Seoul 2024, the Emmy-winning final: the champions raise the trophy',
    focus: [0.44, 0.28],
  },
  {
    year: 2019,
    name: 'IEM Katowice Major',
    short: 'Katowice Major',
    game: 'CS',
    imageUrl: 'event-photos/20190303_Adela-Sznajder_IEM-Katowice_19287-XL.jpg',
    pageUrl: 'https://photos.eslgaming.com/2019/Intel-Extreme-Masters/Intel-Extreme-Masters-Katowice-2019/CSGO-Major-Championship',
    credit: 'ESL FACEIT Group',
    alt: 'IEM Katowice Major 2019: confetti and pyro over the stage as the champions are crowned',
    focus: [0.58, 0.46],
  },
  {
    year: 2018,
    name: 'ELEAGUE Major Boston',
    short: 'Boston Major',
    game: 'CS',
    imageUrl: 'event-photos/39703558925.jpg',
    pageUrl: 'https://www.flickr.com/photos/martiesports/39703558925/',
    credit: 'martiesports',
    alt: 'ELEAGUE Major Boston 2018: confetti pours over the stage and the Major trophy',
    focus: [0.48, 0.42],
  },
]
