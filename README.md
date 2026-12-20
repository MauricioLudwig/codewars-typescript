# Codewars

[![CI](https://github.com/MauricioLudwig/codewars-typescript/actions/workflows/ci.yml/badge.svg)](https://github.com/MauricioLudwig/codewars-typescript/actions/workflows/ci.yml)
[![code style: prettier](https://img.shields.io/badge/code_style-prettier-ff69b4.svg?style=flat-square)](https://github.com/prettier/prettier)

![](https://www.codewars.com/users/MauricioLudwig/badges/large)

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="./.github/assets/stats-dark.svg" />
  <source media="(prefers-color-scheme: light)" srcset="./.github/assets/stats-light.svg" />
  <img alt="Codewars kata progress across 1 kyu to 8 kyu" src="./.github/assets/stats-light.svg" width="640" />
</picture>

This is my monorepo housing my solutions for the katas presented at [Codewars](https://www.codewars.com/). Below follows a succinct summary of the motivation for said repository as well as the goal aspired in solving these problems.

## Getting Started

Scripts

```
npm run test
npm run test:watch
npm run test:coverage
npm run typecheck
npm run lint
npm run format
npm run format:check
npm run check
npm run new -- --kyu <1-8> --name "<kata name>"
npm run stats
npm run stats:check
```

GitHub Actions

```
CI
```

Useful extensions (whilst using Visual Studio Code)
* [Vitest](https://marketplace.visualstudio.com/items?itemName=vitest.explorer)
* [ESLint](https://marketplace.visualstudio.com/items?itemName=dbaeumer.vscode-eslint)
* [Prettier - Code formatter](https://marketplace.visualstudio.com/items?itemName=esbenp.prettier-vscode)

## Motivation

### TDD

Although not required in the submission of solutions, I make it an effort (or rather a requirement on my own behalf) to write a test file for each kata, wherein the test file itself is always written ahead of the functionality of said solution. This in order to adhere to the principles of test-driven development. Also it allows me to practice and test out the different assertions offered by the given testing library.

Additionally, the test files provide a cohesive code coverage which is then evaluated in the pipeline set up for this project whenever a new commit is merged to the repository.

### Practice & Elevation

Not only do I get to practice (and repeat quite frequently) long established coding practices in TypeScript, but the katas allow, in certain instances, for me to learn something new—for instance the many utility types offered in TypeScript (some which may otherwise find little leverage in production applications).
