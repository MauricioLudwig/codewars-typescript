import { beeramid } from './beeramid';

describe('test suites for beeramid kata', () => {
  test('should return 1 for bonus 9 and price 2', () => {
    expect(beeramid(9, 2)).toBe(1);
  });

  test('should return 2 for bonus 10 and price 2', () => {
    expect(beeramid(10, 2)).toBe(2);
  });

  test('should return 2 for bonus 11 and price 2', () => {
    expect(beeramid(11, 2)).toBe(2);
  });

  test('should return 3 for bonus 21 and price 1.5', () => {
    expect(beeramid(21, 1.5)).toBe(3);
  });

  test('should return 5 for bonus 454 and price 5', () => {
    expect(beeramid(454, 5)).toBe(5);
  });

  test('should return 6 for bonus 455 and price 5', () => {
    expect(beeramid(455, 5)).toBe(6);
  });

  test('should return 1 for bonus 4 and price 4', () => {
    expect(beeramid(4, 4)).toBe(1);
  });

  test('should return 0 for bonus 3 and price 4', () => {
    expect(beeramid(3, 4)).toBe(0);
  });

  test('should return 0 for bonus 0 and price 4', () => {
    expect(beeramid(0, 4)).toBe(0);
  });

  test('should return 0 for negative bonus -1 and price 4', () => {
    expect(beeramid(-1, 4)).toBe(0);
  });
});
