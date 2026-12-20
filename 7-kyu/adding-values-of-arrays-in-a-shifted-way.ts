export function addingShifted(
  arrayOfArrays: number[][],
  shift: number
): number[] {
  const first = arrayOfArrays[0];

  if (!first) {
    return [];
  }

  const len = first.length + (arrayOfArrays.length - 1) * shift;
  const newArr: number[] = [];

  for (let i = 0; i < len; i++) {
    let sum = 0;

    arrayOfArrays.forEach((arr, arrIndex) => {
      sum += arr[i - arrIndex * shift] ?? 0;
    });

    newArr.push(sum);
  }

  return newArr;
}
