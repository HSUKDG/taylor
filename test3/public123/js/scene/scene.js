// [조합 장면] scene.html: 애니메이션·효과 모듈을 모아 한 장면으로 조립하는 예
// 효과는 처음에 모두 꺼져 있고, 오른쪽 패널(toggle-panel.js)에서 하나씩 켬
// 흐름: 시트 불러오기 → 모듈로 장면 구성 → 매 프레임 타임라인 상태를 읽어 그리기 → 이벤트마다 켜진 효과만 실행
import { BitmapText, Container } from '../../vendor/pixi.min.mjs';
import { createStage, loadSheets, ART_W, ART_H } from '../core/stage.js';
import { buildTimeline, HITS } from '../core/timeline.js';
import { ParticlePool } from '../core/particle-pool.js';
import { Sfx } from '../core/audio.js';
import { createCaveBackground } from '../anims/cave-background.js';
import { createMinerSwing } from '../anims/miner-swing.js';
import { createRockBreak, rockOffsetFromMiner } from '../anims/rock-break.js';
import { createHitstop } from '../effects/hitstop.js';
import { createCameraShake } from '../effects/camera-shake.js';
import { createRockShake } from '../effects/rock-shake.js';
import { createRockFlash } from '../effects/rock-flash.js';
import { createScreenFlash } from '../effects/screen-flash.js';
import { createImpactGlow } from '../effects/impact-glow.js';
import { emitSparks } from '../effects/sparks.js';
import { emitRockChips } from '../effects/rock-chips.js';
import { emitImpactRing } from '../effects/impact-ring.js';
import { emitDustPuff } from '../effects/dust-puff.js';
import { emitRockShards } from '../effects/rock-shards.js';
import { emitGoldNugget } from '../effects/gold-nugget.js';
import { emitCeilingDebris } from '../effects/ceiling-debris.js';
import { createLanternGlow } from '../effects/lantern-glow.js';
import { createHelmetLamp } from '../effects/helmet-lamp.js';
import { createFloatingMotes } from '../effects/floating-motes.js';
import { respawnFadeAt, respawnSwapAt } from '../effects/respawn-fade.js';
import { createSquashStretch } from '../effects/squash-stretch.js';
import { createMinerRecoil } from '../effects/miner-recoil.js';
import { createTraumaShake } from '../effects/trauma-shake.js';
import { createZoomPunch } from '../effects/zoom-punch.js';
import { createAfterimage } from '../effects/afterimage.js';
import { createFloatingText } from '../effects/floating-text.js';
import { createGoldCounter } from '../effects/gold-counter.js';
import { popInAt } from '../effects/pop-in.js';
import { createToggles, applyParams } from './toggles.js';
import { createTogglePanel } from './toggle-panel.js';

const MINER_X = 128;   // 광부 발 위치 x (아트 픽셀)
const MAX_STEP = 100;  // 한 프레임 최대 진행 시간(ms): 탭이 숨겨졌다 돌아와도 건너뛰지 않고 이어감

// 주소 옵션: ?speed=2, ?debug, ?all, ?on=sparks,cameraShake, ?only=sparks (toggles.js)
const params = new URLSearchParams(location.search);
let speed = Number(params.get('speed')) || 1;
let debug = params.has('debug');
let paused = false;

// 효과 켜짐/꺼짐 (처음엔 모두 꺼짐)
const toggles = createToggles();
applyParams(toggles, params);
const on = (id) => toggles.on(id);

// 화면과 시트
const stage = await createStage(document.getElementById('stage'));
const { app, world, overlay } = stage;
const sheets = await loadSheets();
const tl = buildTimeline(sheets.miner.data);

// ---------- 소리 (사용자가 켜기 전엔 꺼져 있음: 브라우저 정책) ----------
const sfx = new Sfx('assets/sfx/');
const soundBtn = document.getElementById('sound');
const panAt = (x) => (x - ART_W / 2) / (ART_W / 2) * 0.6; // 화면 x 위치 -> 좌우 소리 위치
async function toggleSound() {
  soundBtn.disabled = true;
  try {
    const v = await sfx.toggle();
    soundBtn.textContent = v ? '[M] 소리 켬' : '[M] 소리 끔';
    soundBtn.setAttribute('aria-pressed', String(v));
  } catch (err) {
    console.error('sound failed to start', err);
    soundBtn.textContent = '[M] 소리 사용 불가';
  } finally {
    soundBtn.disabled = false;
  }
}
soundBtn.addEventListener('click', toggleSound);
document.addEventListener('visibilitychange', () => sfx.suspend(document.hidden));

