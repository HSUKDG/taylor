// [목록 화면] index.html: catalog.js를 읽어 묶음별 카드를 만듦. 카드 = 개별 화면(view.html?id=) 링크
import { CATALOG, GROUPS } from '../catalog.js';

// 묶음 설명
const GROUP_NOTE = {
  스프라이트: '그림 자체 (스프라이트 시트 애니메이션)',
  타격감: '맞는 순간의 손맛: 멈춤·흔들림·번쩍임',
  파티클: '타격점에서 튀는 작은 그림들 (core/particle-pool.js 위에서 동작)',
  'UI 피드백': '결과를 숫자로 바로 읽게 해 주는 화면 위 표시',
  분위기: '계속 움직이는 빛과 공기',
  전환: '장면이 바뀌는 방식',
};

const list = document.getElementById('list');
for (const g of GROUPS) {
  const h = document.createElement('h2');
  h.textContent = `${g} — ${GROUP_NOTE[g]}`;
  const cards = document.createElement('div');
  cards.className = 'cards';
  for (const c of CATALOG.filter((x) => x.group === g)) {
    const a = document.createElement('a');
    a.className = 'card';
    a.href = `view.html?id=${c.id}`;
    const name = document.createElement('b');
    name.textContent = c.label;
    const id = document.createElement('span');
    id.className = 'id';
    id.textContent = c.id;
    const desc = document.createElement('p');
    desc.textContent = c.desc;
    const file = document.createElement('div');
    file.className = 'file';
    file.textContent = `js/${c.file}${c.assets.length ? ' · ' + c.assets.map(([s, an]) => `${s}:${an}`).join(', ') : ''}`;
    a.append(name, id, desc, file);
    cards.append(a);
  }
  list.append(h, cards);
}
