// [개별 화면] view.html?id=<id>: 애니메이션·효과 하나만 따로 재생하고, 모듈 파일·에셋 프레임·사용 예를 보여 줌
// 무엇을 화면에 올릴지는 demos.js의 같은 id 함수가 정함. 이 파일은 공통 틀(목록, 재생 조절, 설명)만 담당
import { Container, Graphics } from '../../vendor/pixi.min.mjs';
import { createStage, loadSheets } from '../core/stage.js';
import { ParticlePool } from '../core/particle-pool.js';
import { CATALOG, GROUPS, findItem } from '../catalog.js';
import { DEMOS } from './demos.js';

const params = new URLSearchParams(location.search);
const item = findItem(params.get('id')) ?? CATALOG[0];

// DOM 요소 만들기 도우미: el('a', { href }, '글씨', 자식 ...)
function el(tag, attrs = {}, ...kids) {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) if (v != null) e.setAttribute(k, v);
  for (const k of kids) if (k != null) e.append(k);
  return e;
}

// ---------- 머리글, 왼쪽 목록 ----------
document.title = `${item.label} (${item.id}) — 개별 화면`;
document.getElementById('title').textContent = item.label;
document.getElementById('sub').textContent = `${item.id} · ${item.group}`;
const nav = document.getElementById('nav');
for (const g of GROUPS) {
  nav.append(el('h3', {}, g));
  for (const c of CATALOG.filter((x) => x.group === g)) {
    nav.append(el('a', { href: `view.html?id=${c.id}`, 'aria-current': c.id === item.id ? 'page' : null, title: c.desc }, c.label));
  }
}

// ---------- 오른쪽 설명: 모듈 파일, 내보내는 함수, 에셋 프레임, 사용 예 ----------
const info = document.getElementById('info');
const demo = DEMOS[item.id];
info.append(
  el('h2', {}, item.label),
  el('p', {}, item.desc),
  el('h3', {}, '모듈 파일 (이 파일만 가져다 씀)'),
  el('p', {}, el('a', { href: `js/${item.file}`, target: '_blank' }, `public123/js/${item.file}`)),
  el('p', {}, el('code', {}, item.api)),
  el('h3', {}, '에셋'),
);
if (!item.assets.length) info.append(el('p', {}, '그림 파일 없음. 코드로 그린 도형(Graphics) 또는 시간 계산만 씀'));
for (const [sheet, anim] of item.assets) {
  const box = el('div', { class: 'frames' });
  info.append(
    el('p', {}, el('code', {}, `${sheet}.png`), ` 의 '${anim}' · `,
      el('a', { href: `assets/sprites/${sheet}.png`, target: '_blank' }, 'png'), ' ',
      el('a', { href: `assets/sprites/${sheet}.json`, target: '_blank' }, 'json')),
    box,
  );
  drawFrames(sheet, anim, box);
}
info.append(el('h3', {}, '이 화면의 데모 코드 (js/gallery/demos.js, ctx는 gallery/view.js가 넘김)'), el('pre', {}, dedent(demo ? demo.toString() : '// 준비 중')));

// 모듈 원본 소스: 가져다 쓸 파일 그대로 (머리 주석에 효과·에셋·사용법)
const srcPre = el('pre', {}, '불러오는 중…');
info.append(el('h3', {}, `모듈 원본 (js/${item.file})`), srcPre);
fetch(`js/${item.file}`).then((r) => (r.ok ? r.text() : Promise.reject(new Error(r.status)))).then(
  (t) => { srcPre.textContent = t; },
  (e) => { srcPre.textContent = `// 불러오기 실패: ${e.message}`; },
);

// 함수 소스의 공통 들여쓰기를 지움 (보기 좋게)
function dedent(src) {
  const lines = src.split('\n');
  const pad = Math.min(...lines.slice(1).filter((l) => l.trim()).map((l) => l.match(/^ */)[0].length));
  if (!Number.isFinite(pad)) return src;
  return [lines[0], ...lines.slice(1).map((l) => l.slice(Math.max(0, pad - 2)))].join('\n');
}