// ---------- 스프라이트 애니메이션 (항상 보임) ----------
const bg = createCaveBackground(sheets.bg);
const rockX = MINER_X + rockOffsetFromMiner(sheets.rock);
const rock = createRockBreak(sheets.rock, { x: rockX, y: bg.groundY });   // 맞는 돌
const fresh = createRockBreak(sheets.rock, { x: rockX, y: bg.groundY });  // 쉬는 동안 나타나는 새 돌
fresh.sprite.gotoAndStop(0);
const miner = createMinerSwing(sheets.miner, { x: MINER_X, y: bg.groundY });
if (rock.RUBBLE !== HITS) console.warn(`rock sheet has rubble at stage ${rock.RUBBLE}, timeline expects ${HITS}`);
const { contact, center } = rock; // 곡괭이가 닿는 점, 돌 가운데
const rockCenterX = center.x - rockX; // 돌 기준점(왼쪽 아래)에서 가운데까지: 크기를 바꿀 때 가운데가 제자리에 있게

// ---------- 효과 모듈 (만들어 두기만 하고, 켜진 것만 실행) ----------
const hitstop = createHitstop({ duration: 140 });
const cameraShake = createCameraShake();
const rockShake = createRockShake();
const rockFlash = createRockFlash({ textures: rock.flashTextures });
const screenFlash = createScreenFlash({ width: ART_W, height: ART_H });
const impactGlow = createImpactGlow();
const lanternGlow = createLanternGlow({ x: bg.lantern.x, y: bg.lantern.y });
const helmetLamp = createHelmetLamp();
const floatingMotes = createFloatingMotes({
  texture: sheets.fx.animations.mote[0], anchor: sheets.fx.data.meta.anchor,
  area: { x: 30, y: 36, w: 260, h: 105 }, light: bg.lantern,
});
const squash = createSquashStretch();
const recoil = createMinerRecoil();
const trauma = createTraumaShake();
const zoom = createZoomPunch();
const trail = createAfterimage();
const texts = createFloatingText();
const counter = createGoldCounter({ icon: sheets.fx.animations.nugget[0], x: ART_W - 34, y: 8 });
const fxLayer = new Container();
const pool = new ParticlePool(fxLayer, sheets.fx, { groundY: bg.groundY });
pool.onBounce = (kind, x, vy) => { // 금파편이 바닥에 튕기면 '팅'
  if (kind === 'nugget') sfx.play('ting', { vol: Math.min(1, vy * 5), pan: panAt(x), rate: 1 + Math.random() * 0.1 });
};

// 층 순서: 배경 → 돌 → 새 돌 → 돌 번쩍임 → 잔상 → 광부 → 빛(랜턴·헬멧 램프·타격 스파크) → 떠다니는 먼지 → 파티클 → 떠오르는 숫자
world.addChild(bg.sprite, rock.sprite, fresh.sprite, rockFlash.sprite, trail.container, miner.sprite,
  lanternGlow.graphic, helmetLamp.container, impactGlow.graphic, floatingMotes.container, fxLayer, texts.container);
overlay.addChild(screenFlash.graphic, counter.container); // 화면 번쩍임·금 카운터는 흔들리지 않는 층

// ---------- 디버그 표시 (D 키) ----------
// BitmapText: 글자가 매 프레임 바뀌어도 글자 그림을 다시 만들지 않음
const hud = new BitmapText({ text: '', style: { fontFamily: 'monospace', fontSize: 20, fill: '#e8e0d0' } });
app.stage.addChild(hud);
let fpsAvg = 60;

