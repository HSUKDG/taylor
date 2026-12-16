// [조합 장면] 효과 켜짐/꺼짐 상태. 처음엔 모두 꺼짐
// 이 파일은 상태만 다룸. 버튼은 toggle-panel.js, 실제 효과 실행은 scene.js가 on(id)를 보고 정함
// id 목록은 catalog.js (스프라이트 애니메이션은 항상 보이므로 빠짐)
import { EFFECT_IDS } from '../catalog.js';

// 단독 보기(solo): 하나만 켜고 나머지는 끔. 해제하면 단독 보기 전 상태로 되돌림
export function createToggles() {
  const on = new Set();     // 켜진 id
  let solo = null;          // 단독으로 보고 있는 id (없으면 null)
  let beforeSolo = null;    // 단독 보기 전의 켜짐 목록
  const listeners = [];
  const emit = () => { for (const fn of listeners) fn(); };
  const dropSolo = () => { solo = null; beforeSolo = null; }; // 개별 버튼을 누르면 단독 보기가 풀림

  return {
    on: (id) => on.has(id),
    get solo() { return solo; },
    // 하나 켜기/끄기
    set(id, v) {
      if (!EFFECT_IDS.includes(id)) return;
      dropSolo();
      if (v) on.add(id); else on.delete(id);
      emit();
    },
    toggle(id) { this.set(id, !on.has(id)); },
    // 전부 켜기/끄기
    all(v) {
      dropSolo();
      on.clear();
      if (v) for (const id of EFFECT_IDS) on.add(id);
      emit();
    },
    // 단독 보기 전환: 같은 id를 다시 누르거나 null이면 해제
    soloToggle(id) {
      if (id == null || id === solo) {
        if (beforeSolo) { on.clear(); for (const x of beforeSolo) on.add(x); }
        dropSolo();
      } else if (EFFECT_IDS.includes(id)) {
        beforeSolo ??= new Set(on);
        solo = id;
        on.clear();
        on.add(id);
      }
      emit();
    },
    // 상태가 바뀔 때마다 부를 함수 등록
    subscribe(fn) { listeners.push(fn); },
    // 지금 켜진 id 목록
    list: () => EFFECT_IDS.filter((id) => on.has(id)),
  };
}

// 주소 옵션: ?all (모두 켜고 시작), ?on=sparks,cameraShake (일부 켜기), ?off=… (?all과 함께 일부 끄기), ?only=sparks (단독 보기)
export function applyParams(toggles, params) {
  if (params.has('all')) toggles.all(true);
  const ids = (key) => (params.get(key) ?? '').split(',').filter(Boolean);
  for (const id of ids('on')) toggles.set(id, true);
  for (const id of ids('off')) toggles.set(id, false);
  const only = params.get('only');
  if (only) toggles.soloToggle(only);
}
