// [효과·타격감] 트라우마 흔들림 (traumaShake)
// 타격마다 '트라우마' 값(0~1)을 더하고 시간이 지나면 줄어듦. 흔들림 폭 = 최대 폭 × 트라우마²
// 제곱이라 약한 타격은 거의 안 흔들리고, 연속으로 세게 치면 쌓여서 크게 흔들림
// 방향은 주기가 다른 sin 여러 개를 더한 매끄러운 잡음 (매 프레임 무작위보다 덜 어지러움)
// cameraShake(정해진 길이·폭)와 같은 자리에 쓰는 다른 방식
// 그림 없음. 위치값만 계산 (정수 픽셀)
// 사용:
//   const shake = createTraumaShake();
//   일반 타격: shake.add(0.3)   부서질 때: shake.add(0.8)
//   매 프레임: const o = shake.update(dt); world.position.set(o.x * scale, o.y * scale);
export function createTraumaShake({ maxOffset = 5, decay = 0.9, speed = 0.04 } = {}) {
  let trauma = 0; // 0~1
  let time = 0;
  const offset = { x: 0, y: 0 };
  // 매끄러운 잡음 (-1~1): 서로 나누어떨어지지 않는 주기 3개
  const noise = (t, seed) => (Math.sin(t * 1.0 + seed) + Math.sin(t * 2.3 + seed * 2) * 0.6 + Math.sin(t * 4.1 + seed * 3) * 0.3) / 1.9;
  return {
    // amount: 더할 트라우마 (합은 1을 넘지 않음)
    add(amount) { trauma = Math.min(1, trauma + amount); },
    // decay: 1초에 줄어드는 양
    update(dt) {
      time += dt * speed;
      trauma = Math.max(0, trauma - decay * dt / 1000);
      const s = maxOffset * trauma * trauma;
      offset.x = Math.round(s * noise(time, 1.7));
      offset.y = Math.round(s * noise(time, 5.3));
      return offset;
    },
    get trauma() { return trauma; },
    offset,
    reset() { trauma = 0; offset.x = 0; offset.y = 0; },
  };
}
