// [공용] 3×5 픽셀 글꼴: 숫자와 기호를 Graphics 사각형으로 찍음
// 글꼴 파일을 쓰면 작은 크기에서 가장자리가 흐려짐. 픽셀 아트 화면에서는 직접 찍는 편이 선명함
// 쓰는 곳: effects/floating-text.js(떠오르는 숫자), effects/gold-counter.js(금 카운터)
// 사용:
//   const g = new Graphics();
//   drawPixelText(g, '+12', { color: 0xffd860, shadow: 0x3a2410 });
//   g.position.set(x, y);   // (x, y) = 글자 왼쪽 위
//   const w = pixelTextWidth('+12');

// 글자마다 5줄 × 3칸. '#' = 칠함
const GLYPHS = {
  0: ['###', '#.#', '#.#', '#.#', '###'],
  1: ['.#.', '##.', '.#.', '.#.', '###'],
  2: ['###', '..#', '###', '#..', '###'],
  3: ['###', '..#', '.##', '..#', '###'],
  4: ['#.#', '#.#', '###', '..#', '..#'],
  5: ['###', '#..', '###', '..#', '###'],
  6: ['###', '#..', '###', '#.#', '###'],
  7: ['###', '..#', '.#.', '.#.', '.#.'],
  8: ['###', '#.#', '###', '#.#', '###'],
  9: ['###', '#.#', '###', '..#', '###'],
  '+': ['...', '.#.', '###', '.#.', '...'],
  '-': ['...', '...', '###', '...', '...'],
  x: ['...', '#.#', '.#.', '#.#', '...'],
  '!': ['.#.', '.#.', '.#.', '...', '.#.'],
  ' ': ['...', '...', '...', '...', '...'],
};
export const GLYPH_W = 3, GLYPH_H = 5, GLYPH_GAP = 1;

// 글자 폭 (px): 글자 3칸 + 사이 1칸
export const pixelTextWidth = (text) => Math.max(0, String(text).length * (GLYPH_W + GLYPH_GAP) - GLYPH_GAP);

// g에 text를 찍음 (g는 비우고 다시 그림). shadow를 주면 오른쪽 아래 1px 그림자
export function drawPixelText(g, text, { color = 0xffffff, shadow = null } = {}) {
  g.clear();
  const layers = shadow == null ? [[0, color]] : [[1, shadow], [0, color]];
  for (const [off, c] of layers) {
    let cx = 0;
    for (const ch of String(text)) {
      const rows = GLYPHS[ch] ?? GLYPHS[' '];
      rows.forEach((row, y) => {
        for (let x = 0; x < GLYPH_W; x++) if (row[x] === '#') g.rect(cx + x + off, y + off, 1, 1);
      });
      cx += GLYPH_W + GLYPH_GAP;
    }
    g.fill(c);
  }
  return g;
}
