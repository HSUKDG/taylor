// [도구] node_modules의 PixiJS 파일을 public123/vendor로 복사 (인터넷 CDN 없이 페이지가 동작하도록)
// 실행: npm run vendor
import { copyFileSync, mkdirSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

// 프로젝트 폴더와 복사할 위치
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const out = path.join(root, 'public123', 'vendor');
mkdirSync(out, { recursive: true });
// 브라우저용 PixiJS 본체 + 디버깅용 소스맵 복사
for (const f of ['pixi.min.mjs', 'pixi.min.mjs.map']) {
  copyFileSync(path.join(root, 'node_modules', 'pixi.js', 'dist', f), path.join(out, f));
}
console.log('copied pixi.js ->', out);
