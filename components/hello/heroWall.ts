import fs from 'node:fs';
import path from 'node:path';

import projectData from '@/content/project.json';

/**
 * 首页 hero 图片墙布局数据。
 * 总墙高固定 644px（较原 700px 降低 8%），所有列上下边界严格对齐，但列内 tiles 数量不固定：
 * - 竖图 1 张占满整列（644px）
 * - 横图列可叠 2 张或 3 张，每张高度根据总数自动均分（扣除缝隙）
 * 2 张横图时每张 ≈ 317px，3 张时每张 ≈ 208px，形成疏密节奏。
 */

export type WallTileData = {
  src: string;
  /** 原始宽高比（宽 / 高） */
  ratio: number;
  /** 该 tile 在列内的实际高度（px） */
  spanH: number;
  title: string;
  description?: string;
  github?: string;
  online?: string;
};

export type WallColumnData = {
  /** 桌面端列宽（px） */
  width: number;
  tiles: WallTileData[];
};

type Project = {
  title: string;
  description?: string;
  github?: string;
  online?: string;
  images?: string[];
};

const GAP = 10;
/** 所有列统一总高度（px） */
const WALL_HEIGHT = 644;

/** 宽高比小于该值视为竖图 */
const PORTRAIT_MAX_RATIO = 1.2;
/** 同列横图的宽高比允许偏差 */
const RATIO_TOLERANCE = 0.15;
const MAX_TALL_COLUMNS = 4;
const MAX_WIDE_COLUMNS = 4;

/** 根据列内 tile 数量，计算每张 tile 的实际高度（总高扣除缝隙后均分） */
function tileHeightFor(count: number): number {
  return (WALL_HEIGHT - (count - 1) * GAP) / count;
}

function readImageRatio(src: string): number | null {
  const file = path.join(process.cwd(), 'public', src);
  if (!fs.existsSync(file)) return null;

  const buf = fs.readFileSync(file);

  // PNG
  if (buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47) {
    return buf.readUInt32BE(16) / buf.readUInt32BE(20);
  }

  // JPEG：扫描 SOF 段读取尺寸
  if (buf[0] === 0xff && buf[1] === 0xd8) {
    let i = 2;
    while (i + 9 < buf.length) {
      if (buf[i] !== 0xff) {
        i += 1;
        continue;
      }
      const marker = buf[i + 1];
      // 无长度字段的标记
      if (marker === 0x01 || marker === 0xd8 || (marker >= 0xd0 && marker <= 0xd7)) {
        i += 2;
        continue;
      }
      const isSof =
        marker >= 0xc0 && marker <= 0xcf && marker !== 0xc4 && marker !== 0xc8 && marker !== 0xcc;
      if (isSof) return buf.readUInt16BE(i + 7) / buf.readUInt16BE(i + 5);
      i += 2 + buf.readUInt16BE(i + 2);
    }
  }

  return null;
}

function buildWall(): WallColumnData[] {
  const tallItems: WallTileData[] = [];
  const wideColumns: WallColumnData[] = [];
  const used = new Set<string>();
  /** 横图列交替使用 2 张 / 3 张，打破规律 */
  let wideCounter = 0;

  for (const project of projectData as Project[]) {
    const portraits: { src: string; ratio: number }[] = [];
    const landscapes: { src: string; ratio: number }[] = [];

    for (const src of project.images ?? []) {
      if (used.has(src)) continue;
      const ratio = readImageRatio(src);
      if (!ratio) continue;
      (ratio < PORTRAIT_MAX_RATIO ? portraits : landscapes).push({ src, ratio });
    }

    // 每个项目最多贡献一张竖图（取最接近常见手机截图比例的一张）
    if (portraits.length > 0) {
      const pick = portraits.sort((a, b) => Math.abs(a.ratio - 0.56) - Math.abs(b.ratio - 0.56))[0];
      used.add(pick.src);
      tallItems.push({
        src: pick.src,
        ratio: pick.ratio,
        spanH: WALL_HEIGHT,
        title: project.title,
        description: project.description || undefined,
        github: project.github || undefined,
        online: project.online || undefined,
      });
    }

    // 横图列交替凑 2 张或 3 张，让列内疏密有致
    const targetCount = wideCounter % 2 === 0 ? 3 : 2;
    if (landscapes.length >= targetCount) {
      const base = landscapes[0];
      const group = landscapes
        .filter((item) => Math.abs(item.ratio - base.ratio) / base.ratio <= RATIO_TOLERANCE)
        .slice(0, targetCount);
      if (group.length === targetCount) {
        group.forEach((item) => used.add(item.src));
        const avgRatio = group.reduce((sum, item) => sum + item.ratio, 0) / group.length;
        const h = tileHeightFor(targetCount);
        wideColumns.push({
          width: Math.round(h * avgRatio),
          tiles: group.map((item) => ({
            src: item.src,
            ratio: item.ratio,
            spanH: h,
            title: project.title,
            description: project.description || undefined,
            github: project.github || undefined,
            online: project.online || undefined,
          })),
        });
        wideCounter += 1;
      }
    }
  }

  const tallColumns = tallItems.slice(0, MAX_TALL_COLUMNS).map<WallColumnData>((tile) => ({
    width: Math.round(WALL_HEIGHT * tile.ratio),
    tiles: [tile],
  }));
  const wide = wideColumns.slice(0, MAX_WIDE_COLUMNS);

  // 竖图列与横图列交替，保持疏密节奏
  const columns: WallColumnData[] = [];
  const maxLength = Math.max(tallColumns.length, wide.length);
  for (let i = 0; i < maxLength; i += 1) {
    if (tallColumns[i]) columns.push(tallColumns[i]);
    if (wide[i]) columns.push(wide[i]);
  }

  return columns;
}

const wall = buildWall();

export default wall;