// ---------- 타임라인 이벤트 → 켜진 효과 실행 ----------
// strong: 부서지는 타격, hit: 몇 번째 타격
function onHit(strong, hit) {
  if (on('cameraShake')) cameraShake.trigger(strong ? { amp: 3, ampX: 2, duration: 260 } : { amp: 1, duration: 90 });
  if (on('rockShake')) rockShake.trigger();
  if (on('squashStretch')) squash.trigger({ amount: strong ? 0.3 : 0.16 });
  if (on('minerRecoil')) recoil.trigger({ distance: strong ? 3 : 2 });
  if (on('traumaShake')) trauma.add(strong ? 0.75 : 0.3);
  if (on('rockFlash')) rockFlash.trigger();
  if (on('impactGlow')) impactGlow.trigger(contact.x, contact.y);
  if (on('sparks')) emitSparks(pool, contact.x, contact.y);
  if (on('rockChips')) emitRockChips(pool, contact.x, contact.y);
  if (on('impactRing')) emitImpactRing(pool, contact.x, contact.y);
  if (on('dustPuff')) emitDustPuff(pool, contact.x, contact.y + 2);
  if (on('ceilingDebris')) {
    emitCeilingDebris(pool, { x0: 12, x1: ART_W - 12, ceilingY: bg.ceilingY, focusX: strong ? center.x : contact.x,
      amount: strong ? 1.8 : 0.6 + hit * 0.25, gravel: strong ? 6 : 0 }); // 뒤 타격일수록 더 많이
  }
  if (!strong) return;
  // 부서질 때만
  if (on('hitstop')) hitstop.trigger();
  if (on('screenFlash')) screenFlash.trigger();
  if (on('zoomPunch')) zoom.trigger({ amount: 0.06 });
  if (on('floatingText')) texts.spawn(center.x, contact.y - 10, '+1');
  if (on('goldCounter')) counter.add(1);
  if (on('rockShards')) emitRockShards(pool, center.x, contact.y);
  if (on('rockChips')) emitRockChips(pool, center.x, contact.y, { count: 12, spreadX: 10, spreadY: 6, arc: [0, 1], speed: [0.05, 0.15], life: [800, 1300], spin: 0.03 });
  if (on('goldNugget')) emitGoldNugget(pool, center.x, contact.y + 2);
  if (on('dustPuff')) emitDustPuff(pool, center.x, bg.groundY - 3, { count: 8, spread: 16 });
}

// 이벤트 종류마다 하나씩 (소리는 효과와 상관없이 항상)
const EVENTS = {
  strike() { sfx.play('whoosh', { pan: panAt(contact.x) - 0.2 }); },
  impact(e) {
    onHit(false, e.hit);
    sfx.play('clink', { pan: panAt(contact.x), rate: 1 + (e.hit - 1) * 0.04 }); // 뒤 타격일수록 음이 살짝 높음
  },
  break(e) {
    onHit(true, e.hit);
    sfx.play('break', { pan: panAt(contact.x) });
    sfx.play('pebbles', { pan: panAt(center.x), delay: 180, vol: 0.9 });
  },
  respawn() {
    if (on('dustPuff')) emitDustPuff(pool, center.x, bg.groundY - 2, { count: 4, spread: 14 });
    sfx.play('regrow', { pan: panAt(center.x) });
  },
};

// 효과를 끄면 진행 중이던 흔들림·번쩍임·멈춤도 바로 멈춤 (파티클은 남은 수명만큼 마저 움직이고 사라짐)
const RESET = { hitstop, cameraShake, rockShake, rockFlash, screenFlash, impactGlow,
  squashStretch: squash, minerRecoil: recoil, traumaShake: trauma, zoomPunch: zoom, afterimage: trail, floatingText: texts, goldCounter: counter };
toggles.subscribe(() => { for (const [id, m] of Object.entries(RESET)) if (!on(id)) m.reset(); });

// ---------- 시계와 한 프레임 ----------
let t = 0;              // 반복 시간 (ms). 히트스톱 동안은 멈춤
let lastSample = null;

