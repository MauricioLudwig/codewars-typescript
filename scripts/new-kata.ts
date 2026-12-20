import { access, mkdir, writeFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';

const USAGE =
  'Usage: npm run new -- --kyu <1-8> --name "<kata name>" (or -k / -n)';

export const parseKyu = (value: string | undefined): number => {
  const trimmed = value?.trim() ?? '';
  if (!/^[1-8]$/.test(trimmed)) {
    throw new Error(
      `Invalid --kyu value "${value ?? ''}". Expected an integer from 1 to 8.`
    );
  }
  return Number(trimmed);
};

export const slugify = (name: string | undefined): string => {
  const slug = (name ?? '')
    .trim()
    .toLowerCase()
    .replace(/['’]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');

  if (!slug) {
    throw new Error(
      'Invalid --name value. Provide a kata name containing letters or numbers.'
    );
  }

  return slug;
};

export const parseCliArgs = (argv: string[]): { kyu: number; slug: string } => {
  const { values } = parseArgs({
    args: argv,
    options: {
      kyu: { type: 'string', short: 'k' },
      name: { type: 'string', short: 'n' }
    },
    strict: true
  });

  return {
    kyu: parseKyu(values.kyu),
    slug: slugify(values.name)
  };
};

const exists = async (filePath: string): Promise<boolean> => {
  try {
    await access(filePath);
    return true;
  } catch {
    return false;
  }
};

export const createKataFiles = async (
  kyu: number,
  slug: string,
  rootDir: string = process.cwd()
): Promise<{ solutionPath: string; testPath: string }> => {
  const folder = `${kyu}-kyu`;
  const dirPath = join(rootDir, folder);
  const solutionPath = `${folder}/${slug}.ts`;
  const testPath = `${folder}/${slug}.test.ts`;
  const fullSolutionPath = join(rootDir, solutionPath);
  const fullTestPath = join(rootDir, testPath);

  if (await exists(fullSolutionPath)) {
    throw new Error(`File already exists: ${solutionPath}`);
  }
  if (await exists(fullTestPath)) {
    throw new Error(`File already exists: ${testPath}`);
  }

  await mkdir(dirPath, { recursive: true });
  await writeFile(fullSolutionPath, '', { encoding: 'utf8', flag: 'wx' });
  await writeFile(
    fullTestPath,
    `describe('${slug}', () => {\n  test.todo('should solve ${slug}');\n});\n`,
    {
      encoding: 'utf8',
      flag: 'wx'
    }
  );

  return { solutionPath, testPath };
};

const isDirectRun =
  process.argv[1] !== undefined &&
  resolve(process.argv[1]) === fileURLToPath(import.meta.url);

if (isDirectRun) {
  try {
    const { kyu, slug } = parseCliArgs(process.argv.slice(2));
    const { solutionPath, testPath } = await createKataFiles(kyu, slug);

    console.log(`Created:\n  ${solutionPath}\n  ${testPath}\n`);
    console.log(`Start TDD:\n  npm run test:watch -- ${slug}`);
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    console.error(`Error: ${message}\n${USAGE}`);
    process.exitCode = 1;
  }
}
