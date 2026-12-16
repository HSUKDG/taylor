// [효과·전환] 튀어나오기 (popIn)
// 새로 생기는 물체가 0에서 커지면서 목표 크기를 살짝 넘었다가(오버슈트) 제자리로 돌아옴. ease-out-back 곡선
// 그냥 나타나는 것보다 통통 튀는 느낌. 광석 페이드와 같이 써도 됨 (페이드 = 투명도, 튀어나오기 = 크기)
// 그림 없음. 시간 → 배율을 돌려주는 순수 함수
// 사용:
//   매 프레임: const s = popInAt(msSinceAppear);
//             fresh.sprite.scale.set(s);
//             fresh.sprite.x = rockX + centerX * (1 - s);   // 기준점이 왼쪽 아래라 가운데에서 커지게 보정

// ms: 나타나기 시작한 뒤 지난 시간. 0 이전은 0, duration 뒤는 1
export function popInAt(ms, { duration = 360, overshoot = 2.2 } = {}) {
  if (ms <= 0) return 0;
  if (ms >= duration) return 1;
  const p = ms / duration - 1;
  return 1 + p * p * ((overshoot + 1) * p + overshoot); // ease-out-back: 1을 넘었다 돌아옴
}
