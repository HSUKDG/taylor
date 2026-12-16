// [도구 라이브러리] 스프라이트 시트 묶기: 같은 크기 칸에 프레임을 넣고, 애니메이션 하나당 한 줄
// <이름>.png + <이름>.json 을 저장 (JSON은 TexturePacker "hash" 형식 = PixiJS Spritesheet가 읽는 형식)
import { writeFileSync } from 'node:fs';
import path from 'node:path';
import { Img } from './raster.mjs';
import { encodePng } from './png.mjs';

const PAD = 2; // 프레임마다 둘러주는 투명 여백(px): 옆 프레임 색이 번지는 것을 막음

// rows: [{ anim: 애니메이션 이름, prefix: 프레임 이름 앞부분, cells: [{ img, duration?, extra? }] }]
//   duration -> 프레임 표시 시간(ms), extra -> 그 프레임 정보에 그대로 추가 (예: 광부 램프 위치)
// meta -> JSON의 meta에 추가 (기준점, 이벤트 프레임 등)
export function packSheet(outDir, name, rows, meta = {}) {
  // 칸 크기 = 가장 큰 프레임 크기, 열 수 = 가장 긴 애니메이션의 프레임 수
  const cw = Math.max(...rows.flatMap((r) => r.cells.map((c) => c.img.w)));
  const ch = Math.max(...rows.flatMap((r) => r.cells.map((c) => c.img.h)));
  const cols = Math.max(...rows.map((r) => r.cells.length));
  const sheet = new Img(cols * (cw + PAD * 2), rows.length * (ch + PAD * 2));
  const frames = {}, animations = {};
  // 프레임을 칸에 하나씩 그려 넣고, 위치·크기를 JSON용으로 기록
  rows.forEach((row, r) => {
    animations[row.anim] = [];
    row.cells.forEach((cell, i) => {
      const x = i * (cw + PAD * 2) + PAD, y = r * (ch + PAD * 2) + PAD;
      sheet.blit(cell.img, x, y);
      const key = `${row.prefix}_${String(i).padStart(2, '0')}`;
      const { w, h } = cell.img;
      frames[key] = {
        frame: { x, y, w, h }, rotated: false, trimmed: false,
        spriteSourceSize: { x: 0, y: 0, w, h }, sourceSize: { w, h },
        ...(cell.duration ? { duration: cell.duration } : {}),
        ...(cell.extra ?? {}),
      };
      animations[row.anim].push(key);
    });
  });
  // PixiJS가 읽는 JSON: frames(프레임 위치), animations(재생 순서), meta(그림 파일 이름 + 추가 정보)
  const json = {
    frames, animations,
    meta: { app: 'tools/gen-sprites.mjs', image: `${name}.png`, format: 'RGBA8888', size: { w: sheet.w, h: sheet.h }, scale: 1, ...meta },
  };
  // PNG와 JSON 파일로 저장
  writeFileSync(path.join(outDir, `${name}.png`), encodePng(sheet));
  writeFileSync(path.join(outDir, `${name}.json`), JSON.stringify(json, null, 2));
  console.log(`${name}: ${Object.keys(frames).length} frames, ${sheet.w}x${sheet.h}`);
  return json;
}
