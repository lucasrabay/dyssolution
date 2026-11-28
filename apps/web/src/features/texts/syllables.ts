// A rough syllable count for Brazilian Portuguese words, used to spread voiced
// reading time over lines (features/reading/timeline.ts). It counts vowel
// nuclei: a falling diphthong (vowel + unstressed i/u, including ui/iu) and the
// nasal diphthongs (ão, ãe, õe) are one nucleus; any other pair of vowels is a
// hiatus (two). The u of "qu"/"gu" before a vowel is silent. It is a heuristic,
// wrong on some words ("ainda" counts 2, "série" 3); errors average out over a
// line, and only the relative weight of the lines is used.

const VOWELS = new Set('aeiouáéíóúâêôãõàü')
const GLIDES = new Set('iu')
const NASAL_PAIRS = new Set(['ão', 'ãe', 'õe'])

export function countSyllables(word: string): number {
  const w = word.toLocaleLowerCase('pt-BR').replace(/[^a-záéíóúâêôãõàüç]/g, '')
  if (!w) return 0
  let count = 0
  let prev = ''
  for (let i = 0; i < w.length; i++) {
    const c = w[i]
    if (!VOWELS.has(c)) {
      prev = ''
      continue
    }
    // Silent u in que/qui/gue/gui and the glide u in qua/gua: not a nucleus.
    if ((c === 'u' || c === 'ü') && i > 0 && (w[i - 1] === 'q' || w[i - 1] === 'g') && i + 1 < w.length && VOWELS.has(w[i + 1])) {
      prev = ''
      continue
    }
    const joins = prev !== '' && ((GLIDES.has(c) && c !== prev) || NASAL_PAIRS.has(prev + c))
    if (!joins) count += 1
    prev = c
  }
  return Math.max(1, count)
}

/** Syllables of each word of a line, split on spaces. */
export function lineSyllables(line: string): number[] {
  return line.split(' ').filter(Boolean).map(countSyllables)
}
