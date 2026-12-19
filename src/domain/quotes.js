function words(text) {
  // Keep offsets in the original string, even when normalization changes length.
  return Array.from(text.matchAll(/[\p{L}\p{N}][\p{L}\p{N}\p{M}]*/gu), match => ({
    key: match[0].normalize('NFC').toLocaleLowerCase('tr'),
    start: match.index,
    end: match.index + match[0].length,
  }));
}

export function findQuote(text, quote) {
  if (typeof text !== 'string' || typeof quote !== 'string') return null;
  const target = words(quote);
  if (!target.length) return null;

  const source = words(text);
  for (let i = 0; i <= source.length - target.length; i++) {
    if (!target.every((word, j) => word.key === source[i + j].key)) continue;

    const start = source[i].start;
    const end = source[i + target.length - 1].end;
    return { text: text.slice(start, end), start, end };
  }
  return null;
}
