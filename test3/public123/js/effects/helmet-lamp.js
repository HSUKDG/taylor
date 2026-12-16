// [효과·분위기] 헬멧 램프 (helmetLamp)
// 헬멧 램프에서 앞으로 퍼지는 옅은 빛줄기(삼각형) + 렌즈의 작은 빛. 더하기 합성
// 위치와 방향은 부르는 쪽이 넘김: 광부 시트의 프레임별 lamp·look 값 (anims/miner-swing.js의 lampAt)
// 도형은 한 번만 그리고 위치·회전만 바꿈
// 그림 없음: 코드로 그린 삼각형·원(Graphics)
// 사용:
//   const lamp = createHelmetLamp();
//   world.addChild(lamp.container);
//   매 프레임: lamp.set(miner.lampAt(frame));   // null이면 숨김
import { Container, Graphics } from '../../vendor/pixi.min.mjs';

// spread: 빛줄기 퍼짐 (라디안, 반쪽), length: 빛줄기 길이 (px)
export function createHelmetLamp({ spread = 0.28, length = 34 } = {}) {
  const beam = new Graphics().poly([0, 0,
    Math.cos(-spread) * length, Math.sin(-spread) * length,
    Math.cos(spread) * length, Math.sin(spread) * length]).fill({ color: 0xfff0c0, alpha: 0.05 });
  const lens = new Graphics().circle(0, 0, 3).fill({ color: 0xfff4d0, alpha: 0.25 });
  beam.blendMode = lens.blendMode = 'add';
  const container = new Container();
  container.addChild(beam, lens);
  return {
    container,
    // at: { x, y, angle(라디안, 0 = 오른쪽) } 또는 null(램프가 안 보이는 프레임)
    set(at) {
      container.visible = !!at;
      if (!at) return;
      beam.position.set(at.x, at.y);
      beam.rotation = at.angle;
      lens.position.set(at.x, at.y);
    },
  };
}
