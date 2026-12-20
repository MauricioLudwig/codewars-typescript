import { assertIsDefined } from '../@@utils/assertions';

export const contentWeight = (bottleWeight: number, scale: string): number => {
  const match = scale.match(/(\d+) times (larger|smaller)/);
  assertIsDefined(match);
  const [, multiplier, inc] = match;
  assertIsDefined(multiplier);
  const unit = bottleWeight / (+multiplier + 1);
  return unit * (inc === 'larger' ? +multiplier : 1);
};
