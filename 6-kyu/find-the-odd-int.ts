export const findOdd = (xs: number[]): number => {
  for (const item of xs) {
    const occurrences = xs.reduce((acc, curr) => {
      return acc + (curr === item ? 1 : 0);
    }, 0);

    if (occurrences % 2 !== 0) {
      return item;
    }
  }

  throw new Error('No instances found.');
};
