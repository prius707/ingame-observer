/** Build-time HTML escaping for titles, meta tags, and JSON-LD. */

export type RouteMeta = {
  title: string
  description: string
  canonical: string
  robots?: string
  image?: string
  imageAlt?: string
}

export function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
}

/** HTML-escape, then double `$` so String.replace does not treat `$&` as a pattern. */
function escapeReplacement(value: string): string {
  return escapeHtml(value).replace(/\$/g, '$$$$')
}

function replaceCaptured(
  html: string,
  pattern: RegExp,
  value: string,
): string {
  return html.replace(pattern, `$1${escapeReplacement(value)}$2`)
}

export function applyPageMeta(html: string, meta: RouteMeta): string {
  let out = html.replace(
    /<title>[^<]*<\/title>/,
    `<title>${escapeReplacement(meta.title)}</title>`,
  )
  out = replaceCaptured(
    out,
    /(<meta\s+name="description"[\s\S]*?content=")[^"]*(")/,
    meta.description,
  )
  out = replaceCaptured(
    out,
    /(<meta\s+property="og:url"[\s\S]*?content=")[^"]*(")/,
    meta.canonical,
  )
  out = replaceCaptured(
    out,
    /(<meta\s+property="og:title"[\s\S]*?content=")[^"]*(")/,
    meta.title,
  )
  out = replaceCaptured(
    out,
    /(<meta\s+property="og:description"[\s\S]*?content=")[^"]*(")/,
    meta.description,
  )
  out = replaceCaptured(
    out,
    /(<meta\s+name="twitter:title"[\s\S]*?content=")[^"]*(")/,
    meta.title,
  )
  out = replaceCaptured(
    out,
    /(<meta\s+name="twitter:description"[\s\S]*?content=")[^"]*(")/,
    meta.description,
  )
  out = replaceCaptured(
    out,
    /(<link\s+rel="canonical"[\s\S]*?href=")[^"]*(")/,
    meta.canonical,
  )
  if (meta.image) {
    out = replaceCaptured(
      out,
      /(<meta\s+property="og:image"[\s\S]*?content=")[^"]*(")/,
      meta.image,
    )
    out = replaceCaptured(
      out,
      /(<meta\s+name="twitter:image"[\s\S]*?content=")[^"]*(")/,
      meta.image,
    )
    out = out.replace(/\s*<meta\s+property="og:image:(?:width|height)"[^>]*>/g, '')
  }
  if (meta.imageAlt) {
    out = replaceCaptured(
      out,
      /(<meta\s+property="og:image:alt"[\s\S]*?content=")[^"]*(")/,
      meta.imageAlt,
    )
    out = replaceCaptured(
      out,
      /(<meta\s+name="twitter:image:alt"[\s\S]*?content=")[^"]*(")/,
      meta.imageAlt,
    )
  }
  if (meta.robots && !/name="robots"/.test(out)) {
    out = out.replace(
      '</head>',
      `    <meta name="robots" content="${escapeReplacement(meta.robots)}" />\n  </head>`,
    )
  }
  return out
}

/** Escape `<` and JS line separators so JSON-LD cannot close its script tag. */
export function safeJsonLdText(jsonText: string): string {
  return jsonText
    .replace(/</g, '\\u003c')
    .replace(/\u2028/g, '\\u2028')
    .replace(/\u2029/g, '\\u2029')
}

export function injectJsonLd(html: string, jsonText: string): string {
  if (html.includes('application/ld+json')) return html
  const safeJson = safeJsonLdText(jsonText)
  return html.replace(
    '</head>',
    `    <script type="application/ld+json">${safeJson}</script>\n  </head>`,
  )
}
