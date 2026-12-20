export const generatePermutations = (s: string): string[] => {
  if (s.length <= 1) {
    return [s];
  }

  const set = new Set<string>();

  for (const [i, char] of [...s].entries()) {
    const rest = s.slice(0, i) + s.slice(i + 1);
    for (const perm of generatePermutations(rest)) {
      set.add(char + perm);
    }
  }

  return Array.from(set);
};
