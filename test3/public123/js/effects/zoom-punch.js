// [효과·타격감] 줌 펀치 (zoomPunch)
// 타격 순간 화면이 타격점 쪽으로 확 당겨졌다가(확대) 부드럽게 원래 크기로 돌아옴
// 화면 흔들림과 같이 쓰면 큰 타격이 더 무겁게 느껴짐. 너무 크면 어지러우므로 3~8% 정도
// 그림 없음. 배율값만 계산. 확대 중에는 픽셀 크기가 잠깐 고르지 않게 됨
// 사용:
//   const zoom = createZoomPunch();
//   부서질 때: zoom.trigger({ amount: 0.06 });
//   매 프레임: const z = zoom.update(dt);
//             world.scale.set(scale * z);
//             world.position.set(focus.x * scale * (1 - z), focus.y * scale * (1 - z));   // focus 점이 제자리에 있게
export function createZoomPunch({ amount = 0.05, duration = 220 } = {}) {
  let since = Infinity;
  let opt = { amount, duration };
  return {
    // amount: 최대 확대 비율 (0.05 = 5%), duration: 길이(ms)
    trigger({ amount: a = amount, duration: d = duration } = {}) { since = 0; opt = { amount: a, duration: d }; },
    // 시간 진행 후 지금 배율 (1 = 원래 크기)
    update(dt) {
      since += dt;
      if (since >= opt.duration) return 1;
      const p = since / opt.duration;
      const k = p < 0.15 ? p / 0.15 : (1 - (p - 0.15) / 0.85) ** 2; // 15% 동안 확 커지고, 나머지 동안 천천히 돌아옴
      return 1 + opt.amount * k;
    },
    reset() { since = Infinity; },
  };
}
