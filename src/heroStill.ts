/**
 * The dimmed arena still behind the home hero. A copy of one EVENT_YEARS
 * entry so first paint doesn't ship the whole event list; tests pin it to the
 * data (tests/redesign.test.ts), and it is never repeated in the Stages grid.
 */
export const HERO_STILL = {
  year: 2018,
  name: 'IEM World Championship',
  imageUrl: 'event-photos/20180302_Helena-Kristiansson_IEM-Katowice_02842-XL.jpg',
  pageUrl:
    'https://photos.eslgaming.com/2018/Intel-Extreme-Masters/Intel-Extreme-Masters-Katowice-2018',
  credit: 'ESL FACEIT Group',
} as const
