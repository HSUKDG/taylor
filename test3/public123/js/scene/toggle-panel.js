// [조합 장면] 효과 버튼 패널 (HTML 버튼, 캔버스 오른쪽)
// 줄마다 [이름: 켜기/끄기] [단독: 이것만 켜기] [보기: 개별 화면으로]. 위쪽에 전체 켜기·전체 끄기·단독 보기 해제
// 상태는 toggles.js가 가지고, 이 파일은 버튼을 그리고 누른 것을 전달만 함
import { CATALOG, GROUPS } from '../catalog.js';

// root: 패널을 넣을 요소, toggles: createToggles()가 만든 상태. 돌려주는 toggle()로 패널을 접고 폄
export function createTogglePanel(root, toggles) {
  const effects = CATALOG.filter((c) => c.group !== '스프라이트');
  // 목록이 코드에 고정된 값이라 HTML 문자열로 만들어도 안전 (사용자 입력 없음)
  root.innerHTML = `
    <h2>효과</h2>
    <p class="juice-note">처음엔 모두 꺼짐. 하나씩 켜서 더해 보기</p>
    <div class="juice-all">
      <button type="button" data-all="1">전체 켜기</button>
      <button type="button" data-all="0">전체 끄기</button>
    </div>
    <p class="juice-solo" hidden></p>
    ${GROUPS.filter((g) => effects.some((c) => c.group === g)).map((g) => `
      <h3>${g}</h3>
      <ul>
        ${effects.filter((c) => c.group === g).map((c) => `
          <li>
            <button type="button" class="juice-toggle" data-toggle="${c.id}" title="${c.desc}">${c.label}</button>
            <button type="button" class="juice-only" data-solo="${c.id}" title="${c.label}만 켜기">단독</button>
            <a class="juice-view" href="view.html?id=${c.id}" title="${c.label} 개별 화면">보기</a>
          </li>`).join('')}
      </ul>`).join('')}
    <p class="juice-hint">[J] 패널 접기 · 단독을 한 번 더 누르면 원래대로</p>`;

  // 누른 버튼에 따라 상태 바꾸기 (버튼 하나하나가 아니라 패널 전체에서 받음)
  root.addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    if (e.detail > 0) b.blur(); // 마우스로 누른 뒤 초점을 빼서 Space가 일시정지로 동작하게 (키보드로 누르면 초점 유지)
    if (b.dataset.toggle) toggles.toggle(b.dataset.toggle);
    else if (b.dataset.solo) toggles.soloToggle(b.dataset.solo);
    else if (b.dataset.all) toggles.all(b.dataset.all === '1');
    else if (b.dataset.unsolo) toggles.soloToggle(null);
  });

  // 상태에 맞춰 버튼 모양 갱신
  const soloLine = root.querySelector('.juice-solo');
  function render() {
    for (const b of root.querySelectorAll('[data-toggle]')) b.setAttribute('aria-pressed', String(toggles.on(b.dataset.toggle)));
    for (const b of root.querySelectorAll('[data-solo]')) b.setAttribute('aria-pressed', String(toggles.solo === b.dataset.solo));
    const solo = effects.find((c) => c.id === toggles.solo);
    soloLine.hidden = !solo;
    if (solo) soloLine.innerHTML = `단독 보기: <b>${solo.label}</b> <button type="button" data-unsolo="1">해제</button>`;
  }
  toggles.subscribe(render);
  render();

  return {
    // 패널 접기/펴기 (캔버스 크기는 stage.js의 ResizeObserver가 다시 맞춤)
    toggle() { root.hidden = !root.hidden; },
  };
}
