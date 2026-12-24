// Makes "Türkiye" match "turkiye", and joins the Arabic and Persian forms of
// the same letters.
const normalize = (text: string) =>
  text
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .toLowerCase()
    .replace(/ı/g, "i")
    .replace(/ي/g, "ی")
    .replace(/ك/g, "ک")
    .trim()

/**
 * How well a text matches a search: 4 is the same, 3 starts with it, 2 has a
 * word that does, 1 has every searched word somewhere, 0 does not match.
 */
export function rankMatch(search: string, text: string, keywords: string[] = []) {
  const query = normalize(search)
  if (!query) return 1

  const name = normalize(text)
  if (name === query) return 4
  if (name.startsWith(query)) return 3
  if (name.split(/[\s\-_/]+/).some((word) => word.startsWith(query))) return 2

  const all = [name, ...keywords.map(normalize)].join(" ")
  return query.split(/\s+/).every((word) => all.includes(word)) ? 1 : 0
}
