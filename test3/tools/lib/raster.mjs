// [도구 라이브러리] 코드로 픽셀 아트를 그리는 작은 RGBA 도화지 + 색·노이즈 도우미
// tools/gen-sprites.mjs 와 tools/lib/sheet.mjs 에서 사용

// '#rrggbb' (+ 투명도 0~255) -> [r, g, b, a]
export const hex = (h, a = 255) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16), a];

// 결정적 2D 해시 -> 0~1 값. 같은 입력이면 항상 같은 값이라 매번 똑같은 그림이 나옴
export function hash(x, y, s = 0) {
  let h = (x * 374761393 + y * 668265263 + s * 2147483647) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
}

// 픽셀 그림 한 장: w×h 크기, d에 RGBA 바이트를 줄 순서대로 저장
export class Img {
  constructor(w, h) { this.w = w; this.h = h; this.d = new Uint8Array(w * h * 4); }
  // (x, y)에 색 찍기 (그림 밖이면 무시)
  set(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 0 || y < 0 || x >= this.w || y >= this.h) return;
    const i = (y * this.w + x) * 4;
    this.d[i] = c[0]; this.d[i + 1] = c[1]; this.d[i + 2] = c[2]; this.d[i + 3] = c[3];
  }
  // (x, y)의 색 읽기 (밖이면 투명)
  get(x, y) {
    if (x < 0 || y < 0 || x >= this.w || y >= this.h) return [0, 0, 0, 0];
    const i = (y * this.w + x) * 4;
    return [this.d[i], this.d[i + 1], this.d[i + 2], this.d[i + 3]];
  }
  // (x, y)의 투명도만 읽기 (밖이면 0)
  alpha(x, y) { return (x < 0 || y < 0 || x >= this.w || y >= this.h) ? 0 : this.d[(y * this.w + x) * 4 + 3]; }
  // 사각형 채우기
  rect(x, y, w, h, c) { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) this.set(x + i, y + j, c); }
  // 원 채우기 (중심 cx, cy, 반지름 r)
  disc(cx, cy, r, c) {
    for (let y = Math.floor(cy - r); y <= Math.ceil(cy + r); y++)
      for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x++)
        if ((x - cx) ** 2 + (y - cy) ** 2 <= r * r) this.set(x, y, c);
  }
  // 두께 있는 선: 선을 따라가며 th×th 정사각형 붓을 찍음
  line(x0, y0, x1, y1, c, th = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * 2));
    const o = Math.floor((th - 1) / 2);
    for (let k = 0; k <= n; k++) {
      const x = Math.round(x0 + ((x1 - x0) * k) / n), y = Math.round(y0 + ((y1 - y0) * k) / n);
      this.rect(x - o, y - o, th, th, c);
    }
  }
  // 외곽선: 불투명 픽셀 둘레의 빈칸에 1px 테두리를 그림
  outline(c) {
    const add = [];
    for (let y = 0; y < this.h; y++) for (let x = 0; x < this.w; x++) {
      if (this.alpha(x, y)) continue;
      if (this.alpha(x - 1, y) || this.alpha(x + 1, y) || this.alpha(x, y - 1) || this.alpha(x, y + 1)) add.push([x, y]);
    }
    for (const [x, y] of add) this.set(x, y, c);
  }
  // 다른 그림(src)을 (dx, dy)에 덮어 그리기 (투명 픽셀은 건너뜀)
  blit(src, dx, dy) {
    for (let y = 0; y < src.h; y++) for (let x = 0; x < src.w; x++) {
      const c = src.get(x, y);
      if (c[3]) this.set(dx + x, dy + y, c);
    }
  }
}
