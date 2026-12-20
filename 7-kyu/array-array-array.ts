type Pair = [number | string, number | string];

export function explode(x: Pair): Pair[] | 'Void!' {
  if (x.every((o) => typeof o === 'string')) {
    return 'Void!';
  }

  const sum = x
    .filter((o): o is number => typeof o === 'number')
    .reduce((acc, curr) => acc + curr, 0);
  return Array<Pair>(sum).fill(x);
}
