// [효과·타격감] 돌 흔들림 (rockShake)
// 맞은 물체가 좌우로 떨리다 멈춤. 진동(sin) × 감쇠(exp)를 정수 픽셀로 반올림 (0.22초)
// 돌이 아닌 다른 스프라이트에도 그대로 쓸 수 있음
// 그림 없음. x 위치값만 계산
// 사용:
//   const shake = createRockShake();
//   타격 순간: shake.trigger();
//   매 프레임: rock.sprite.x = rockX + shake.update(dt);
export function createRockShake({ amp = 1.6, duration = 220 } = {}) {
  let since = Infinity;
  return {
    trigger() { since = 0; },
    // 시간 진행 후 지금 x 위치값 (px, 정수)
    update(dt) {
      since += dt;
      if (since >= duration) return 0;
      return Math.round(Math.sin(since * 0.09) * amp * Math.exp(-since / 90));
    },
    reset() { since = Infinity; },
  };
}
