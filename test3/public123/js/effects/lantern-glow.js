// [효과·분위기] 랜턴 빛 (lanternGlow)
// 랜턴 둘레에 원 3겹을 더하기 합성으로 겹치고, 크기를 두 가지 주기로 키우고 줄여서 불꽃처럼 깜빡이게 함
// 시간 대신 위상(ph, 라디안)을 받음: 반복 장면의 한 바퀴 = 2π로 주면 끊김 없이 이어짐 (주기가 정수 번)
// 그림 없음: 코드로 그린 원(Graphics)
// 사용:
//   const lamp = createLanternGlow({ x: bg.lantern.x, y: bg.lantern.y });
//   world.addChild(lamp.graphic);
//   매 프레임: lamp.update(2 * Math.PI * t / LOOP);
import { Graphics } from '../../vendor/pixi.min.mjs';

export function createLanternGlow({ x, y, color = 0xffb050 }) {
  const graphic = new Graphics();
  for (const [r, a] of [[46, 0.035], [30, 0.05], [16, 0.07]]) graphic.circle(0, 0, r).fill({ color, alpha: a });
  graphic.blendMode = 'add';
  graphic.position.set(x, y);
  return {
    graphic,
    // ph: 반복 위상 (라디안). 한 바퀴에 7번, 17번 흔들리는 두 파동을 더함
    update(ph) { graphic.scale.set(1 + 0.08 * Math.sin(ph * 7) + 0.05 * Math.sin(ph * 17 + 1)); },
  };
}
