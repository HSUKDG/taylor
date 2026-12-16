// [효과·타격감] 화면 번쩍임 (screenFlash)
// 화면 전체를 덮는 밝은 사각형을 더하기 합성(add)으로 잠깐 겹침. 0.18초 동안 0.22 → 0
// 흔들리지 않는 맨 위 층에 올려야 화면 흔들림과 같이 움직이지 않음
// 그림 없음: 코드로 그린 사각형(Graphics)
// 사용:
//   const flash = createScreenFlash({ width: 320, height: 180 });
//   overlay.addChild(flash.graphic);
//   부서질 때: flash.trigger();
//   매 프레임: flash.update(dt);
import { Graphics } from '../../vendor/pixi.min.mjs';

export function createScreenFlash({ width, height, color = 0xfff2d8 }) {
  const graphic = new Graphics().rect(0, 0, width, height).fill(color);
  graphic.blendMode = 'add';
  graphic.alpha = 0;
  let since = Infinity;
  let opt = { peak: 0.22, duration: 180 };
  return {
    graphic,
    // peak: 가장 밝을 때 투명도, duration: 길이(ms)
    trigger({ peak = 0.22, duration = 180 } = {}) { since = 0; opt = { peak, duration }; },
    update(dt) {
      since += dt;
      graphic.alpha = since < opt.duration ? opt.peak * (1 - since / opt.duration) : 0;
    },
    reset() { since = Infinity; graphic.alpha = 0; },
  };
}