// 시트의 한 애니메이션 프레임들을 확대해서 그림 (번호, 표시 시간, 타격 프레임 표시)
async function drawFrames(sheet, anim, box) {
  const json = await fetch(`assets/sprites/${sheet}.json`).then((r) => r.json());
  const img = new Image();
  img.src = `assets/sprites/${sheet}.png`;
  await img.decode();
  json.animations[anim].forEach((key, i) => {
    const f = json.frames[key];
    const { x, y, w, h } = f.frame;
    const z = Math.max(1, Math.min(12, Math.floor(128 / Math.max(w, h)))); // 작은 그림일수록 크게
    const c = el('canvas', { width: w * z, height: h * z, title: key });
    const g = c.getContext('2d');
    g.imageSmoothingEnabled = false;
    g.drawImage(img, x, y, w, h, 0, 0, w * z, h * z);
    const impact = anim === 'swing' && json.meta.events?.impact === i;
    const text = `${i}${f.duration ? ` · ${f.duration}ms` : ''}${impact ? ' · 타격' : ''}`;
    box.append(el('figure', { class: impact ? 'mark' : null }, c, el('figcaption', {}, text)));
  });
}

// ---------- 오른쪽 패널 폭 조절 (코드가 길어서 잘릴 때 넓힘) ----------
// 폭은 px로 --info-w에 넣고 localStorage에 저장해서 다른 효과 화면에서도 유지
const viewEl = document.querySelector('.view');
const split = document.getElementById('split');
const INFO_KEY = 'view.infoWidth';
const DEFAULT_W = () => info.getBoundingClientRect().width || 400;
const clampW = (w) => Math.round(Math.max(240, Math.min(w, innerWidth * 0.8)));
function setInfoWidth(w, save = true) {
  w = clampW(w);
  viewEl.style.setProperty('--info-w', `${w}px`);
  split.setAttribute('aria-valuenow', String(w));
  if (save) localStorage.setItem(INFO_KEY, String(w));
}
const savedW = Number(localStorage.getItem(INFO_KEY));
if (savedW) setInfoWidth(savedW, false);
const baseW = savedW ? null : DEFAULT_W(); // 처음 폭 (더블클릭으로 돌아갈 값)
split.addEventListener('pointerdown', (e) => {
  split.setPointerCapture(e.pointerId);
  split.classList.add('drag');
  document.body.classList.add('resizing');
});
split.addEventListener('pointermove', (e) => {
  if (!split.hasPointerCapture(e.pointerId)) return;
  setInfoWidth(viewEl.getBoundingClientRect().right - e.clientX); // 손잡이 오른쪽이 패널
});
const endDrag = () => { split.classList.remove('drag'); document.body.classList.remove('resizing'); };
split.addEventListener('pointerup', endDrag);
split.addEventListener('pointercancel', endDrag);
split.addEventListener('dblclick', () => {
  const wide = clampW(innerWidth * 0.55);
  const now = info.getBoundingClientRect().width;
  setInfoWidth(Math.abs(now - wide) < 4 ? (baseW ?? 400) : wide);
});
split.addEventListener('keydown', (e) => {
  const step = e.shiftKey ? 80 : 20;
  if (e.key === 'ArrowLeft') setInfoWidth(info.getBoundingClientRect().width + step);
  else if (e.key === 'ArrowRight') setInfoWidth(info.getBoundingClientRect().width - step);
  else return;
  e.preventDefault();
});
addEventListener('resize', () => { if (viewEl.style.getPropertyValue('--info-w')) setInfoWidth(info.getBoundingClientRect().width, false); });

// ---------- 화면과 재생 ----------
const stage = await createStage(document.getElementById('stage'));
const sheets = await loadSheets();
let speed = Number(params.get('speed')) || 1;
let paused = false;
let clock = 0;          // 이 화면이 시작된 뒤 지난 시간 (ms, 속도 반영)
const ticks = [];       // 매 프레임 부를 함수들 (dt, clock)
const timers = [];      // 일정 간격으로 다시 실행할 함수들
let pool = null;
let view = null;        // ctx.viewer()가 정한 보기 판
const captionEl = document.getElementById('caption');
const statusEl = document.getElementById('status');
const fxonEl = document.getElementById('fxon');
const stageBox = document.getElementById('stage');

