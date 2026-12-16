// [효과·UI 피드백] 금 카운터 (goldCounter)
// 화면 구석의 금 개수. 금이 들어오면 숫자가 한 번에 바뀌지 않고 1씩 올라가고(트윈), 아이콘·숫자가 톡 커졌다 돌아옴
// 점수가 '쌓이는' 느낌을 줌. 흔들리지 않는 층(overlay)에 올림
// 에셋: fx.png 의 'nugget' 첫 프레임(아이콘). 숫자는 core/pixel-font.js 픽셀 글꼴
// 사용:
//   const counter = createGoldCounter({ icon: sheets.fx.animations.nugget[0], x: 286, y: 8 });
//   overlay.addChild(counter.container);
//   금을 얻은 순간: counter.add(1);
//   매 프레임: counter.update(dt);
import { Container, Graphics, Sprite } from '../../vendor/pixi.min.mjs';
import { drawPixelText } from '../core/pixel-font.js';

export function createGoldCounter({ icon, x = 0, y = 0, step = 70, pop = 0.35, popTime = 180, color = 0xffe28a } = {}) {
  const container = new Container();
  container.position.set(x, y);
  const iconSprite = new Sprite(icon);
  iconSprite.anchor.set(0.5);
  iconSprite.position.set(3, 3);
  const digits = new Graphics();
  digits.position.set(9, 1);
  container.addChild(iconSprite, digits);

  let target = 0;     // 실제 개수
  let shown = 0;      // 화면에 보이는 개수 (target을 따라 1씩 올라감)
  let sinceStep = 0;
  let sincePop = Infinity;
  const draw = () => drawPixelText(digits, String(shown), { color, shadow: 0x2a1808 });
  draw();

  return {
    container,
    get value() { return target; },
    // n: 더할 개수
    add(n = 1) { target += n; },
    update(dt) {
      sinceStep += dt;
      if (shown !== target && sinceStep >= step) { // step ms마다 1씩 따라감
        shown += Math.sign(target - shown);
        sinceStep = 0;
        sincePop = 0;
        draw();
      }
      sincePop += dt;
      const k = sincePop < popTime ? Math.sin(Math.PI * sincePop / popTime) : 0; // 0 → 1 → 0
      iconSprite.scale.set(1 + pop * k);
      digits.scale.set(1 + pop * 0.6 * k);
    },
    reset() { target = 0; shown = 0; sincePop = Infinity; draw(); },
  };
}
