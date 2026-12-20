import { assertIsDefined } from '../@@utils/assertions';

export function maxProduct(a: number[]): number {
  let max = 0;
  let maxNr = a[0];
  assertIsDefined(maxNr);

  for (let i = 1; i < a.length; i++) {
    const nextNr = a[i];
    assertIsDefined(nextNr);
    const nextProduct = maxNr * nextNr;

    if (nextNr > maxNr) {
      maxNr = nextNr;
    }

    if (nextProduct > max) {
      max = nextProduct;
    }
  }

  return max;
}