// demos.js 함수가 받는 도우미 모음
const ctx = {
  sheets,
  world: stage.world,     // 장면 (아트 픽셀 좌표)
  overlay: stage.overlay, // 흔들리지 않는 맨 위 층
  get scale() { return stage.scale; }, // 화면 배율 (화면 흔들림을 기기 픽셀로 바꿀 때)
  // 에셋 보기 판: 아트 크기를 w×h로 줄여 크게 확대하고, 체크무늬 바탕과 바닥선을 깜
  // 돌려주는 값: { w, h, cx, cy (가운데), floor (바닥 높이, 파티클이 튕기는 곳) }
  viewer({ w = 160, h = 90, floor = Math.round(h / 2) + 14 } = {}) {
    stage.setSize(w, h);
    const g = new Graphics();
    const CELL = 8;
    for (let y = 0; y < h; y += CELL) {
      for (let x = 0; x < w; x += CELL) g.rect(x, y, CELL, CELL).fill(((x + y) / CELL) % 2 ? 0x15121b : 0x1a1621);
    }
    g.rect(0, floor, w, h - floor).fill({ color: 0x000000, alpha: 0.35 }); // 바닥 아래는 어둡게
    g.rect(0, floor, w, 1).fill(0x4a3e50);                                 // 바닥선
    stage.world.addChildAt(g, 0);
    view = { w, h, cx: Math.round(w / 2), cy: Math.round(h / 2), floor };
    return view;
  },
  // 파티클 풀 (처음 부를 때 만들고 매 프레임 갱신 연결). 부른 시점의 맨 위 층에 올림. 바닥 = viewer의 floor
  particles() {
    if (!pool) {
      const layer = new Container();
      stage.world.addChild(layer);
      pool = new ParticlePool(layer, sheets.fx, { groundY: view ? view.floor : Infinity });
      ticks.push((dt) => pool.update(dt));
    }
    return pool;
  },
  // ms마다 fn을 다시 부름 (첫 번째는 first ms 뒤). [R] 다시 재생은 모두 바로 부름
  every(ms, fn, { first = 300 } = {}) { timers.push({ ms, left: first, fn }); },
  // 매 프레임 fn(dt, clock)
  onTick(fn) { ticks.push(fn); },
  caption(text) { captionEl.textContent = text; },
  // 지금 켜진 효과를 화면 아래 칩으로 표시. list: id 또는 [id, 덧붙일 말]. 기본값 = 이 화면의 항목 하나
  effectsOn(list) {
    fxonEl.replaceChildren(el('span', { class: 'fx-title' }, '켜진 효과:'));
    for (const entry of list) {
      const [id, note] = Array.isArray(entry) ? entry : [entry, null];
      const c = findItem(id);
      if (!c) continue;
      fxonEl.append(el('a', { href: `view.html?id=${id}`, class: id === item.id ? 'main' : null, title: c.desc },
        c.label, note ? el('small', {}, ` (${note})`) : null));
    }
  },
  // 비교 화면의 좌우 이름표 (캔버스 위에 같은 폭으로 겹침)
  sideLabels(names) {
    const box = el('div', { class: 'side-labels' }, ...names.map((n) => el('span', {}, n)));
    stageBox.append(box);
    const canvas = stage.app.canvas;
    const sync = () => { box.style.width = canvas.style.width; };
    sync();
    new ResizeObserver(sync).observe(canvas);
  },
  status(text) { if (statusEl.textContent !== text) statusEl.textContent = text; },
};

ctx.effectsOn([item.id]); // demo가 다른 효과를 함께 켜면 다시 부름
if (demo) demo(ctx);
else ctx.caption('이 항목의 화면은 아직 준비 중');

stage.app.ticker.add((tk) => {
  const dt = paused ? 0 : Math.min(tk.deltaMS, 100) * speed;
  clock += dt;
  for (const tm of timers) {
    tm.left -= dt;
    while (tm.left <= 0) { tm.fn(); tm.left += tm.ms; }
  }
  for (const fn of ticks) fn(dt, clock);
});

// ---------- 재생 조절: 다시 재생, 일시정지, 속도 ----------
const pauseBtn = document.getElementById('pause');
const speedBox = document.getElementById('speeds');
const SPEEDS = [0.25, 0.5, 1, 2];
function replay() { for (const tm of timers) { tm.fn(); tm.left = tm.ms; } }
function setPaused(v) { paused = v; pauseBtn.setAttribute('aria-pressed', String(v)); }
function setSpeed(v) {
  speed = v;
  for (const b of speedBox.children) b.setAttribute('aria-pressed', String(Number(b.dataset.speed) === v));
}
for (const [i, s] of SPEEDS.entries()) speedBox.append(el('button', { type: 'button', 'data-speed': s }, `[${i + 1}] ${s}×`));
speedBox.addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) setSpeed(Number(b.dataset.speed)); });
document.getElementById('replay').addEventListener('click', replay);
pauseBtn.addEventListener('click', () => setPaused(!paused));
setSpeed(speed);

addEventListener('keydown', (e) => {
  if (e.target instanceof HTMLButtonElement && (e.key === ' ' || e.key === 'Enter')) return;
  if (e.key === 'r' || e.key === 'R') replay();
  else if (e.key === ' ') { setPaused(!paused); e.preventDefault(); }
  else if ('1234'.includes(e.key)) setSpeed(SPEEDS[Number(e.key) - 1]);
});

// 점검용 연결점
window.__view = { item, ctx, get clock() { return clock; }, get pool() { return pool; }, replay, setPaused };
