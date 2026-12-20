import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import {
  collectKataStats,
  countKatasByKyu,
  escapeXml,
  filePattern,
  formatNumber,
  renderStatsSvg,
  STATS_ASSET_PATHS,
  syncStatsAssets
} from './update-stats';

describe('update-stats', () => {
  describe('filePattern', () => {
    test('matches lowercase kebab-case solution files', () => {
      expect(filePattern.test('hello-world.ts')).toBe(true);
      expect(filePattern.test('hello-world-123.ts')).toBe(true);
    });

    test('rejects test, data, and non-kebab files', () => {
      expect(filePattern.test('hello-world-123.test.ts')).toBe(false);
      expect(filePattern.test('hello-world-123.data.ts')).toBe(false);
      expect(filePattern.test('x_y.ts')).toBe(false);
      expect(filePattern.test('HelloWorld.ts')).toBe(false);
    });
  });

  describe('formatNumber', () => {
    test('formats numbers with deterministic comma separators', () => {
      expect(formatNumber(0)).toBe('0');
      expect(formatNumber(133)).toBe('133');
      expect(formatNumber(1046)).toBe('1,046');
      expect(formatNumber(1097000)).toBe('1,097,000');
    });
  });

  describe('escapeXml', () => {
    test('escapes all XML special characters', () => {
      expect(escapeXml(`<tag attr="1" & '2'>`)).toBe(
        '&lt;tag attr=&quot;1&quot; &amp; &#39;2&#39;&gt;'
      );
    });
  });

  describe('filesystem collection and asset syncing', () => {
    let tempDir: string;

    beforeEach(async () => {
      tempDir = await mkdtemp(join(tmpdir(), 'codewars-stats-'));
    });

    afterEach(async () => {
      await rm(tempDir, { recursive: true, force: true });
    });

    test('countKatasByKyu returns 0 when kyu directory does not exist', async () => {
      expect(await countKatasByKyu(1, tempDir)).toBe(0);
    });

    test('countKatasByKyu counts only non-empty valid solution files', async () => {
      const dir = join(tempDir, '5-kyu');
      await mkdir(dir, { recursive: true });
      const files = [
        'hello-world.ts',
        'hello-world.test.ts',
        'hello-world.data.ts',
        'hello-world-123.ts',
        'hello-world-123.test.ts',
        'x_y.ts'
      ];
      await Promise.all(
        files.map((file) => writeFile(join(dir, file), 'export {};\n', 'utf8'))
      );
      await writeFile(join(dir, 'empty-scaffold.ts'), '', 'utf8');
      await writeFile(join(dir, 'whitespace-only.ts'), '  \n\t ', 'utf8');

      expect(await countKatasByKyu(5, tempDir)).toBe(2);
    });

    test('collectKataStats handles an empty workspace cleanly', async () => {
      const stats = await collectKataStats(tempDir);

      expect(stats.totalKatas).toBe(0);
      expect(stats.totalScore).toBe(0);
      expect(stats.hardestKyu).toBeNull();
      expect(stats.rows).toHaveLength(8);
      expect(stats.tiers.every((tier) => tier.count === 0)).toBe(true);
    });

    test('collectKataStats calculates effort weights, belt tiers, and hardest kyu', async () => {
      await mkdir(join(tempDir, '3-kyu'), { recursive: true });
      await mkdir(join(tempDir, '4-kyu'), { recursive: true });
      await mkdir(join(tempDir, '7-kyu'), { recursive: true });

      await writeFile(
        join(tempDir, '3-kyu', 'defuse-the-bombs.ts'),
        'export {};\n',
        'utf8'
      );
      await writeFile(
        join(tempDir, '3-kyu', 'defuse-the-bombs.test.ts'),
        'export {};\n',
        'utf8'
      );
      await writeFile(
        join(tempDir, '4-kyu', 'strings-mix.ts'),
        'export {};\n',
        'utf8'
      );
      await writeFile(
        join(tempDir, '4-kyu', 'sum-of-intervals.ts'),
        'export {};\n',
        'utf8'
      );
      await writeFile(
        join(tempDir, '7-kyu', 'mumbling.ts'),
        'export {};\n',
        'utf8'
      );

      const stats = await collectKataStats(tempDir);

      expect(stats.totalKatas).toBe(4);
      expect(stats.totalScore).toBe(149 + 2 * 55 + 3);
      expect(stats.hardestKyu).toBe(3);

      const blueTier = stats.tiers.find((tier) => tier.belt === 'blue');
      const whiteTier = stats.tiers.find((tier) => tier.belt === 'white');
      expect(blueTier).toEqual({
        belt: 'blue',
        label: '3–4 kyu',
        count: 3,
        score: 259
      });
      expect(whiteTier).toEqual({
        belt: 'white',
        label: '7–8 kyu',
        count: 1,
        score: 3
      });
    });

    test('renderStatsSvg produces deterministic, safe dark and light SVGs', async () => {
      await mkdir(join(tempDir, '3-kyu'), { recursive: true });
      await mkdir(join(tempDir, '8-kyu'), { recursive: true });
      await writeFile(
        join(tempDir, '3-kyu', 'hard-one.ts'),
        'export {};\n',
        'utf8'
      );
      await writeFile(
        join(tempDir, '8-kyu', 'easy-one.ts'),
        'export {};\n',
        'utf8'
      );

      const stats = await collectKataStats(tempDir);
      const darkSvg = renderStatsSvg(stats, 'dark');
      const lightSvg = renderStatsSvg(stats, 'light');

      expect(darkSvg).toBe(renderStatsSvg(stats, 'dark'));
      expect(lightSvg).toBe(renderStatsSvg(stats, 'light'));
      expect(darkSvg).not.toBe(lightSvg);

      for (const svg of [darkSvg, lightSvg]) {
        expect(svg.endsWith('\n')).toBe(true);
        expect(svg).not.toContain('\r');
        expect(svg).toContain('1 kata');
        expect(svg).toContain('149 pts');
        expect(svg).toContain('3 kyu');
        expect(svg).toContain('width="8"');

        // Security invariants: pure static SVG with zero scripting or external refs
        expect(svg).not.toMatch(/<script/i);
        expect(svg).not.toMatch(/<foreignObject/i);
        expect(svg).not.toMatch(/javascript:/i);
        expect(svg).not.toMatch(/https?:\/\/(?!www\.w3\.org\/2000\/svg)/i);
        expect(svg).not.toMatch(/\bon[a-z]+\s*=/i);
      }
    });

    test('renderStatsSvg handles empty stats without errors', async () => {
      const stats = await collectKataStats(tempDir);
      const svg = renderStatsSvg(stats, 'dark');

      expect(svg).toContain('No katas solved yet.');
      expect(svg).toContain('\u2014');
    });

    test('syncStatsAssets writes assets and detects drift in check mode', async () => {
      await mkdir(join(tempDir, '6-kyu'), { recursive: true });
      await writeFile(
        join(tempDir, '6-kyu', 'sample-kata.ts'),
        'export {};\n',
        'utf8'
      );

      const initialCheck = await syncStatsAssets(tempDir, { check: true });
      expect(initialCheck.upToDate).toBe(false);
      expect(initialCheck.staleFiles).toEqual([
        STATS_ASSET_PATHS.dark,
        STATS_ASSET_PATHS.light
      ]);
      expect(initialCheck.writtenFiles).toEqual([]);

      const writeResult = await syncStatsAssets(tempDir);
      expect(writeResult.upToDate).toBe(false);
      expect(writeResult.writtenFiles).toEqual([
        STATS_ASSET_PATHS.dark,
        STATS_ASSET_PATHS.light
      ]);

      const darkContent = await readFile(
        join(tempDir, STATS_ASSET_PATHS.dark),
        'utf8'
      );
      expect(darkContent).toContain('<svg');

      const syncedCheck = await syncStatsAssets(tempDir, { check: true });
      expect(syncedCheck.upToDate).toBe(true);
      expect(syncedCheck.staleFiles).toEqual([]);

      const noopWrite = await syncStatsAssets(tempDir);
      expect(noopWrite.upToDate).toBe(true);
      expect(noopWrite.writtenFiles).toEqual([]);

      await writeFile(
        join(tempDir, '6-kyu', 'second-kata.ts'),
        'export {};\n',
        'utf8'
      );
      const staleCheck = await syncStatsAssets(tempDir, { check: true });
      expect(staleCheck.upToDate).toBe(false);
      expect(staleCheck.staleFiles).toEqual([
        STATS_ASSET_PATHS.dark,
        STATS_ASSET_PATHS.light
      ]);
    });
  });
});
