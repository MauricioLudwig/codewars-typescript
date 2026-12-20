import { fibonacci } from './sequences';

describe('fibonacci', () => {
  const fixtures = [
    { input: -1, expected: [] },
    { input: 0, expected: [] },
    { input: 1, expected: [0] },
    { input: 2, expected: [0, 1] },
    { input: 3, expected: [0, 1, 1] },
    { input: 6, expected: [0, 1, 1, 2, 3, 5] }
  ];

  test.for(fixtures)('returns first $input numbers', ({ input, expected }) => {
    expect(fibonacci(input)).toEqual(expected);
  });
});
