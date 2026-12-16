// [개별 화면] 항목별 화면 구성 = 모듈 사용 예. 함수 이름이 catalog.js의 id와 같음
// view.html은 이 함수의 소스를 오른쪽 패널에 그대로 보여 줌. 그래서 각 함수는 짧고 그 모듈만 씀
// 효과 화면은 광산 배경 없이 에셋 보기 판(체크무늬 + 바닥선) 가운데에 효과만 올림
// 돌·광부는 효과가 작용할 대상이 꼭 필요할 때만 놓음 (돌 흔들림, 돌 번쩍임, 히트스톱, 헬멧 램프, 광석 페이드)
// ctx (view.js가 넘김): sheets 시트, world 장면, overlay 맨 위 층, scale 화면 배율,
//   viewer({ w, h, floor }) 보기 판 깔기 → { w, h, cx, cy, floor }, particles() 파티클 풀 (바닥 = floor),
//   every(ms, fn) 반복 실행, onTick(fn(dt, clock)) 매 프레임, caption/status 화면 아래 글씨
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

const LOOP = 4590; // 분위기 효과의 한 바퀴 (조합 장면과 같은 길이)
const ROCK_W = 44; // 돌 칸 너비

// 돌을 놓는 도우미: x = 돌 왼쪽 끝, 바닥에 세움
function placeRock(ctx, v, x = v.cx - ROCK_W / 2, stage = 0) {
  const rock = createRockBreak(ctx.sheets.rock, { x, y: v.floor });
  rock.sprite.gotoAndStop(stage);
  ctx.world.addChild(rock.sprite);
  return rock;
}

// 타격점: 판 가운데, 바닥보다 7px 위 (실제 장면에서 곡괭이가 돌에 닿는 높이)
const hitPoint = (v) => ({ x: v.cx, y: v.floor - 7 });

