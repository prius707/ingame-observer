/**
 * Hero 'cameras': pinned copies of four stills from EVENT_YEARS so the home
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
    year: 2023,
    name: 'VALORANT Champions Los Angeles',
    short: 'Champions LA',
    game: 'VALORANT',
    imageUrl: 'event-photos/53143669355.jpg',
    pageUrl: 'https://www.flickr.com/photos/valorantesports/53143669355/',
    credit: 'VALORANT Champions Tour Photos / Riot Games',
    alt: 'VALORANT Champions Los Angeles 2023: the stage lit red, light beams over the floor',
    focus: [0.5, 0.42],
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
    year: 2023,
    name: 'VCT Americas League',
    short: 'Americas Final',
    game: 'VALORANT',
    imageUrl: 'event-photos/52933357996.jpg',
    pageUrl: 'https://www.flickr.com/photos/vctamericas/52933357996/',
    credit: 'VCT Americas Photos / Riot Games',
    alt: 'VCT Americas 2023 grand final: green stage light and confetti over the crowd',
    focus: [0.42, 0.42],
  },
  {
    year: 2018,
    name: 'ESL One Cologne',
    short: 'ESL One Cologne',
    game: 'CS',
    imageUrl: 'event-photos/20180708_Helena-Kristiansson_ESL-One_Cologne_06205-XL.jpg',
    pageUrl: 'https://photos.eslgaming.com/2018/ESL-One/ESL-One-Cologne-2018',
    credit: 'ESL FACEIT Group',
    alt: 'ESL One Cologne 2018: a packed arena seen from the upper tier',
    focus: [0.6, 0.3],
  },
]
