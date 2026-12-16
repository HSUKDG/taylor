// [효과·타격감] 광부 반동 (minerRecoil)
// 때리는 쪽이 맞는 순간 반대쪽으로 확 밀렸다가 천천히 제자리로 돌아옴 (넉백·리코일)
// 진동하는 흔들림과 달리 한 번 밀리고 끝. 단단한 것을 쳤다는 느낌이 남
// 그림 없음. x 위치값만 계산 (정수 픽셀)
// 사용:
//   const recoil = createMinerRecoil();
//   타격 순간: recoil.trigger();                 // 부서질 때: recoil.trigger({ distance: 3 })
//   매 프레임: miner.sprite.x = minerX + recoil.update(dt);
export function createMinerRecoil({ distance = 2, out = 40, back = 180, dir = -1 } = {}) {
  let since = Infinity;
  let dist = distance;
  return {
    // distance: 밀리는 거리(px). dir: -1 = 왼쪽으로 (오른쪽에 있는 돌을 칠 때)
    trigger({ distance: d = distance } = {}) { since = 0; dist = d; },
    // 시간 진행 후 지금 x 위치값 (px, 정수)
    update(dt) {
      since += dt;
      if (since >= out + back) return 0;
      // 밀릴 때는 빠르게(out ms), 돌아올 때는 끝이 느려지게(ease-out, back ms)
      const k = since < out ? since / out : (1 - (since - out) / back) ** 2;
      return Math.round(dir * dist * k);
    },
    reset() { since = Infinity; },
  };
}
