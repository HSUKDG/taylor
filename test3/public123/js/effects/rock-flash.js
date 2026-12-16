// [효과·타격감] 돌 번쩍임 (rockFlash)
// 맞은 돌 위에 같은 모양의 흰 실루엣을 겹쳐서 하얗게 번쩍. 0.07초 동안 투명도가 0.9 → 0
// 에셋: rock 시트 'flash' 4프레임 (돌 단계마다 하나씩, 돌 그림과 같은 크기·기준점)
// 사용:
//   const flash = createRockFlash({ textures: rock.flashTextures });
//   world.addChild(flash.sprite);                 // 돌 바로 위 층
//   타격 순간: flash.trigger();
//   매 프레임: flash.update(dt, rock.sprite);    // 돌의 지금 단계·위치·기준점을 따라감
import { AnimatedSprite } from '../../vendor/pixi.min.mjs';

export function createRockFlash({ textures, peak = 0.9, duration = 70 }) {
  const sprite = new AnimatedSprite(textures, false);
  sprite.visible = false;
  let since = Infinity;
  return {
    sprite,
    trigger() { since = 0; },
    // target: 따라갈 돌 스프라이트 (같은 프레임 번호, 위치, 기준점)
    update(dt, target) {
      since += dt;
      const k = since < duration ? 1 - since / duration : 0;
      sprite.visible = k > 0;
      if (!k) return;
      sprite.gotoAndStop(target.currentFrame);
      sprite.anchor.copyFrom(target.anchor);
      sprite.position.copyFrom(target.position);
      sprite.alpha = peak * k;
    },
    reset() { since = Infinity; sprite.visible = false; },
  };
}
