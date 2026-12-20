import { addingShifted } from './adding-values-of-arrays-in-a-shifted-way';

describe('addingShifted', () => {
  const fixtures = [
    {
      input: [
        [1, 2, 3, 4, 5, 6],
        [7, 7, 7, 7, 7, -7]
      ],
      shift: 0,
      expected: [8, 9, 10, 11, 12, -1]
    },
    {
      input: [
        [1, 2, 3, 4, 5, 6],
        [7, 7, 7, 7, 7, 7]
      ],
      shift: 3,
      expected: [1, 2, 3, 11, 12, 13, 7, 7, 7]
    },
    {
      input: [
        [1, 2, 3, 4, 5, 6],
        [7, 7, 7, -7, 7, 7],
        [1, 1, 1, 1, 1, 1]
      ],
      shift: 3,
      expected: [1, 2, 3, 11, 12, 13, -6, 8, 8, 1, 1, 1]
    }
  ];

  test.for(fixtures)(
    'should shift array by $shift for case #%$',
    ({ input, shift, expected }) => {
      expect(addingShifted(input, shift)).toEqual(expected);
    }
  );
});
