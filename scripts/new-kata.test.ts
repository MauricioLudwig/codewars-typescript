import { mkdtemp, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createKataFiles, parseCliArgs, parseKyu, slugify } from './new-kata';

describe('new-kata', () => {
  describe('parseKyu', () => {
    const validCases = [
      { input: '1', expected: 1 },
      { input: '7', expected: 7 },
      { input: '8', expected: 8 },
      { input: ' 6 ', expected: 6 }
    ];

    test.for(validCases)(
      'accepts valid kyu "$input"',
      ({ input, expected }) => {
        expect(parseKyu(input)).toBe(expected);
      }
    );

    const invalidCases = [
      { label: 'undefined', input: undefined },
      { label: 'empty string', input: '' },
      { label: '0', input: '0' },
      { label: '9', input: '9' },
      { label: 'decimal', input: '7.5' },
      { label: 'with suffix', input: '7-kyu' },
      { label: 'non-numeric', input: 'abc' }
    ];

    test.for(invalidCases)('rejects $label', ({ input }) => {
      expect(() => parseKyu(input)).toThrow(/Expected an integer from 1 to 8/);
    });
  });

  describe('slugify', () => {
    const cases = [
      {
        input: 'Adding Values of Arrays in a Shifted Way',
        expected: 'adding-values-of-arrays-in-a-shifted-way'
      },
      {
        input: "A wolf in sheep's clothing",
        expected: 'a-wolf-in-sheeps-clothing'
      },
      {
        input: 'Sorted? yes? no? how?',
        expected: 'sorted-yes-no-how'
      },
      {
        input: '  Your order, please!  ',
        expected: 'your-order-please'
      },
      {
        input: 'Digital Cypher Vol. 2',
        expected: 'digital-cypher-vol-2'
      }
    ];

    test.for(cases)('slugifies "$input"', ({ input, expected }) => {
      expect(slugify(input)).toBe(expected);
    });

    test('throws on empty or punctuation-only names', () => {
      expect(() => slugify('')).toThrow(/Invalid --name/);
      expect(() => slugify('???')).toThrow(/Invalid --name/);
    });
  });

  describe('parseCliArgs', () => {
    test('parses long flags', () => {
      expect(parseCliArgs(['--kyu', '7', '--name', 'My Kata'])).toEqual({
        kyu: 7,
        slug: 'my-kata'
      });
    });

    test('parses short flags', () => {
      expect(parseCliArgs(['-k', '5', '-n', "Bob's Test"])).toEqual({
        kyu: 5,
        slug: 'bobs-test'
      });
    });
  });

  describe('createKataFiles', () => {
    let tempDir: string;

    beforeEach(async () => {
      tempDir = await mkdtemp(join(tmpdir(), 'codewars-new-kata-'));
    });

    afterEach(async () => {
      await rm(tempDir, { recursive: true, force: true });
    });

    test('creates an empty solution file and minimal test file', async () => {
      const result = await createKataFiles(2, 'sample-kata', tempDir);

      expect(result).toEqual({
        solutionPath: '2-kyu/sample-kata.ts',
        testPath: '2-kyu/sample-kata.test.ts'
      });

      const solutionContent = await readFile(
        join(tempDir, result.solutionPath),
        'utf8'
      );
      const testContent = await readFile(
        join(tempDir, result.testPath),
        'utf8'
      );

      expect(solutionContent).toBe('');
      expect(testContent).toBe(
        "describe('sample-kata', () => {\n  test.todo('should solve sample-kata');\n});\n"
      );
    });

    test('refuses to overwrite existing kata files', async () => {
      await createKataFiles(7, 'duplicate-kata', tempDir);

      await expect(
        createKataFiles(7, 'duplicate-kata', tempDir)
      ).rejects.toThrow(/File already exists/);
    });
  });
});
