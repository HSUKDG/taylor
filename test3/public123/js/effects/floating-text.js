// [효과·UI 피드백] 떠오르는 숫자 (floatingText)
// 얻은 양이나 피해량을 그 자리에서 숫자로 띄움. 톡 튀어 오르고(위로 가다 느려짐) 위에서 잠깐 멈췄다 사라짐
// 결과를 눈으로 바로 읽게 해 줌 ('+1', '-12', 'x2' 등)
// 에셋: 그림 파일 없음. core/pixel-font.js의 3×5 픽셀 글꼴로 Graphics에 찍음
// 사용:
//   const texts = createFloatingText();
//   world.addChild(texts.container);
//   얻은 순간: texts.spawn(x, y, '+1');            // (x, y) = 글자 가운데 아래
//   매 프레임: texts.update(dt);
import { Container, Graphics } from '../../vendor/pixi.min.mjs';
import { drawPixelText, pixelTextWidth, GLYPH_H } from '../core/pixel-font.js';

export function createFloatingText({ rise = 12, life = 900, color = 0xffd860, shadow = 0x2a1808 } = {}) {
  const container = new Container();
  const items = []; // { g, x, y, age }
  return {
    container,
    // text: 띄울 글자 (숫자, + - x !), color: 글자 색
    spawn(x, y, text, { color: c = color } = {}) {
      const g = drawPixelText(new Graphics(), text, { color: c, shadow });
      container.addChild(g);
      items.push({ g, x: Math.round(x - pixelTextWidth(text) / 2), y: Math.round(y - GLYPH_H), age: 0 });
    },
    update(dt) {
      for (let i = items.length - 1; i >= 0; i--) {
        const it = items[i];
        it.age += dt;
        const p = it.age / life;
        if (p >= 1) { it.g.destroy(); items.splice(i, 1); continue; }
        const up = 1 - (1 - Math.min(1, p / 0.45)) ** 3;       // 앞 45% 동안 위로 (끝이 느려짐)
        it.g.position.set(it.x, Math.round(it.y - rise * up));  // 정수 픽셀
        it.g.alpha = p < 0.7 ? 1 : 1 - (p - 0.7) / 0.3;         // 마지막 30% 동안 흐려짐
      }
    },
    get count() { return items.length; },
    reset() { for (const it of items) it.g.destroy(); items.length = 0; },
  };
}
