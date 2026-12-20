/* eslint-disable @typescript-eslint/no-unused-vars */
declare const Bomb: { diffuse: (code?: unknown) => void };
declare global {
  var BombKey: string;
}

// #1
Bomb.diffuse(42);

// #2
Bomb.diffuse(42);
Bomb.diffuse(42);
Bomb.diffuse(42);
Bomb.diffuse(42);
Bomb.diffuse(42);

// #3
Bomb.diffuse(globalThis.BombKey);

// 4
const diffuseTheBomb = (): boolean => true;
Bomb.diffuse();

// #5
Bomb.diffuse(3.14159);

// #6
const dt = new Date();
dt.setFullYear(dt.getFullYear() - 4);
Bomb.diffuse(dt);

// #7
const code = {
  key: 43
};
Bomb.diffuse(Object.freeze(code));

// #8
class CustomNum {
  number: number;

  constructor(num: number) {
    this.number = num;
  }

  valueOf(): number {
    this.number += 5;
    return this.number;
  }
}
const customNum = new CustomNum(4);
Bomb.diffuse(customNum);

// #9
let hasRun = false;
Math.random = function (): number {
  if (!hasRun) {
    hasRun = true;
    return 0.5;
  }
  return 1;
};
Bomb.diffuse(42);

// #10
Array.prototype.valueOf = function (this: unknown[]): number {
  return (this as number[]).reduce((acc, curr) => acc + curr, 0);
};
Bomb.diffuse('eWVz');

// console.log('Bomb', Bomb);
// console.log('Bomb diffuse', Bomb.diffuse);

export {};
