// [효과·전환] 광석 페이드 (respawnFade)
// 돌이 부서진 뒤: 잔해가 0.5초 남아 있다가 0.3초 동안 사라지고, 0.6초부터 새 돌이 0.5초 동안 나타남
// 시간(쉬기 시작 후 ms)을 넣으면 두 투명도가 나오는 순수 함수. 상태가 없어서 되감기·건너뛰기에도 맞음
// 효과를 안 쓰면 respawnSwapAt: 새 돌이 나오는 순간 한 번에 바뀜
// 그림 없음: 투명도 계산만
// 사용:
//   const a = respawnFadeAt(restMs);
//   rubble.alpha = a.old;  fresh.alpha = a.fresh;

// 겹치는 구간(0.6~0.8초)이 있어서 빈 바닥이 안 보이고 자연스럽게 바뀜
export function respawnFadeAt(ms, { holdOld = 500, fadeOut = 300, showNewAt = 600, fadeIn = 500 } = {}) {
  return {
    old: ms < holdOld ? 1 : Math.max(0, 1 - (ms - holdOld) / fadeOut),
    fresh: ms < showNewAt ? 0 : Math.min(1, (ms - showNewAt) / fadeIn),
  };
}

// 페이드 없이 바꾸기 (비교용)
export function respawnSwapAt(ms, { showNewAt = 600 } = {}) {
  const on = ms >= showNewAt;
  return { old: on ? 0 : 1, fresh: on ? 1 : 0 };
}
