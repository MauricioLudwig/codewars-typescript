import { assertIsDefined } from '../@@utils/assertions';

const lights: ReadonlyArray<string> = ['green', 'yellow', 'red'];

export function updateLight(current: string): string {
  const next = lights.indexOf(current) + 1;
  const nextLight = lights[next % lights.length];
  assertIsDefined(nextLight);
  return nextLight;
}
