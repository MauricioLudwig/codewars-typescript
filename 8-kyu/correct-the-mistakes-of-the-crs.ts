const corrections: Record<string, string> = {
  '5': 'S',
  '0': 'O',
  '1': 'I'
};

export function correct(s: string): string {
  return s
    .split('')
    .map((o) => corrections[o] ?? o)
    .join('');
}
