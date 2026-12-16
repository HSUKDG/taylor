// [애니메이션] 동굴 배경 (caveBackground)
// 에셋: bg.png / bg.json 의 'cave' 1프레임 (320×180, 움직이지 않는 그림)
// meta에 장면 배치 기준이 들어 있음: groundY(땅 높이), lantern(랜턴 위치), ceilingY(가로 들보 아랫면)
// 사용: const bg = createCaveBackground(sheets.bg); world.addChild(bg.sprite);
import { Sprite } from '../../vendor/pixi.min.mjs';

export function createCaveBackground(bgSheet) {
  const m = bgSheet.data.meta;
  return {
    sprite: new Sprite(bgSheet.animations.cave[0]),
    groundY: m.groundY,        // 모든 배치의 기준 (광부 발, 돌 바닥, 파티클 바닥)
    lantern: { ...m.lantern }, // lanternGlow 효과 위치
    ceilingY: m.ceilingY,      // ceilingDebris 효과가 떨어지기 시작하는 높이
  };
}
