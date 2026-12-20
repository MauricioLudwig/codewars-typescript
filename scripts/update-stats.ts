import { mkdir, readdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

export const KYU_LEVELS = [1, 2, 3, 4, 5, 6, 7, 8] as const;

export type Kyu = (typeof KYU_LEVELS)[number];
export type Belt = 'purple' | 'blue' | 'yellow' | 'white';
export type Theme = 'dark' | 'light';

export const KYU_WEIGHTS: Record<Kyu, number> = {
  1: 1097,
  2: 404,
  3: 149,
  4: 55,
  5: 21,
  6: 8,
  7: 3,
  8: 2
};

export const KYU_BELTS: Record<Kyu, Belt> = {
  1: 'purple',
  2: 'purple',
  3: 'blue',
  4: 'blue',
  5: 'yellow',
  6: 'yellow',
  7: 'white',
  8: 'white'
};

export type BeltTierDefinition = {
  belt: Belt;
  label: string;
  kyus: readonly [Kyu, Kyu];
};

export const BELT_TIERS: readonly BeltTierDefinition[] = [
  { belt: 'purple', label: '1–2 kyu', kyus: [1, 2] },
  { belt: 'blue', label: '3–4 kyu', kyus: [3, 4] },
  { belt: 'yellow', label: '5–6 kyu', kyus: [5, 6] },
  { belt: 'white', label: '7–8 kyu', kyus: [7, 8] }
];

export const STATS_ASSET_PATHS: Record<Theme, string> = {
  dark: '.github/assets/stats-dark.svg',
  light: '.github/assets/stats-light.svg'
};

export const filePattern = /^[a-z0-9-]+\.ts$/;

export type KyuRow = {
  kyu: Kyu;
  belt: Belt;
  count: number;
  weight: number;
  score: number;
};

export type BeltTierSummary = {
  belt: Belt;
  label: string;
  count: number;
  score: number;
};

export type KataStats = {
  rows: KyuRow[];
  tiers: BeltTierSummary[];
  totalKatas: number;
  totalScore: number;
  hardestKyu: Kyu | null;
};

type BeltPalette = {
  accent: string;
  text: string;
  tint: string;
  tintOpacity: string;
  border: string;
};

type ThemePalette = {
  bg: string;
  surface: string;
  border: string;
  divider: string;
  textPrimary: string;
  textSecondary: string;
  textMuted: string;
  belts: Record<Belt, BeltPalette>;
};

const PALETTES: Record<Theme, ThemePalette> = {
  dark: {
    bg: '#161b22',
    surface: '#0d1117',
    border: '#30363d',
    divider: '#2b313a',
    textPrimary: '#e6edf3',
    textSecondary: '#9198a1',
    textMuted: '#848d97',
    belts: {
      purple: {
        accent: '#a371f7',
        text: '#d2a8ff',
        tint: '#a371f7',
        tintOpacity: '0.16',
        border: '#8957e5'
      },
      blue: {
        accent: '#58a6ff',
        text: '#79c0ff',
        tint: '#388bfd',
        tintOpacity: '0.16',
        border: '#388bfd'
      },
      yellow: {
        accent: '#e3b341',
        text: '#f2cc60',
        tint: '#d29922',
        tintOpacity: '0.16',
        border: '#bb8009'
      },
      white: {
        accent: '#9ea7b3',
        text: '#c9d1d9',
        tint: '#8b949e',
        tintOpacity: '0.14',
        border: '#6e7681'
      }
    }
  },
  light: {
    bg: '#ffffff',
    surface: '#f6f8fa',
    border: '#d0d7de',
    divider: '#d8dee4',
    textPrimary: '#1f2328',
    textSecondary: '#59636e',
    textMuted: '#656d76',
    belts: {
      purple: {
        accent: '#8250df',
        text: '#6639ba',
        tint: '#8250df',
        tintOpacity: '0.10',
        border: '#a475f9'
      },
      blue: {
        accent: '#0969da',
        text: '#0550ae',
        tint: '#0969da',
        tintOpacity: '0.10',
        border: '#54aeff'
      },
      yellow: {
        accent: '#d4a017',
        text: '#8a5f00',
        tint: '#d4a017',
        tintOpacity: '0.14',
        border: '#d4a017'
      },
      white: {
        accent: '#6e7781',
        text: '#424a53',
        tint: '#6e7781',
        tintOpacity: '0.11',
        border: '#afb8c1'
      }
    }
  }
};

const SVG_WIDTH = 640;
const SVG_HEIGHT = 404;
const TRACK_X = 98;
const TRACK_WIDTH = 328;
const MIN_BAR_WIDTH = 8;

const isNodeError = (err: unknown): err is NodeJS.ErrnoException =>
  err instanceof Error && 'code' in err;

export const formatNumber = (value: number): string =>
  String(Math.trunc(value)).replace(/\B(?=(\d{3})+(?!\d))/g, ',');

export const escapeXml = (value: string): string =>
  value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');

export const countKatasByKyu = async (
  kyu: Kyu,
  rootDir: string = process.cwd()
): Promise<number> => {
  const directory = join(rootDir, `${kyu}-kyu`);

  try {
    const files = await readdir(directory);
    const candidates = files.filter((file) => filePattern.test(file));
    const contents = await Promise.all(
      candidates.map((file) => readFile(join(directory, file), 'utf8'))
    );
    return contents.filter((content) => content.trim().length > 0).length;
  } catch (err) {
    if (isNodeError(err) && err.code === 'ENOENT') {
      return 0;
    }
    throw err;
  }
};

export const collectKataStats = async (
  rootDir: string = process.cwd()
): Promise<KataStats> => {
  const counts = await Promise.all(
    KYU_LEVELS.map(async (kyu) => ({
      kyu,
      count: await countKatasByKyu(kyu, rootDir)
    }))
  );

  const rows: KyuRow[] = counts.map(({ kyu, count }) => {
    const weight = KYU_WEIGHTS[kyu];
    return {
      kyu,
      belt: KYU_BELTS[kyu],
      count,
      weight,
      score: count * weight
    };
  });

  const tiers: BeltTierSummary[] = BELT_TIERS.map(({ belt, label, kyus }) => {
    const matching = rows.filter((row) => kyus.includes(row.kyu));
    return {
      belt,
      label,
      count: matching.reduce((sum, row) => sum + row.count, 0),
      score: matching.reduce((sum, row) => sum + row.score, 0)
    };
  });

  const totalKatas = rows.reduce((sum, row) => sum + row.count, 0);
  const totalScore = rows.reduce((sum, row) => sum + row.score, 0);
  const hardestRow = rows.find((row) => row.count > 0);
  const hardestKyu = hardestRow ? hardestRow.kyu : null;

  return {
    rows,
    tiers,
    totalKatas,
    totalScore,
    hardestKyu
  };
};

const renderBeltPills = (
  tiers: BeltTierSummary[],
  palette: ThemePalette
): string =>
  tiers
    .map((tier, index) => {
      const pillX = 24 + index * 150;
      const pillY = 74;
      const beltColors = palette.belts[tier.belt];
      const active = tier.count > 0;
      const strokeColor = active ? beltColors.border : palette.divider;
      const strokeOpacity = active ? '0.65' : '1';
      const contentOpacity = active ? '' : ' opacity="0.55"';
      const countColor = active ? beltColors.text : palette.textMuted;
      const diamondX = pillX + 16;
      const diamondY = pillY + 17;

      return [
        `  <g${contentOpacity}>`,
        `    <rect x="${pillX}" y="${pillY}" width="142" height="34" rx="8" fill="${palette.surface}" stroke="${strokeColor}" stroke-opacity="${strokeOpacity}" />`,
        `    <polygon points="${diamondX},${diamondY - 5} ${diamondX + 5},${diamondY} ${diamondX},${diamondY + 5} ${diamondX - 5},${diamondY}" fill="${beltColors.accent}" />`,
        `    <text x="${pillX + 28}" y="${pillY + 21}" class="sans pill-label" fill="${palette.textSecondary}">${escapeXml(tier.label)}</text>`,
        `    <text x="${pillX + 130}" y="${pillY + 21}" text-anchor="end" class="mono pill-count" fill="${countColor}">${escapeXml(formatNumber(tier.count))}</text>`,
        `  </g>`
      ].join('\n');
    })
    .join('\n');

const renderKyuRows = (rows: KyuRow[], palette: ThemePalette): string => {
  const maxScore = Math.max(...rows.map((row) => row.score), 1);

  return rows
    .map((row, index) => {
      const rowY = 136 + index * 28;
      const midY = rowY + 11;
      const beltColors = palette.belts[row.belt];
      const active = row.count > 0;
      const badgeOpacity = active ? '' : ' opacity="0.42"';
      const trackOpacity = active ? '' : ' opacity="0.65"';
      const barWidth =
        row.score === 0
          ? 0
          : Math.max(
              MIN_BAR_WIDTH,
              Math.round((row.score / maxScore) * TRACK_WIDTH)
            );
      const countText = `${formatNumber(row.count)} ${row.count === 1 ? 'kata' : 'katas'}`;
      const scoreText =
        row.score > 0 ? `${formatNumber(row.score)} pts` : '\u2014';

      const hexPoints = [
        `29,${rowY}`,
        `79,${rowY}`,
        `84,${midY}`,
        `79,${rowY + 22}`,
        `29,${rowY + 22}`,
        `24,${midY}`
      ].join(' ');

      const lines = [
        `  <g>`,
        `    <g${badgeOpacity}>`,
        `      <polygon points="${hexPoints}" fill="${beltColors.tint}" fill-opacity="${beltColors.tintOpacity}" stroke="${beltColors.border}" stroke-width="1.2" />`,
        `      <text x="54" y="${rowY + 15}" text-anchor="middle" class="mono badge-text" fill="${beltColors.text}">${escapeXml(`${row.kyu} kyu`)}</text>`,
        `    </g>`,
        `    <rect x="${TRACK_X}" y="${rowY + 5}" width="${TRACK_WIDTH}" height="12" rx="6" fill="${palette.surface}" stroke="${palette.divider}"${trackOpacity} />`
      ];

      if (barWidth > 0) {
        lines.push(
          `    <rect x="${TRACK_X}" y="${rowY + 5}" width="${barWidth}" height="12" rx="6" fill="${beltColors.accent}" />`
        );
      }

      lines.push(
        `    <text x="524" y="${rowY + 15}" text-anchor="end" class="mono row-count" fill="${active ? palette.textPrimary : palette.textMuted}"${active ? '' : ' opacity="0.7"'}>${escapeXml(countText)}</text>`,
        `    <text x="616" y="${rowY + 15}" text-anchor="end" class="mono row-score" fill="${active ? palette.textSecondary : palette.textMuted}"${active ? '' : ' opacity="0.6"'}>${escapeXml(scoreText)}</text>`,
        `  </g>`
      );

      return lines.join('\n');
    })
    .join('\n');
};

export const renderStatsSvg = (stats: KataStats, theme: Theme): string => {
  const palette = PALETTES[theme];
  const hardestText =
    stats.hardestKyu !== null ? `${stats.hardestKyu} kyu` : '\u2014';
  const hardestColor =
    stats.hardestKyu !== null
      ? palette.belts[KYU_BELTS[stats.hardestKyu]].text
      : palette.textMuted;

  const breakdown = stats.rows
    .filter((row) => row.count > 0)
    .map((row) => `${row.kyu} kyu: ${row.count}`)
    .join(', ');
  const description =
    stats.totalKatas > 0
      ? `${stats.totalKatas} katas solved, ${formatNumber(stats.totalScore)} rank score, hardest ${hardestText}. Breakdown: ${breakdown}.`
      : 'No katas solved yet.';

  const footerText =
    'Rank weights: 8k=2 \u00b7 7k=3 \u00b7 6k=8 \u00b7 5k=21 \u00b7 4k=55 \u00b7 3k=149 \u00b7 2k=404 \u00b7 1k=1,097';

  return (
    [
      `<svg xmlns="http://www.w3.org/2000/svg" width="${SVG_WIDTH}" height="${SVG_HEIGHT}" viewBox="0 0 ${SVG_WIDTH} ${SVG_HEIGHT}" fill="none" role="img" aria-labelledby="stats-title stats-desc">`,
      `  <title id="stats-title">Codewars Kata Progress</title>`,
      `  <desc id="stats-desc">${escapeXml(description)}</desc>`,
      `  <style>`,
      `    .sans { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', 'Noto Sans', Helvetica, Arial, sans-serif; }`,
      `    .mono { font-family: ui-monospace, SFMono-Regular, 'SF Mono', Menlo, Consolas, monospace; }`,
      `    .title { font-size: 16px; font-weight: 700; }`,
      `    .subtitle { font-size: 11.5px; font-weight: 400; }`,
      `    .kpi-value { font-size: 18px; font-weight: 700; }`,
      `    .kpi-label { font-size: 9.5px; font-weight: 600; letter-spacing: 0.06em; }`,
      `    .pill-label { font-size: 11.5px; font-weight: 600; }`,
      `    .pill-count { font-size: 13px; font-weight: 700; }`,
      `    .badge-text { font-size: 11px; font-weight: 700; }`,
      `    .row-count { font-size: 12px; font-weight: 600; }`,
      `    .row-score { font-size: 11.5px; font-weight: 400; }`,
      `    .footer { font-size: 10.5px; font-weight: 400; }`,
      `  </style>`,
      `  <rect x="0.5" y="0.5" width="${SVG_WIDTH - 1}" height="${SVG_HEIGHT - 1}" rx="12" fill="${palette.bg}" stroke="${palette.border}" />`,
      `  <text x="24" y="38" class="sans title" fill="${palette.textPrimary}">Kata Progress</text>`,
      `  <text x="24" y="56" class="sans subtitle" fill="${palette.textSecondary}">Effort-weighted by Codewars rank score</text>`,
      `  <text x="408" y="39" text-anchor="end" class="mono kpi-value" fill="${palette.textPrimary}">${escapeXml(formatNumber(stats.totalKatas))}</text>`,
      `  <text x="408" y="55" text-anchor="end" class="sans kpi-label" fill="${palette.textMuted}">KATAS</text>`,
      `  <line x1="424" y1="24" x2="424" y2="57" stroke="${palette.divider}" />`,
      `  <text x="516" y="39" text-anchor="end" class="mono kpi-value" fill="${palette.textPrimary}">${escapeXml(formatNumber(stats.totalScore))}</text>`,
      `  <text x="516" y="55" text-anchor="end" class="sans kpi-label" fill="${palette.textMuted}">RANK SCORE</text>`,
      `  <line x1="532" y1="24" x2="532" y2="57" stroke="${palette.divider}" />`,
      `  <text x="616" y="39" text-anchor="end" class="mono kpi-value" fill="${hardestColor}">${escapeXml(hardestText)}</text>`,
      `  <text x="616" y="55" text-anchor="end" class="sans kpi-label" fill="${palette.textMuted}">HARDEST</text>`,
      renderBeltPills(stats.tiers, palette),
      `  <line x1="24" y1="122" x2="616" y2="122" stroke="${palette.divider}" />`,
      renderKyuRows(stats.rows, palette),
      `  <line x1="24" y1="368" x2="616" y2="368" stroke="${palette.divider}" />`,
      `  <text x="24" y="388" class="mono footer" fill="${palette.textMuted}">${escapeXml(footerText)}</text>`,
      `</svg>`
    ].join('\n') + '\n'
  );
};

export type SyncStatsResult = {
  stats: KataStats;
  upToDate: boolean;
  staleFiles: string[];
  writtenFiles: string[];
};

const readExistingFile = async (filePath: string): Promise<string | null> => {
  try {
    return await readFile(filePath, 'utf8');
  } catch (err) {
    if (isNodeError(err) && err.code === 'ENOENT') {
      return null;
    }
    throw err;
  }
};

export const syncStatsAssets = async (
  rootDir: string = process.cwd(),
  options: { check?: boolean } = {}
): Promise<SyncStatsResult> => {
  const stats = await collectKataStats(rootDir);
  const themes: readonly Theme[] = ['dark', 'light'];
  const staleFiles: string[] = [];
  const writtenFiles: string[] = [];

  for (const theme of themes) {
    const relativePath = STATS_ASSET_PATHS[theme];
    const fullPath = join(rootDir, relativePath);
    const expected = renderStatsSvg(stats, theme);
    const current = await readExistingFile(fullPath);

    if (current !== expected) {
      staleFiles.push(relativePath);

      if (!options.check) {
        await mkdir(dirname(fullPath), { recursive: true });
        await writeFile(fullPath, expected, 'utf8');
        writtenFiles.push(relativePath);
      }
    }
  }

  return {
    stats,
    upToDate: staleFiles.length === 0,
    staleFiles,
    writtenFiles
  };
};

const isDirectRun =
  process.argv[1] !== undefined &&
  resolve(process.argv[1]) === fileURLToPath(import.meta.url);

if (isDirectRun) {
  const args = process.argv.slice(2);
  const check = args.includes('--check');
  const unknownArgs = args.filter((arg) => arg !== '--check');

  if (unknownArgs.length > 0) {
    console.error(
      `Unknown argument(s): ${unknownArgs.join(', ')}\nUsage: npm run stats [-- --check]`
    );
    process.exitCode = 1;
  } else {
    try {
      const result = await syncStatsAssets(process.cwd(), { check });

      if (check) {
        if (!result.upToDate) {
          console.error(
            `Stats SVGs are out of date:\n  ${result.staleFiles.join('\n  ')}\nRun "npm run stats" to update them.`
          );
          process.exitCode = 1;
        } else {
          console.log('Stats SVGs are up to date.');
        }
      } else if (result.writtenFiles.length > 0) {
        console.log(
          `Updated stats (${result.stats.totalKatas} katas, ${formatNumber(result.stats.totalScore)} rank score):\n  ${result.writtenFiles.join('\n  ')}`
        );
      } else {
        console.log('Stats SVGs are already up to date.');
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      console.error(`Error updating stats: ${message}`);
      process.exitCode = 1;
    }
  }
}