// dt: 실제로 지난 시간(속도 반영). 효과·파티클은 dt로, 광부·돌은 히트스톱을 거친 시간으로 진행
function render(dt) {
  const prev = t;
  t = (t + hitstop.consume(dt)) % tl.LOOP;
  const s = tl.sample(t);
  for (const e of tl.eventsBetween(prev, t)) EVENTS[e.type]?.(e);

  // 스프라이트: 광부 프레임, 돌 단계, 쉬는 동안 잔해 → 새 돌 (광석 페이드가 꺼져 있으면 한 번에 바뀜)
  miner.sprite.gotoAndStop(s.minerFrame);
  rock.sprite.gotoAndStop(s.rockStage);
  const a = s.restMs < 0 ? { old: 1, fresh: 0 } : (on('respawnFade') ? respawnFadeAt : respawnSwapAt)(s.restMs);
  rock.sprite.alpha = a.old;
  fresh.sprite.alpha = a.fresh;
  fresh.sprite.visible = a.fresh > 0;
  // 튀어나오기: 새 돌이 나타나는 순간(쉬기 시작 후 600ms)부터 크기를 키움
  const pop = on('popIn') && s.restMs >= 0 ? popInAt(s.restMs - 600) : 1;
  fresh.sprite.scale.set(pop);
  fresh.sprite.x = rockX + rockCenterX * (1 - pop);

  // 타격감 (꺼져 있으면 trigger가 안 불려서 값이 0)
  const sq = squash.update(dt);
  rock.sprite.scale.set(sq.x, sq.y);
  rock.sprite.x = rockX + rockCenterX * (1 - sq.x) + rockShake.update(dt);
  rockFlash.update(dt, rock.sprite);
  miner.sprite.x = MINER_X + recoil.update(dt);
  const down = s.restMs < 0 && s.minerFrame >= miner.impactFrame - 2 && s.minerFrame <= miner.impactFrame; // 내려치는 프레임
  trail.update(dt, miner.sprite, on('afterimage') && down);
  // 화면: 흔들림 두 가지는 더하고, 줌 펀치는 타격점(contact)을 중심으로 확대
  const o = cameraShake.update(dt);
  const tr = trauma.update(dt);
  const z = zoom.update(dt);
  const S = stage.scale;
  world.scale.set(S * z);
  world.position.set((o.x + tr.x) * S + contact.x * S * (1 - z), (o.y + tr.y) * S + contact.y * S * (1 - z));
  screenFlash.update(dt);
  impactGlow.update(dt);

  // 분위기: 반복 위상(ph)으로 움직여서 한 바퀴가 끊김 없이 이어짐
  const ph = (2 * Math.PI * t) / tl.LOOP;
  lanternGlow.graphic.visible = on('lanternGlow');
  if (lanternGlow.graphic.visible) lanternGlow.update(ph);
  helmetLamp.set(on('helmetLamp') ? miner.lampAt(s.minerFrame) : null);
  floatingMotes.container.visible = on('floatingMotes');
  if (floatingMotes.container.visible) floatingMotes.update(ph);

  pool.update(dt);
  texts.update(dt);
  counter.container.visible = on('goldCounter');
  counter.update(dt);
  updateHud(s);
  lastSample = s;
}

// 디버그 글씨 (켜져 있을 때만)
function updateHud(s) {
  fpsAvg += (app.ticker.FPS - fpsAvg) * 0.05;
  hud.visible = debug;
  if (!debug) return;
  const dpr = window.devicePixelRatio || 1;
  hud.style.fontSize = Math.round(20 * dpr);
  hud.position.set(Math.round(10 * dpr), Math.round(8 * dpr));
  hud.text = `t ${t.toFixed(0).padStart(4)} / ${tl.LOOP} ms   frame ${s.minerFrame}   rock ${s.rockStage}   particles ${pool.count}   ` +
    `speed ${speed}x   fps ${fpsAvg.toFixed(0)}${paused ? '   PAUSED' : ''}${hitstop.active ? '   HITSTOP' : ''}\n` +
    `on: ${toggles.list().join(', ') || '(none)'}`;
}

// 효과 버튼 패널 (J 키로 접기/펴기)
const panel = createTogglePanel(document.getElementById('effects'), toggles);

app.ticker.add((ticker) => {
  if (paused) { render(0); return; }
  render(Math.min(ticker.deltaMS, MAX_STEP) * speed);
});

// 키보드: D 디버그, M 소리, Space 멈춤, , . 한 칸씩 이동, 1~4 속도, J 효과 패널
addEventListener('keydown', (e) => {
  if (e.target instanceof HTMLButtonElement && (e.key === ' ' || e.key === 'Enter')) return; // 버튼에 초점이 있으면 버튼이 처리
  if (e.key === 'd' || e.key === 'D') debug = !debug;
  else if (e.key === 'm' || e.key === 'M') toggleSound();
  else if (e.key === ' ') { paused = !paused; e.preventDefault(); }
  else if (e.key === ',') { paused = true; t = (t - 10 + tl.LOOP) % tl.LOOP; render(0); }
  else if (e.key === '.') { paused = true; render(10); }
  else if ('1234'.includes(e.key)) speed = [0.25, 0.5, 1, 2][Number(e.key) - 1];
  else if (e.key === 'j' || e.key === 'J') panel.toggle();
});

// 점검용 연결점: 상태 읽기, 원하는 시간으로 이동
window.__demo = {
  toggles,
  timeline: tl,
  pool,
  sfx,
  get t() { return t; },
  get state() { return lastSample; },
  // 효과가 지금 보이는지
  get view() {
    return { worldX: world.x, worldY: world.y, screenFlash: screenFlash.graphic.alpha, impactGlow: impactGlow.graphic.visible,
      rockFlash: rockFlash.sprite.visible, lantern: lanternGlow.graphic.visible, lamp: helmetLamp.container.visible,
      motes: floatingMotes.container.visible, hitstop: hitstop.active, particles: pool.count };
  },
  seek(ms) { t = ((ms % tl.LOOP) + tl.LOOP) % tl.LOOP; render(0); },
  pause(v = true) { paused = v; },
};
