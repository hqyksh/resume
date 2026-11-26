import fs from 'node:fs';
import path from 'node:path';

import projectData from '@/content/project.json';

/**
 * 首页 hero 图片墙布局数据。
 *
 * 不再是「每列等高 + 列内均分」的规整网格，而是错落的瀑布墙：
 * - 列宽由首图宽高比推出（约 150–430px），列内所有图保持同一宽度；
 * - 列内放 2–4 张图，每张高度随原图比例自然变化（约 110–360px），不再出现整列高的超大图；
 * - 每列总高略大于可见墙高，并按不同比例上下裁切，列与列之间顶部/底部自然错开；
 * - 全墙共用同一间距与上下渐变遮罩，整体仍是一块完整的图墙。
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
  /** 该列相对墙体顶部的垂直偏移（px），负值表示向上溢出、由外层裁切 */
  offset: number;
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
/** 桌面端可见墙高（px） */
const WALL_HEIGHT = 644;
/** 每列都略高于可见区域，上下裁切后不会露缝 */
const MIN_COLUMN_H = WALL_HEIGHT + 80;
const MAX_COLUMN_H = 900;

const MIN_TILE_H = 110;
const MAX_TILE_H = 370;
const MIN_TILE_W = 150;
const MAX_TILE_W = 430;

const MAX_COLUMNS = 13;

/** 列宽节奏：宽窄穿插，再叠加随机抖动，避免出现固定模板 */
const WIDTH_RHYTHM = [320, 190, 400, 240, 170, 360, 210, 430, 280, 160, 340, 220, 380];

/** 固定种子的伪随机数，保证服务端多次渲染与两份循环副本布局完全一致 */
function createRandom(seed: number) {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function shuffle<T>(items: T[], random: () => number): T[] {
  const result = items.slice();
  for (let i = result.length - 1; i > 0; i -= 1) {
    const j = Math.floor(random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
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
  const random = createRandom(20261126);
  const seen = new Set<string>();
  const pool: { src: string; ratio: number; project: Project }[] = [];

  for (const project of projectData as Project[]) {
    for (const src of project.images ?? []) {
      if (seen.has(src)) continue;
      const ratio = readImageRatio(src);
      if (!ratio) continue;
      seen.add(src);
      pool.push({ src, ratio, project });
    }
  }

  // 打散顺序，避免同一项目的截图扎堆
  const shuffled = shuffle(pool, random);
  const used = new Set<string>();
  const columns: WallColumnData[] = [];

  for (let columnIndex = 0; columnIndex < MAX_COLUMNS; columnIndex += 1) {
    // 先定列宽（在节奏基础上做小幅抖动），再从图池里挑高度合适的图填满这一列
    const rhythm = WIDTH_RHYTHM[columnIndex % WIDTH_RHYTHM.length];
    const width = Math.round(
      Math.min(MAX_TILE_W, Math.max(MIN_TILE_W, rhythm + (random() - 0.5) * 40)),
    );
    const targetH = 700 + random() * 140;

    const picked: typeof pool = [];
    let totalH = 0;

    for (const item of shuffled) {
      if (picked.length >= 5) break;
      if (used.has(item.src)) continue;

      const h = Math.round(width / item.ratio);
      if (h < MIN_TILE_H || h > MAX_TILE_H) continue;
      if (totalH + GAP + h > MAX_COLUMN_H) continue;

      totalH += (picked.length > 0 ? GAP : 0) + h;
      picked.push(item);

      if (picked.length >= 2 && totalH >= targetH) break;
    }

    // 太短或只凑到一张的列会露出空档，整列放弃
    if (picked.length < 2 || totalH < MIN_COLUMN_H) continue;

    picked.forEach((item) => used.add(item.src));

    // 超出可见高度的部分按不同比例上下裁切，列与列自然错落
    const overflow = Math.max(0, totalH - WALL_HEIGHT);
    const offset = -Math.round(overflow * (0.2 + random() * 0.6));

    columns.push({
      width,
      offset,
      tiles: picked.map((item) => ({
        src: item.src,
        ratio: item.ratio,
        spanH: Math.round(width / item.ratio),
        title: item.project.title,
        description: item.project.description || undefined,
        github: item.project.github || undefined,
        online: item.project.online || undefined,
      })),
    });
  }

  return columns;
}

const wall = buildWall();

export default wall;
