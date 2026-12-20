import { generatePermutations } from './permutations';

describe('generatePermutations', () => {
  const fixtures = [
    { input: '', expected: [''] },
    { input: 'a', expected: ['a'] },
    { input: '12', expected: ['12', '21'] },
    { input: '513', expected: ['513', '531', '153', '135', '351', '315'] },
    { input: '111', expected: ['111'] }
  ];

  test.for(fixtures)(
    'generates permutations for "$input"',
    ({ input, expected }) => {
      expect(generatePermutations(input)).toEqual(expected);
    }
  );
});
