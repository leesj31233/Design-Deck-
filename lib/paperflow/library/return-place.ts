/** Where the library was when a paper was opened (tab and archive folder), for the reader's back arrow. */
const KEY = "pf-library-place";
export function rememberLibraryPlace(place: string) { try { sessionStorage.setItem(KEY, place); } catch { /* The arrow falls back to /library. */ } }
export function libraryReturnPlace() {
  try { const place = sessionStorage.getItem(KEY); if (place && /^\/library(\?[\w=&%.:-]*)?$/.test(place)) return place; } catch { /* Storage blocked. */ }
  return "/library";
}
