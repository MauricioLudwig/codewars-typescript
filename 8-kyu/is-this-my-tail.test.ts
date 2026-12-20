import { correctTail } from './is-this-my-tail';

describe('test suites for is-this-my-tail kata', () => {
  test('should return true for Fox and x', () => {
    expect(correctTail('Fox', 'x')).toBe(true);
  });

  test('should return true for Rhino and o', () => {
    expect(correctTail('Rhino', 'o')).toBe(true);
  });

  test('should return true for Meerkat and t', () => {
    expect(correctTail('Meerkat', 't')).toBe(true);
  });
});
