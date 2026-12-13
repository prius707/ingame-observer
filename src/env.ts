/** Set only for redesign preview builds on a custom host (see docs/redesign-preview.md). */
export const PREVIEW_HOST: string =
  (import.meta.env.VITE_PREVIEW_HOST as string | undefined)?.trim() ?? ''

/** Any preview build: a custom preview host, or a GitHub Pages sub-path (VITE_PREVIEW=1). */
export const IS_PREVIEW: boolean =
  Boolean(PREVIEW_HOST) || (import.meta.env.VITE_PREVIEW as string | undefined) === '1'
