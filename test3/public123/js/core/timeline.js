// [공용] 타임라인: 조합 장면의 한 바퀴 일정. 반복 시간 t(ms, 0 <= t < LOOP)만으로 정해지는 순수 함수
// 광부 프레임, 돌 단계, 이벤트 시점만 다룸. 흔들림·번쩍임 같은 효과는 effects/ 모듈이 이벤트를 받아 처리
// 히트스톱도 여기 없음: effects/hitstop.js가 게임 시간을 잠깐 멈춤

export const HITS = 3;         // 돌 하나를 부수는 데 휘두르는 횟수
export const REST = 1500;      // 마지막 휘두르기 뒤 쉬는 시간(ms): 잔해가 사라지고 새 돌이 생김
export const RESPAWN_AT = 650; // 쉬기 시작 후 새 돌 이벤트까지(ms)

// 광부 시트 정보(프레임 시간, 타격 프레임)로 한 바퀴 일정표를 만듦
export function buildTimeline(minerSheetData) {
  // 휘두르기 프레임들의 표시 시간과 타격 프레임 번호
  const swingKeys = minerSheetData.animations.swing;
  const durations = swingKeys.map((k) => minerSheetData.frames[k].duration);
  const impactFrame = minerSheetData.meta.events.impact;

  // 휘두르기 HITS번을 프레임 목록 하나로 펼침
  const flat = [];
  let acc = 0;
  const impacts = [];
  const strikes = []; // 내려치기 시작 시점 (타격 2프레임 전)
  for (let k = 0; k < HITS; k++) {
    durations.forEach((dur, i) => {
      if (i === impactFrame) impacts.push(acc);
      if (i === impactFrame - 2) strikes.push(acc);
      flat.push({ frame: i, start: acc });
      acc += dur;
    });
  }
  const SWINGS_END = acc;             // 휘두르기가 모두 끝나는 시점
  const LOOP = SWINGS_END + REST;     // 한 바퀴 길이
  const BREAK_AT = impacts[HITS - 1]; // 부서지는 시점

  // 이벤트: strike(내려치기 시작), impact(일반 타격, hit=몇 번째), break(부서짐), respawn(새 돌)
  const events = [
    ...strikes.map((at, k) => ({ at, type: 'strike', hit: k + 1 })),
    ...impacts.map((at, k) => ({ at, type: k === HITS - 1 ? 'break' : 'impact', hit: k + 1 })),
    { at: SWINGS_END + RESPAWN_AT, type: 'respawn' },
  ];

  // t 시점의 광부 프레임 번호
  function frameAt(t) {
    for (let i = flat.length - 1; i >= 0; i--) if (t >= flat[i].start) return flat[i].frame;
    return 0;
  }

  // t 시점의 장면 상태: 광부 프레임, 돌 단계(0~2 멀쩡함/금, 3 잔해), 쉬기 시작 후 지난 시간(휘두르는 중엔 -1)
  function sample(t) {
    t = ((t % LOOP) + LOOP) % LOOP;
    const swinging = t < SWINGS_END;
    const hitsDone = impacts.filter((at) => at <= t).length;
    return { t, minerFrame: swinging ? frameAt(t) : 0, rockStage: Math.min(hitsDone, HITS), restMs: swinging ? -1 : t - SWINGS_END };
  }

  // prev < 시점 <= cur 사이에 있는 이벤트들 (반복 이음매를 넘어가도 처리)
  function eventsBetween(prev, cur) {
    prev = ((prev % LOOP) + LOOP) % LOOP; cur = ((cur % LOOP) + LOOP) % LOOP;
    if (prev === cur) return [];
    if (prev < cur) return events.filter((e) => e.at > prev && e.at <= cur);
    return events.filter((e) => e.at > prev || e.at <= cur);
  }

  return { LOOP, SWINGS_END, BREAK_AT, impacts, events, sample, eventsBetween };
}
