export const ROUTES = {
  home: '/',
  problem: '/problem',
  solution: '/solution',
  planner: '/planner',
  atlas: '/atlas',
  game: '/game',
  research: '/research',
  about: '/about',
} as const

export type RouteKey = keyof typeof ROUTES

/** Order of the main navigation. */
export const NAV: readonly RouteKey[] = ['home', 'problem', 'solution', 'planner', 'atlas', 'game', 'research', 'about']

export const SITE = {
  repo: 'https://github.com/dodoncezar00-coder/SolarFit',
}
