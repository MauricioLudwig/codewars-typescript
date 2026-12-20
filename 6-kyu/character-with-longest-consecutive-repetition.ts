export const longestRepetition = (text: string): [string, number] => {
  let maxCount = 0;
  let maxCountChar = '';

  let count = 0;
  let char = '';

  for (const el of text) {
    if (char === el) {
      count++;
    } else {
      if (count > maxCount) {
        maxCount = count;
        maxCountChar = char;
      }
      count = 1;
      char = el;
    }
  }

  if (count > maxCount) {
    maxCount = count;
    maxCountChar = char ?? '';
  }

  return [maxCountChar, maxCount];
};
