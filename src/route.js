const PYRAMID_PARAM = 'pyramid';

/**
 * Which pyramid and which place the URL asks for, e.g. `?pyramid=djoser#burial`.
 * @param {string} search location.search
 * @param {string} hash location.hash
 * @param {string[]} ids known pyramid ids
 * @param {string} fallback pyramid shown when the URL names none, or an unknown one
 */
export function parseRoute(search, hash, ids, fallback) {
  const wanted = new URLSearchParams(search).get(PYRAMID_PARAM);
  let place = '';
  try {
    place = decodeURIComponent(hash.replace(/^#/, ''));
  } catch {
    /* a malformed escape sequence reads as "no place" */
  }
  return { pyramid: ids.includes(wanted ?? '') ? /** @type {string} */ (wanted) : fallback, place };
}

/** The URL for a pyramid and place. The default pyramid keeps clean links, so `#kings` still works. */
export function routeUrl(pathname, search, pyramidId, placeId, fallback, phase) {
  const params = new URLSearchParams(search);
  if (phase) params.set('phase', phase);
  else params.delete('phase');
  if (pyramidId === fallback) params.delete(PYRAMID_PARAM);
  else params.set(PYRAMID_PARAM, pyramidId);
  const query = params.toString();
  return pathname + (query ? `?${query}` : '') + (placeId ? `#${encodeURIComponent(placeId)}` : '');
}
