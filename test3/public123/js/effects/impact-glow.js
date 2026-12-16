// [효과·타격감] 타격 스파크 (impactGlow)
// 타격 순간 곡괭이 끝에 켜지는 빛. 원 2겹(넓고 옅은 원 + 작고 밝은 원)을 더하기 합성으로 겹침
// 0.14초 동안 투명도 1 → 0. 도형은 한 번만 그리고 위치·투명도만 바꿈 (매 프레임 다시 그리지 않음)
// 그림 없음: 코드로 그린 원(Graphics)
// 사용:
//   const glow = createImpactGlow();
//   world.addChild(glow.graphic);
//   타격 순간: glow.trigger(rock.contact.x, rock.contact.y);
//   매 프레임: glow.update(dt);
import { Graphics } from '../../vendor/pixi.min.mjs';

export function createImpactGlow({ duration = 140 } = {}) {
  const graphic = new Graphics()
    .circle(0, 0, 10).fill({ color: 0xffd070, alpha: 0.25 })
    .circle(0, 0, 4).fill({ color: 0xfff4d0, alpha: 0.5 });
  graphic.blendMode = 'add';
  graphic.visible = false;
  let since = Infinity;
  return {
    graphic,
    trigger(x, y) { since = 0; graphic.position.set(x, y); },
    update(dt) {
      since += dt;
      const k = since < duration ? 1 - since / duration : 0;
      graphic.visible = k > 0;
      graphic.alpha = k;
    },
    reset() { since = Infinity; graphic.visible = false; },
  };
}
