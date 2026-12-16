// [효과·타격감] 히트스톱 (hitstop)
// 강한 타격 순간 게임 시간을 잠깐(기본 0.14초) 멈춰서 "턱" 걸리는 손맛을 줌
// 멈추는 것은 이 모듈을 거친 시간(캐릭터 애니메이션, 타임라인)뿐. 파티클·흔들림은 실제 시간으로 계속 움직임
// 그림 없음. 시간 계산만 함
// 사용:
//   const stop = createHitstop({ duration: 140 });
//   타격 순간: stop.trigger();
//   매 프레임: const gameDt = stop.consume(dt);  t += gameDt;   // 멈춘 동안 gameDt = 0
export function createHitstop({ duration = 140 } = {}) {
  let left = 0; // 남은 멈춤 시간 (ms)
  return {
    // 멈춤 시작. 이미 멈춰 있으면 더 긴 쪽으로
    trigger(ms = duration) { left = Math.max(left, ms); },
    // 실제로 지난 dt를 받아 게임 시간으로 진행할 만큼을 돌려줌 (멈춤이 프레임 중간에 끝나면 남는 만큼만)
    consume(dt) {
      const stop = Math.min(left, dt);
      left -= stop;
      return dt - stop;
    },
    get active() { return left > 0; },
    reset() { left = 0; },
  };
}
