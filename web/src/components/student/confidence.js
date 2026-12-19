// Words for the confidence value, 0 to 100.
const WORDS = [
  [20, 'Hiç emin değilim'],
  [45, 'Biraz eminim'],
  [70, 'Eminim'],
  [101, 'Çok eminim'],
]

export function confidenceWord(value) {
  return WORDS.find(([limit]) => value < limit)[1]
}
