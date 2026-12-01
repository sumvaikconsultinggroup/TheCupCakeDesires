/**
 * Brand intro splash skip list — keep CWV / LCP landings free of the cream curtain.
 * Used by IntroLoader and LoadingContext so SSR and first paint stay aligned.
 */
export const SKIP_INTRO_PATHS = new Set(['/', '/bday-party'])

export function shouldSkipIntro(pathname: string | null | undefined): boolean {
  return SKIP_INTRO_PATHS.has(pathname || '')
}
