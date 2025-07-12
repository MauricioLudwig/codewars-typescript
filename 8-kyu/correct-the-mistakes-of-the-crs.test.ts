import { correct } from './correct-the-mistakes-of-the-crs';

describe('test suites for correct fn', () => {
  const fixtures: [string, string][] = [
    ['LONDON', 'L0ND0N'],
    ['DUBLIN', 'DUBL1N'],
    ['SINGAPORE', '51NGAP0RE'],
    ['BUDAPEST', 'BUDAPE5T'],
    ['PARIS', 'PAR15']
  ];

  test.each(fixtures)('should return %s', (res, arg) => {
    expect(correct(arg)).toEqual(res);
  });
});
