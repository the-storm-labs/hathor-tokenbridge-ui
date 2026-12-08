const ENTITIES: Readonly<Record<string, string>> = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;',
  '`': '&#96;',
}

/**
 * Makes a value safe to place in markup, as text or inside a quoted attribute.
 *
 * The templates here build HTML as strings. Anything in them that was not
 * written in this codebase - a hash, an address, a symbol, a wallet's name -
 * goes through this first, so it is shown as the characters it is and can
 * never become markup of its own.
 */
export function escapeHtml(value: unknown): string {
  return String(value ?? '').replace(/[&<>"'`]/g, (character) => ENTITIES[character] ?? character)
}

/**
 * A link target that is certain to be a web page.
 *
 * Escaping alone does not make a URL safe to follow or load: `javascript:` has
 * nothing in it to escape. Anything that is not http(s) - or, where allowed, an
 * inline image - becomes an inert `#`.
 */
export function safeUrl(url: unknown, options: { readonly allowImageData?: boolean } = {}): string {
  const candidate = String(url ?? '').trim()
  if (/^https?:\/\//i.test(candidate)) return escapeHtml(candidate)
  if (options.allowImageData && /^data:image\/(png|jpeg|gif|webp|svg\+xml)[;,]/i.test(candidate)) {
    return escapeHtml(candidate)
  }
  return '#'
}
