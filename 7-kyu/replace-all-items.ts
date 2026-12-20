export function replaceAll(seq: string, find: string, replace: string): string;
export function replaceAll<T>(seq: T[], find: T, replace: T): T[];
export function replaceAll<T>(
  seq: string | T[],
  find: string | T,
  replace: string | T
): string | (string | T)[] {
  const isString = typeof seq === 'string';
  const arr = (isString ? seq.split('') : [...seq]) as Array<string | T>;
  const replacedArr = arr.map((o) => (o === find ? replace : o));
  return isString ? replacedArr.join('') : replacedArr;
}
