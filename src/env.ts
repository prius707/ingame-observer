/** Set only for redesign preview builds (see docs/redesign-preview.md). */
export const PREVIEW_HOST: string =
  (import.meta.env.VITE_PREVIEW_HOST as string | undefined)?.trim() ?? ''
