// [효과·타격감] 휘두르기 잔상 (afterimage)
// 빠르게 움직이는 스프라이트의 지난 모습을 일정 간격으로 복사해 두고, 복사본이 금방 흐려지며 사라짐
// 내려치기처럼 빠른 동작에만 켜면 속도감이 생김. 원본 스프라이트의 텍스처를 그대로 빌려 씀 (새 그림 없음)
// 사용:
//   const trail = createAfterimage();
//   world.addChildAt(trail.container, world.getChildIndex(miner.sprite));   // 원본 뒤에
//   매 프레임: trail.update(dt, miner.sprite, isDownswing);   // isDownswing일 때만 새 복사본을 남김
import { Container, Sprite } from '../../vendor/pixi.min.mjs';

export function createAfterimage({ every = 35, life = 150, alpha = 0.5, tint = 0xffe2a0, max = 6 } = {}) {
  const container = new Container();
  const ghosts = [];   // { sprite, age }
  let sinceCopy = Infinity;
  for (let i = 0; i < max; i++) {
    const s = new Sprite();
    s.visible = false;
    s.tint = tint;
    container.addChild(s);
    ghosts.push({ sprite: s, age: Infinity });
  }
  // 원본의 지금 모습을 빈 복사본 하나에 옮김 (가장 오래된 것을 다시 씀)
  function copy(src) {
    const g = ghosts.reduce((a, b) => (b.age > a.age ? b : a));
    g.age = 0;
    g.sprite.texture = src.texture;
    g.sprite.anchor.copyFrom(src.anchor);
    g.sprite.position.copyFrom(src.position);
    g.sprite.scale.copyFrom(src.scale);
    g.sprite.visible = true;
  }
  return {
    container,
    // source: 따라갈 스프라이트, emitting: 지금 잔상을 남길지
    update(dt, source, emitting) {
      sinceCopy += dt;
      if (emitting && sinceCopy >= every) { copy(source); sinceCopy = 0; }
      if (!emitting) sinceCopy = Infinity; // 다시 켜지면 바로 하나 남김
      for (const g of ghosts) {
        g.age += dt;
        g.sprite.visible = g.age < life;
        if (g.sprite.visible) g.sprite.alpha = alpha * (1 - g.age / life);
      }
    },
    reset() { for (const g of ghosts) { g.age = Infinity; g.sprite.visible = false; } sinceCopy = Infinity; },
  };
}