export const DEMOS = {
  // ---------- 스프라이트 ----------
  caveBackground(ctx) {
    const bg = createCaveBackground(ctx.sheets.bg); // 배경 자체가 에셋이라 이 화면만 320×180 그대로
    ctx.world.addChild(bg.sprite);
    ctx.caption(`땅 높이 groundY ${bg.groundY} · 랜턴 (${bg.lantern.x}, ${bg.lantern.y}) · 천장 ceilingY ${bg.ceilingY}`);
  },

  minerSwing(ctx) {
    const v = ctx.viewer({ w: 112, h: 80, floor: 72 });
    const miner = createMinerSwing(ctx.sheets.miner, { x: v.cx - 8, y: v.floor });
    ctx.world.addChild(miner.sprite);
    let t = 0;
    ctx.every(miner.total, () => { t = 0; }); // [R]: 처음부터
    ctx.onTick((dt) => {
      t += dt;
      const f = miner.frameAt(t);
      miner.sprite.gotoAndStop(f);
      ctx.status(`프레임 ${f} / ${miner.frameCount - 1} · ${miner.durations[f]}ms${f === miner.impactFrame ? ' · 타격 프레임' : ''}`);
    });
    ctx.caption(`한 번 휘두르기 ${miner.total}ms. [1] 0.25배속으로 프레임을 하나씩 보기 좋음`);
  },

  rockBreak(ctx) {
    const v = ctx.viewer({ w: 80, h: 56, floor: 46 });
    const rock = placeRock(ctx, v);
    let stage = 0;
    ctx.every(700, () => {
      stage = (stage + 1) % rock.stageNames.length;
      rock.sprite.gotoAndStop(stage);
      ctx.status(`단계 ${stage}: ${rock.stageNames[stage]}`);
    }, { first: 700 });
    ctx.status(`단계 0: ${rock.stageNames[0]}`);
    ctx.caption('0.7초마다 다음 단계. 실제 장면에서는 타격마다 한 단계씩 넘김');
  },

  // ---------- 타격감 ----------
  hitstop(ctx) {
    const v = ctx.viewer({ w: 240, h: 84, floor: 76 });
    // 왼쪽: 히트스톱 없음, 오른쪽: 타격 프레임에서 멈춤. 멈춤은 '시간'에 거는 효과라 광부·돌이 대상
    // 멈춤만 있으면 무엇이 멈췄는지 알기 어려워서, 양쪽에 같은 보조 효과(돌 번쩍임·돌 흔들림·불꽃)를 약하게 붙임
    // 보조 효과는 실제 시간(dt)으로 움직이므로 오른쪽은 '타격 순간 그림이 멈춘 채 번쩍임·불꽃이 터지는' 모습이 됨
    const pool = ctx.particles();
    const pairs = [24, 136].map((x) => {
      const miner = createMinerSwing(ctx.sheets.miner, { x, y: v.floor });
      const rock = placeRock(ctx, v, x + rockOffsetFromMiner(ctx.sheets.rock));
      const flash = createRockFlash({ textures: rock.flashTextures, peak: 0.6 });  // 약하게
      ctx.world.addChild(flash.sprite, miner.sprite);
      return { miner, rock, flash, shake: createRockShake({ amp: 1 }), rockX: rock.sprite.x, t: 0, frame: 0, hits: 0 };
    });
    const stop = createHitstop({ duration: 140 });
    ctx.every(4000, () => { for (const p of pairs) { p.t = 0; p.hits = 0; } stop.reset(); });
    ctx.onTick((dt) => {
      pairs.forEach((p, i) => {
        p.t += i === 1 ? stop.consume(dt) : dt; // 오른쪽만 히트스톱을 거친 시간으로 진행
        const f = p.miner.frameAt(p.t);
        if (f === p.miner.impactFrame && p.frame !== f) { // 타격 프레임에 막 들어옴
          p.hits = (p.hits + 1) % 4;
          p.rock.sprite.gotoAndStop(p.hits);
          p.flash.trigger();
          p.shake.trigger();
          emitSparks(pool, p.rock.contact.x, p.rock.contact.y, { count: 3 });
          if (i === 1) stop.trigger();
        }
        p.frame = f;
        p.miner.sprite.gotoAndStop(f);
        p.rock.sprite.x = p.rockX + p.shake.update(dt);
        p.flash.update(dt, p.rock.sprite);
      });
      ctx.status(stop.active ? '오른쪽 멈춤 중 (번쩍임·불꽃은 계속 움직임)' : '');
    });
    ctx.sideLabels(['히트스톱 없음', '히트스톱 140ms']);
    ctx.effectsOn([['hitstop', '오른쪽만'], ['rockFlash', '양쪽, 약하게'], ['rockShake', '양쪽, 1px'], ['sparks', '양쪽, 3개']]);
    ctx.caption('보조 효과는 양쪽이 같고 차이는 멈춤뿐. [1] 0.25배속으로 보면 오른쪽이 타격 순간에 잠깐 붙잡히는 게 보임');
  },

  cameraShake(ctx) {
    ctx.viewer({ w: 96, h: 56 }); // 판 전체(world)가 흔들림. 캔버스 테두리와 비교해서 보면 됨
    const shake = createCameraShake();
    let strong = false;
    ctx.every(900, () => {
      strong = !strong;
      shake.trigger(strong ? { amp: 3, ampX: 2, duration: 260 } : { amp: 1, duration: 90 });
      ctx.status(strong ? '세게 (부서질 때): 위아래 3px, 좌우 2px, 0.26초' : '약하게 (일반 타격): 위아래 1px, 0.09초');
    });
    ctx.onTick((dt) => {
      const o = shake.update(dt);
      ctx.world.position.set(o.x * ctx.scale, o.y * ctx.scale); // 아트 픽셀 → 기기 픽셀
    });
    ctx.caption('보기 판 전체가 흔들림 (캔버스 가장자리와 비교). 0.9초마다 약하게·세게 번갈아');
  },

  rockShake(ctx) {
    const v = ctx.viewer({ w: 80, h: 56, floor: 46 });
    const rock = placeRock(ctx, v); // 흔들림을 받을 대상
    const baseX = rock.sprite.x;
    const shake = createRockShake();
    ctx.every(800, () => shake.trigger());
    ctx.onTick((dt) => { rock.sprite.x = baseX + shake.update(dt); });
    ctx.caption('대상 돌의 x만 흔듦. 0.8초마다 한 번');
  },

  rockFlash(ctx) {
    const v = ctx.viewer({ w: 80, h: 56, floor: 46 });
    const rock = placeRock(ctx, v); // 번쩍임이 덮을 대상
    const flash = createRockFlash({ textures: rock.flashTextures });
    ctx.world.addChild(flash.sprite);
    let stage = 0;
    ctx.every(800, () => {
      stage = (stage + 1) % 4; // 단계마다 흰 실루엣도 그 단계 모양
      rock.sprite.gotoAndStop(stage);
      flash.trigger();
    });
    ctx.onTick((dt) => flash.update(dt, rock.sprite));
    ctx.caption('대상 돌 위에 같은 모양의 흰 실루엣을 겹침. 0.8초마다 단계를 넘기며 번쩍');
  },

  screenFlash(ctx) {
    const v = ctx.viewer({ w: 96, h: 56 });
    const flash = createScreenFlash({ width: v.w, height: v.h });
    ctx.overlay.addChild(flash.graphic);
    ctx.every(1200, () => flash.trigger());
    ctx.onTick((dt) => flash.update(dt));
    ctx.caption('판 전체를 덮는 사각형. 1.2초마다 한 번');
  },

  impactGlow(ctx) {
    const v = ctx.viewer({ w: 48, h: 32, floor: 30 });
    const glow = createImpactGlow();
    ctx.world.addChild(glow.graphic);
    ctx.every(800, () => glow.trigger(v.cx, v.cy));
    ctx.onTick((dt) => glow.update(dt));
    ctx.caption('가운데에서 0.8초마다 (실제 장면에서는 곡괭이가 닿는 점 rock.contact)');
  },

  squashStretch(ctx) {
    const v = ctx.viewer({ w: 80, h: 56, floor: 46 });
    const rock = placeRock(ctx, v); // 찌그러질 대상
    const baseX = rock.sprite.x;
    const centerX = rock.center.x - baseX; // 기준점(왼쪽)에서 돌 가운데까지
    const squash = createSquashStretch();
    let strong = false;
    ctx.every(900, () => {
      strong = !strong;
      squash.trigger({ amount: strong ? 0.3 : 0.18 });
      ctx.status(strong ? '세게: 세로 30% 납작' : '약하게: 세로 18% 납작');
    });
    ctx.onTick((dt) => {
      const s = squash.update(dt);
      rock.sprite.scale.set(s.x, s.y);
      rock.sprite.x = baseX + centerX * (1 - s.x); // 가운데를 기준으로 커지고 줄게
    });
    ctx.caption('바닥에 붙은 채 눌렸다가 위로 늘어나며 돌아옴. [1] 0.25배속으로 보기 좋음');
  },

  minerRecoil(ctx) {
    const v = ctx.viewer({ w: 112, h: 80, floor: 72 });
    const minerX = 34;
    const miner = createMinerSwing(ctx.sheets.miner, { x: minerX, y: v.floor });
    placeRock(ctx, v, minerX + rockOffsetFromMiner(ctx.sheets.rock)); // 맞는 돌 (반동의 이유)
    ctx.world.addChild(miner.sprite);
    const recoil = createMinerRecoil();
    let t = 0, frame = -1;
    ctx.every(miner.total, () => { t = 0; });
    ctx.onTick((dt) => {
      t += dt;
      const f = miner.frameAt(t);
      if (f === miner.impactFrame && frame !== f) recoil.trigger(); // 타격 프레임에 막 들어옴
      frame = f;
      miner.sprite.gotoAndStop(f);
      const dx = recoil.update(dt);
      miner.sprite.x = minerX + dx;
      ctx.status(dx ? `밀림 ${dx}px` : '');
    });
    ctx.caption('타격 프레임에서 왼쪽으로 2px 밀렸다 0.18초에 걸쳐 돌아옴');
  },

  traumaShake(ctx) {
    ctx.viewer({ w: 96, h: 56 }); // 판 전체가 흔들림
    const shake = createTraumaShake();
    let n = 0;
    ctx.every(200, () => {
      n = (n + 1) % 16;
      if (n < 6) shake.add(0.3); // 6번 연속으로 치고 잠깐 쉼
    });
    ctx.onTick((dt) => {
      const o = shake.update(dt);
      ctx.world.position.set(o.x * ctx.scale, o.y * ctx.scale);
      ctx.status(`트라우마 ${shake.trauma.toFixed(2)} → 흔들림 폭 ${(5 * shake.trauma ** 2).toFixed(1)}px`);
    });
    ctx.caption('0.2초 간격으로 6번 연속 타격 → 쉼. 쌓일수록 크게 흔들리고(폭 = 5px × 트라우마²), 쉬면 1초에 0.9씩 줄어듦');
  },

  zoomPunch(ctx) {
    const v = ctx.viewer({ w: 96, h: 56, floor: 46 });
    placeRock(ctx, v); // 확대 기준점이 보이도록 돌을 놓음
    const zoom = createZoomPunch();
    const focus = { x: v.cx, y: v.floor - 12 };
    ctx.every(1000, () => zoom.trigger({ amount: 0.08 }));
    ctx.onTick((dt) => {
      const z = zoom.update(dt);
      ctx.world.scale.set(ctx.scale * z);
      ctx.world.position.set(focus.x * ctx.scale * (1 - z), focus.y * ctx.scale * (1 - z)); // focus가 제자리에
      ctx.status(z > 1 ? `배율 ${z.toFixed(3)}` : '');
    });
    ctx.caption('1초마다 돌 가운데를 중심으로 8% 확대 → 0.22초에 걸쳐 원래대로');
  },

  afterimage(ctx) {
    const v = ctx.viewer({ w: 112, h: 80, floor: 72 });
    const miner = createMinerSwing(ctx.sheets.miner, { x: v.cx - 8, y: v.floor });
    const trail = createAfterimage();
    ctx.world.addChild(trail.container, miner.sprite); // 잔상은 원본 뒤에
    let t = 0;
    ctx.every(miner.total, () => { t = 0; });
    ctx.onTick((dt) => {
      t += dt;
      const f = miner.frameAt(t);
      miner.sprite.gotoAndStop(f);
      const down = f >= miner.impactFrame - 2 && f <= miner.impactFrame; // 내려치는 프레임만
      trail.update(dt, miner.sprite, down);
      ctx.status(down ? '내려치기: 잔상 남기는 중' : '');
    });
    ctx.caption(`타격 전 3프레임(${miner.impactFrame - 2}~${miner.impactFrame}) 동안만 잔상. [1] 0.25배속으로 보면 잘 보임`);
  },

  // ---------- UI 피드백 ----------
  floatingText(ctx) {
    const v = ctx.viewer({ w: 64, h: 40, floor: 34 });
    const texts = createFloatingText();
    ctx.world.addChild(texts.container);
    const samples = [['+1', 0xffd860], ['+5', 0xffd860], ['-3', 0xff7a6a], ['x2', 0x9ae0ff]];
    let i = 0;
    ctx.every(700, () => {
      const [text, color] = samples[i++ % samples.length];
      texts.spawn(v.cx, v.floor - 6, text, { color });
    });
    ctx.onTick((dt) => texts.update(dt));
    ctx.caption("0.7초마다 '+1', '+5', '-3', 'x2'. 색으로 종류를 구분");
  },

  goldCounter(ctx) {
    ctx.viewer({ w: 48, h: 24, floor: 23 });
    const counter = createGoldCounter({ icon: ctx.sheets.fx.animations.nugget[0], x: 8, y: 9 });
    ctx.overlay.addChild(counter.container);
    let big = false;
    ctx.every(1400, () => {
      big = !big;
      counter.add(big ? 5 : 1);
      ctx.status(big ? '+5: 1씩 다섯 번 톡톡 올라감' : '+1');
    });
    ctx.onTick((dt) => counter.update(dt));
    ctx.caption('1.4초마다 +1, +5 번갈아. 숫자는 70ms마다 1씩 따라감');
  },

  // ---------- 파티클 ----------
  sparks(ctx) {
    const v = ctx.viewer({ w: 64, h: 40, floor: 32 });
    const pool = ctx.particles();
    const p = hitPoint(v);
    ctx.every(700, () => emitSparks(pool, p.x, p.y));
    ctx.caption('타격점에서 0.7초마다 4개');
  },

  rockChips(ctx) {
    const v = ctx.viewer({ w: 112, h: 64, floor: 50 });
    const pool = ctx.particles();
    const p = hitPoint(v);
    let big = false;
    ctx.every(1100, () => {
      big = !big;
      if (big) emitRockChips(pool, p.x, p.y, { count: 12, spreadX: 10, spreadY: 6, arc: [0, 1], speed: [0.05, 0.15], life: [800, 1300], spin: 0.03 });
      else emitRockChips(pool, p.x, p.y);
      ctx.status(big ? '부서질 때: 12개, 사방으로' : '일반 타격: 6개, 광부 쪽(왼쪽) 위로');
    });
    ctx.caption('일반 타격·부서질 때를 번갈아');
  },

  impactRing(ctx) {
    const v = ctx.viewer({ w: 40, h: 28, floor: 26 });
    const pool = ctx.particles();
    ctx.every(600, () => emitImpactRing(pool, v.cx, v.cy));
    ctx.caption('0.6초마다. [1] 0.25배속으로 보면 3프레임이 보임');
  },

  dustPuff(ctx) {
    const v = ctx.viewer({ w: 80, h: 48, floor: 38 });
    const pool = ctx.particles();
    const p = hitPoint(v);
    let big = false;
    ctx.every(900, () => {
      big = !big;
      if (big) emitDustPuff(pool, v.cx, v.floor - 3, { count: 8, spread: 16 });
      else emitDustPuff(pool, p.x, p.y + 2);
      ctx.status(big ? '부서질 때: 바닥에서 8개' : '타격 때: 타격점에서 2개');
    });
    ctx.caption('타격 때·부서질 때를 번갈아');
  },

  rockShards(ctx) {
    const v = ctx.viewer({ w: 128, h: 72, floor: 58 });
    const pool = ctx.particles();
    ctx.every(1500, () => emitRockShards(pool, v.cx, v.floor - 7));
    ctx.caption('1.5초마다 7개. 바닥에서 두 번 튕김');
  },

  goldNugget(ctx) {
    const v = ctx.viewer({ w: 144, h: 64, floor: 52 });
    const pool = ctx.particles();
    let bounces = 0;
    pool.onBounce = (kind) => { if (kind === 'nugget') ctx.status(`튕김 ${++bounces}번 (여기에 '팅' 소리를 붙임)`); };
    // 왼쪽으로 굴러가므로 오른쪽에서 출발
    ctx.every(2300, () => { bounces = 0; emitGoldNugget(pool, v.w - 40, v.floor - 5); });
    ctx.caption('2.3초마다 하나. 세 번 튕기고 멈추면 반짝임');
  },

  ceilingDebris(ctx) {
    const v = ctx.viewer({ w: 160, h: 96, floor: 88 });
    const pool = ctx.particles();
    let big = false;
    ctx.every(1600, () => {
      big = !big;
      emitCeilingDebris(pool, { x0: 8, x1: v.w - 8, ceilingY: 4, focusX: v.cx, amount: big ? 1.8 : 0.85, gravel: big ? 6 : 0 });
      ctx.status(big ? '부서질 때: 1.8배 + 잔돌 6개' : '일반 타격: 0.85배');
    });
    ctx.caption('판 맨 위(ceilingY 4) 전체에서, 가운데(focusX) 위쪽에 더 많이');
  },

  // ---------- 분위기 ----------
  lanternGlow(ctx) {
    const v = ctx.viewer({ w: 128, h: 112, floor: 111 });
    const lamp = createLanternGlow({ x: v.cx, y: v.cy });
    ctx.world.addChild(lamp.graphic);
    ctx.onTick((dt, clock) => lamp.update(2 * Math.PI * clock / LOOP));
    ctx.caption(`원 3겹(반지름 46·30·16). 위상 = 2π × 시간 / ${LOOP}ms (한 바퀴에 7번·17번 흔들림)`);
  },

  helmetLamp(ctx) {
    const v = ctx.viewer({ w: 128, h: 80, floor: 72 });
    // 램프는 광부 프레임의 lamp·look 값을 따라가므로 광부가 대상으로 필요
    const miner = createMinerSwing(ctx.sheets.miner, { x: 40, y: v.floor });
    ctx.world.addChild(miner.sprite);
    const lamp = createHelmetLamp();
    ctx.world.addChild(lamp.container);
    let t = 0;
    ctx.every(miner.total, () => { t = 0; });
    ctx.onTick((dt) => {
      t += dt;
      const f = miner.frameAt(t);
      miner.sprite.gotoAndStop(f);
      lamp.set(miner.lampAt(f)); // 프레임별 램프 위치·시선을 그대로 넘김
    });
    ctx.caption('광부 프레임마다 시트의 lamp·look 값으로 위치·방향을 맞춤');
  },

  floatingMotes(ctx) {
    const v = ctx.viewer({ w: 128, h: 80, floor: 79 });
    const motes = createFloatingMotes({
      texture: ctx.sheets.fx.animations.mote[0], anchor: ctx.sheets.fx.data.meta.anchor,
      area: { x: 8, y: 8, w: v.w - 16, h: v.h - 16 }, light: { x: v.cx, y: v.cy },
    });
    ctx.world.addChild(motes.container);
    ctx.onTick((dt, clock) => motes.update(2 * Math.PI * clock / LOOP));
    ctx.caption('26개. 빛(light, 여기서는 가운데)에 가까울수록 밝음');
  },

  // ---------- 전환 ----------
  respawnFade(ctx) {
    const v = ctx.viewer({ w: 128, h: 56, floor: 46 });
    // 왼쪽: 한 번에 바꿈(효과 없음), 오른쪽: 페이드. 각각 잔해(3단계)와 새 돌(0단계)을 같은 자리에 겹침
    const sides = [[v.w / 4 - ROCK_W / 2, respawnSwapAt], [v.w * 3 / 4 - ROCK_W / 2, respawnFadeAt]].map(([x, at]) => ({
      old: placeRock(ctx, v, x, 3), fresh: placeRock(ctx, v, x, 0), at,
    }));
    let ms = 0;
    ctx.every(1800, () => { ms = 0; }, { first: 1800 });
    ctx.onTick((dt) => {
      ms += dt;
      for (const s of sides) { const a = s.at(ms); s.old.sprite.alpha = a.old; s.fresh.sprite.alpha = a.fresh; }
      ctx.status(`쉬기 시작 후 ${Math.round(ms)}ms`);
    });
    ctx.sideLabels(['효과 없음 (한 번에)', '광석 페이드']);
    ctx.caption('왼쪽: 효과 없음 (한 번에 바꿈) · 오른쪽: 페이드 (1.8초마다 처음부터)');
  },

  popIn(ctx) {
    const v = ctx.viewer({ w: 80, h: 56, floor: 46 });
    const rock = placeRock(ctx, v);
    const baseX = rock.sprite.x;
    const centerX = rock.center.x - baseX;
    let ms = 0;
    ctx.every(1300, () => { ms = 0; });
    ctx.onTick((dt) => {
      ms += dt;
      const s = popInAt(ms);
      rock.sprite.scale.set(s);
      rock.sprite.x = baseX + centerX * (1 - s); // 가운데 아래에서 커지게
      ctx.status(`배율 ${s.toFixed(2)}`);
    });
    ctx.caption('0 → 약 1.1 → 1 (0.36초). 1.3초마다 다시');
  },
};
