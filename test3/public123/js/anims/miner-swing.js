// [애니메이션] 광부 휘두르기 (minerSwing)
// 에셋: miner.png / miner.json 의 'swing' 10프레임 (64×64). 프레임마다 표시 시간(duration, ms)이 다름
//   meta.pivot: 발 위치 (스프라이트 기준점), meta.events.impact: 곡괭이가 돌에 닿는 프레임 번호
//   프레임별 lamp(헬멧 램프 위치), look(시선 단계): helmetLamp 효과에 넘길 값을 lampAt()이 계산
// 사용:
//   const miner = createMinerSwing(sheets.miner, { x: 128, y: groundY });
//   world.addChild(miner.sprite);
//   매 프레임: miner.sprite.gotoAndStop(miner.frameAt(timeMs));
import { AnimatedSprite } from '../../vendor/pixi.min.mjs';

// x, y: 발 위치 (장면 좌표)
export function createMinerSwing(minerSheet, { x = 0, y = 0 } = {}) {
  const data = minerSheet.data;
  const frames = data.animations.swing.map((k) => data.frames[k]);
  const pivot = data.meta.pivot;
  // autoUpdate false: 프레임은 부르는 쪽이 정함 (타임라인·히트스톱과 맞추려고)
  const sprite = new AnimatedSprite(minerSheet.animations.swing, false);
  const { w, h } = frames[0].sourceSize;
  sprite.anchor.set(pivot.x / w, pivot.y / h); // 시트의 기준점 픽셀을 0~1 비율로
  sprite.position.set(x, y);

  const durations = frames.map((f) => f.duration);
  const total = durations.reduce((a, b) => a + b, 0); // 한 번 휘두르는 시간 (ms)

  return {
    sprite,
    durations,
    total,
    frameCount: frames.length,
    impactFrame: data.meta.events.impact,
    // 혼자 반복 재생할 때: ms 시점의 프레임 번호
    frameAt(ms) {
      let t = ((ms % total) + total) % total;
      for (let i = 0; i < durations.length; i++) { if (t < durations[i]) return i; t -= durations[i]; }
      return 0;
    },
    // i번 프레임의 헬멧 램프 위치(장면 좌표)와 빛 방향(라디안). 램프가 안 보이는 프레임이면 null
    lampAt(i) {
      const f = frames[i];
      if (!f.lamp) return null;
      return { x: sprite.x + f.lamp.x - pivot.x, y: sprite.y + f.lamp.y - pivot.y, angle: (12 + (f.look ?? 0) * 18) * Math.PI / 180 };
    },
  };
}
