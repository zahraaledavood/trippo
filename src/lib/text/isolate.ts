/**
 * Wraps text in Unicode first-strong isolates, so a Persian city name inside an English
 * sentence (or the reverse) keeps its place instead of reordering the words around it.
 */
export function isolate(text: string): string {
  return `\u2068${text}\u2069`;
}
