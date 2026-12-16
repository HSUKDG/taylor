// [도구] 데모의 스프라이트 시트를 전부 코드로 그려서 저장 (픽셀 아트)
// 출력: public123/assets/sprites/{miner,rock,fx,bg}.png + .json
// JSON은 TexturePacker "hash" 형식(PixiJS Spritesheet가 읽는 형식)이고, 아래 정보를 더 넣음:
//   frames[*].duration  - 프레임 표시 시간(ms)
//   frames[*].lamp/look - 광부 전용: 헬멧 램프 렌즈 위치와 시선 (화면에서 램프 빛을 그릴 때 사용)
//   meta.pivot          - 칸 안의 기준점 픽셀 (발 / 땅에 닿는 점)
//   meta.anchor         - 0~1 비율 기준점 (프레임 크기가 제각각인 fx 시트용)
//   meta.events         - 게임 이벤트를 일으키는 프레임 번호 (impact = 타격)
// 그리기·PNG·시트 묶기 도우미는 tools/lib/에 있음
// 실행: npm run sprites
import { mkdirSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { Img, hex, hash } from './lib/raster.mjs';
import { packSheet } from './lib/sheet.mjs';

// 출력 폴더, 시트 저장 함수 (출력 폴더를 고정한 버전)
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUT = path.join(ROOT, 'public123', 'assets', 'sprites');
const pack = (name, rows, meta) => packSheet(OUT, name, rows, meta);

// ---------- 색 팔레트 (D = 어두운 색, L = 밝은 색) ----------
const C = {
  outline: hex('#1b1420'), inner: hex('#2c2030'),
  skin: hex('#e3a473'), skinD: hex('#b97a52'), skinL: hex('#f2c39a'), blush: hex('#d58a6a'),
  beard: hex('#6b4a33'), beardD: hex('#4c3324'), beardL: hex('#8a6446'),
  hair: hex('#4c3324'),
  eye: hex('#231a22'),
  helmet: hex('#e9b934'), helmetD: hex('#b2852a'), helmetL: hex('#f7da7a'),
  lamp: hex('#fff7c8'), lampHouse: hex('#4a4650'),
  shirt: hex('#3b70aa'), shirtD: hex('#2a4f7c'), shirtL: hex('#5a92c8'), shirtDD: hex('#213d60'),
  glove: hex('#8a5a36'), gloveD: hex('#64401f'), gloveL: hex('#a8774c'),
  strap: hex('#5a3a22'),
  pants: hex('#5b4733'), pantsD: hex('#3f3123'), pantsL: hex('#73603f'), patch: hex('#7a6a4a'),
  belt: hex('#2c2018'), buckle: hex('#d8b650'),
  boot: hex('#2b2129'), bootL: hex('#4a3a46'), sole: hex('#151017'),
  handle: hex('#8b5b31'), handleD: hex('#66421f'), handleL: hex('#a87444'),
  steel: hex('#9aa5b2'), steelL: hex('#dfe6ee'), steelD: hex('#59636f'),
  smear: hex('#dfe6ee', 90),
  rock: hex('#6c635b'), rockL: hex('#8c8279'), rockH: hex('#ada197'), rockD: hex('#4b443e'), rockDD: hex('#37312d'),
  crack: hex('#211c1a'),
  ore: hex('#e7b843'), oreL: hex('#fff0a0'),
  spark: hex('#ffd860'), sparkL: hex('#fffbe0'),
  dust: hex('#b9ab9c'),
};


// =====================================================================
// 광부 (곡괭이 포함) — 64x64 칸, 오른쪽을 봄, 발 기준점 (24, 61)
// 간단한 뼈대(엉덩이, 어깨, 팔·다리는 2관절 IK)를 3겹으로 그림:
// 뒤쪽 팔다리 → 몸통 → 앞팔 + 곡괭이. 위 겹이 아래 겹을 가리는 곳엔
// 안쪽 윤곽선을 넣어서 겹친 부분도 구분되게 함
// =====================================================================
const MW = 64, MH = 64, AX = 24, GY = 61; // 칸 크기, 발 x, 땅 y
const D2R = Math.PI / 180;
const HANDLE = 17;            // 앞손 -> 곡괭이 머리까지 자루 길이
const ARM = [8, 8], LEG = [6, 6]; // 팔·다리 뼈 길이 (위, 아래)

// 한 번 휘두르기: 준비 → 들어올림 → 머리 위 → 내려침 → 타격 → 반동 → 준비
// a    자루 각도 (도, 0 = 오른쪽, + = 시계방향/아래)
// hand 앞손 위치 (앞 어깨 기준)
// lean 상체 기울기 (+ 앞으로), hip 엉덩이 이동, dy 웅크림, look 시선 (-1 위, +1 아래), ms 표시 시간
// smearFrom: 빠르게 내려치는 프레임에 그릴 잔상의 시작 각도
const SWING = [
  { a: -8, hand: [10, 4], lean: 0, hip: 0, dy: 0, look: 0, ms: 130 }, // 0 준비 (반복이 여기서 이어짐)
  { a: -50, hand: [8, -3], lean: -1, hip: -1, dy: 0, look: 0, ms: 100 }, // 1 들어올림
  { a: -104, hand: [-3, -16], lean: -1, hip: -1, dy: 0, look: -1, ms: 100 }, // 2 더 올림
  { a: -142, hand: [-7, -14], lean: -2, hip: -1, dy: 0, look: -1, ms: 190 }, // 3 머리 위에서 멈춤 (손이 머리 뒤)
  { a: -72, hand: [6, -11], lean: 0, hip: 0, dy: 0, look: 0, ms: 45, smearFrom: -142 }, // 4 내려침
  { a: -22, hand: [11, -2], lean: 1, hip: 0, dy: 1, look: 1, ms: 45, smearFrom: -72 }, // 5 내려침
  { a: 6, hand: [12, 4], lean: 3, hip: 1, dy: 2, look: 1, ms: 150 }, // 6 타격
  { a: 0, hand: [11, 4], lean: 2, hip: 1, dy: 2, look: 1, ms: 90 }, // 7 반동
  { a: -4, hand: [11, 4], lean: 1, hip: 0, dy: 1, look: 0, ms: 90 }, // 8 회복
  { a: -6, hand: [10, 4], lean: 0, hip: 0, dy: 0, look: 0, ms: 90 }, // 9 자리 잡기 -> 0
];
const IMPACT_FRAME = 6; // 곡괭이가 돌에 닿는 프레임
const R = Math.round; // 반올림 줄임말

// 2관절 IK: 뿌리(어깨·엉덩이)와 끝(손·발) 위치로 관절(팔꿈치·무릎) 위치를 계산
// bend +1: 관절이 시계방향 쪽(팔꿈치 아래), -1: 무릎이 앞으로
function ik(root, target, [l1, l2], bend) {
  const dx = target[0] - root[0], dy = target[1] - root[1];
  const d = Math.max(0.01, Math.min(Math.hypot(dx, dy), l1 + l2 - 0.01));
  const th = Math.atan2(dy, dx);
  const al = Math.acos(Math.max(-1, Math.min(1, (l1 * l1 + d * d - l2 * l2) / (2 * l1 * d))));
  return {
    joint: [root[0] + l1 * Math.cos(th + bend * al), root[1] + l1 * Math.sin(th + bend * al)],
    end: [root[0] + d * Math.cos(th), root[1] + d * Math.sin(th)],
  };
}

// 손 위치와 자루 각도로 곡괭이 모양 계산: 자루 방향, 머리 위치, 찍는 끝(tip)
function pickFrom(hf, deg) {
  const a = deg * D2R, dir = [Math.cos(a), Math.sin(a)], per = [-Math.sin(a), Math.cos(a)];
  const end = [hf[0] + HANDLE * dir[0], hf[1] + HANDLE * dir[1]];
  // 휘어진 머리: s>0은 뾰족한 찍는 쪽, s<0은 짧은 뒤쪽
  const headPt = (s) => [end[0] + s * per[0] - (s * s / 26) * dir[0], end[1] + s * per[1] - (s * s / 26) * dir[1]];
  return { dir, per, end, headPt, tip: headPt(8) };
}

// 자세 하나(p)로 뼈대 전체 계산: 어깨·엉덩이 위치, 팔·다리 관절, 곡괭이
function skeleton(p) {
  const hipY = 47 + p.dy, hipX = AX + p.hip;
  const topX = hipX + p.lean, shY = 35 + p.dy;
  const shF = [topX + 2, shY + 1], shB = [topX - 3, shY + 1];
  // 손을 높이 들면 팔꿈치를 뒤로 보내서 팔이 얼굴을 가리지 않게 함
  const elbow = p.hand[1] < -12 ? -1 : 1;
  const armF = ik(shF, [shF[0] + p.hand[0], shF[1] + p.hand[1]], ARM, elbow);
  const hf = armF.end;
  const P = pickFrom(hf, p.a);
  const armB = ik(shB, [hf[0] - 3 * P.dir[0], hf[1] - 3 * P.dir[1]], ARM, elbow);
  const legB = ik([hipX - 3, hipY], [AX - 5, GY - 3], LEG, -1);
  const legF = ik([hipX + 2, hipY], [AX + 5, GY - 3], LEG, -1);
  return { hipY, hipX, topX, shY, shF, shB, armF, armB, hf, legB, legF, ...P };
}

// 팔다리 한 마디 그리기 (a에서 b까지 두께 th 선)
const limb = (g, a, b, c, th) => g.line(a[0], a[1], b[0], b[1], c, th);

// 장화 (back = 뒤쪽 발이면 어둡게)
function boot(g, fx, back) {
  const y = GY - 3;
  g.rect(fx - 2, y - 1, 4, 2, back ? C.sole : C.boot); // 발목
  g.rect(fx - 2, y, 7, 2, back ? C.sole : C.boot); // 발, 앞코가 앞으로
  if (!back) { g.rect(fx + 3, y, 2, 1, C.bootL); g.rect(fx - 2, y - 1, 1, 2, C.bootL); }
  g.rect(fx - 2, y + 2, 7, 1, C.sole); // 밑창
}

// 장갑 (back = 뒤쪽 손이면 어둡게)
function glove(g, h, back) {
  const x = R(h[0]), y = R(h[1]);
  g.rect(x - 1, y - 1, 3, 3, back ? C.gloveD : C.glove);
  if (!back) { g.set(x - 1, y - 1, C.gloveL); g.set(x + 1, y + 1, C.gloveD); }
}

// 몸통: 셔츠(왼쪽 어둡게, 오른쪽 밝게), 멜빵, 옷 주름, 옷깃, 벨트
function torso(g, K, p) {
  const top = K.shY - 1, bot = K.hipY + 1;
  for (let y = top; y <= bot; y++) {
    const t = (bot - y) / (bot - top);
    const cx = K.hipX + R(p.lean * t);
    let L = cx - 5, Rt = cx + 4;
    if (y === top) { L++; Rt--; } // 어깨를 둥글게
    if (y > top + 6 && y < bot - 2) Rt++; // 배가 살짝 나옴
    for (let x = L; x <= Rt; x++) {
      let c = C.shirt;
      if (x <= L + 1) c = C.shirtD;
      else if (x >= Rt - 1 && y < bot - 3) c = C.shirtL;
      g.set(x, y, c);
    }
    if (y < bot - 2) { g.set(cx - 2, y, C.strap); g.set(cx + 2, y, C.strap); } // 멜빵
    if (y === top + 9) g.set(cx, y, C.shirtD); // 셔츠 주름
  }
  g.set(K.topX + 1, top, C.skinD); g.set(K.topX + 1, top + 1, C.skin); // 열린 옷깃
  // 벨트 + 버클
  g.rect(K.hipX - 5, bot - 2, 11, 2, C.belt);
  g.rect(K.hipX + 2, bot - 2, 2, 2, C.buckle);
}

// 머리: 얼굴, 머리카락, 귀, 눈, 코, 수염, 헬멧, 램프. 헬멧 램프 렌즈 위치(칸 px)를 돌려줌
function head(g, K, p) {
  const hx = K.topX - 3 + (p.lean >= 2 ? 1 : 0), hy = K.shY - 11 + (p.look > 0 ? 1 : 0);
  g.rect(hx + 3, hy + 8, 3, 3, C.skinD); // 목
  g.rect(hx, hy, 8, 9, C.skin); // 얼굴
  g.rect(hx + 6, hy + 1, 1, 2, C.skinL); // 이마 하이라이트
  g.rect(hx, hy, 4, 3, C.hair); g.rect(hx, hy + 3, 1, 3, C.hair); // 헬멧 아래 머리카락
  g.rect(hx + 2, hy + 3, 2, 3, C.skinD); g.set(hx + 3, hy + 4, C.blush); // 귀
  const ey = hy + 3 + p.look;
  g.rect(hx + 5, ey - 1, 2, 1, C.beardD); // 눈썹
  g.set(hx + 6, ey, C.eye);
  g.set(hx + 8, hy + 4, C.skin); g.set(hx + 8, hy + 5, C.skinD); // 코
  g.set(hx + 6, hy + 5, C.blush); // 볼
  // 턱수염 + 콧수염
  g.rect(hx + 3, hy + 6, 5, 1, C.beard); g.rect(hx + 6, hy + 6, 3, 1, C.beardL);
  g.rect(hx + 2, hy + 7, 7, 1, C.beard);
  g.rect(hx + 2, hy + 8, 6, 1, C.beard);
  g.rect(hx + 3, hy + 9, 4, 1, C.beardD);
  g.rect(hx + 2, hy + 5, 1, 2, C.beard); // 구레나룻
  // 헬멧: 윗부분, 챙, 램프
  g.rect(hx + 1, hy - 5, 6, 1, C.helmet); g.rect(hx + 2, hy - 5, 2, 1, C.helmetL);
  g.rect(hx - 1, hy - 4, 10, 3, C.helmet);
  g.rect(hx + 1, hy - 4, 3, 1, C.helmetL); g.set(hx + 1, hy - 3, C.helmetL);
  g.rect(hx - 1, hy - 2, 2, 1, C.helmetD);
  g.rect(hx - 1, hy - 1, 12, 1, C.helmetD); // 챙 (앞쪽이 더 김)
  g.rect(hx + 8, hy - 4, 2, 3, C.lampHouse);
  g.rect(hx + 10, hy - 4, 1, 2, C.lamp);
  return { x: hx + 10.5, y: hy - 3 };
}

// 곡괭이: 나무 자루 + 휘어진 쇠 머리(가운데가 두꺼움, 끝은 밝게)
function pickaxe(g, K) {
  const { hf, dir, end } = K;
  const butt = [hf[0] - 6 * dir[0], hf[1] - 6 * dir[1]];
  limb(g, butt, end, C.handle, 2);
  limb(g, hf, end, C.handleD, 1);
  g.rect(R(butt[0]), R(butt[1]), 2, 2, C.handleD);
  for (let s = -6; s <= 8; s += 0.25) {
    const [x, y] = K.headPt(s);
    const th = Math.abs(s) <= 2 ? 3 : Math.abs(s) <= 5 ? 2 : 1;
    for (let k = 0; k < th; k++) {
      const o = k - (th - 1) / 2;
      const c = s > 6.5 ? C.steelL : s < -5 ? C.steelD : o > 0.4 ? C.steelL : o < -0.4 ? C.steelD : C.steel;
      g.set(R(x + o * dir[0]), R(y + o * dir[1]), c);
    }
  }
  g.rect(R(end[0]) - 1, R(end[1]) - 1, 2, 2, C.steelD); // 자루 끼우는 부분
}

// src를 dst 위에 덮어 그리되, 이미 그려진 것과 겹치는 경계에 윤곽선을 넣음
function overlay(dst, src, color) {
  for (let y = 0; y < src.h; y++) for (let x = 0; x < src.w; x++) {
    if (src.alpha(x, y) || !dst.alpha(x, y)) continue;
    if (src.alpha(x - 1, y) || src.alpha(x + 1, y) || src.alpha(x, y - 1) || src.alpha(x, y + 1)) dst.set(x, y, color);
  }
  dst.blit(src, 0, 0);
}

// 잔상: 빠르게 내려치는 프레임에서, 지난 프레임부터 곡괭이 머리가 지나간 자리에 흐린 호를 그림
function smear(g, K, p) {
  const from = p.smearFrom + (p.a - p.smearFrom) * 0.25;
  for (let a = from; a < p.a - 4; a += 2) {
    const P = pickFrom(K.hf, a);
    for (const s of [8, 6, 3]) {
      const [x, y] = P.headPt(s);
      if (!g.alpha(R(x), R(y))) g.set(R(x), R(y), C.smear);
    }
  }
}

// 자세 하나로 광부 프레임 한 장 그리기 (3겹을 따로 그려 합친 뒤 외곽선 + 잔상)
function drawMiner(p) {
  const K = skeleton(p);
  const back = new Img(MW, MH), body = new Img(MW, MH), front = new Img(MW, MH);

  // 뒤 겹: 먼 쪽 다리와 팔 (그늘이라 어둡게)
  limb(back, [K.hipX - 3, K.hipY], K.legB.joint, C.pantsD, 4);
  limb(back, K.legB.joint, K.legB.end, C.pantsD, 4);
  boot(back, AX - 5, true);
  limb(back, K.shB, K.armB.joint, C.shirtDD, 3);
  limb(back, K.armB.joint, K.armB.end, C.skinD, 3);
  glove(back, K.armB.end, true);

  // 몸 겹: 가까운 쪽 다리, 몸통, 머리
  limb(body, [K.hipX + 2, K.hipY], K.legF.joint, C.pants, 4);
  limb(body, K.legF.joint, K.legF.end, C.pants, 4);
  body.rect(R(K.legF.joint[0]) - 1, R(K.legF.joint[1]) - 1, 3, 2, C.patch); // 무릎 덧댐
  boot(body, AX + 5, false);
  torso(body, K, p);
  const lamp = head(body, K, p);

  // 앞 겹: 곡괭이, 그 위에 가까운 팔 (걷은 소매: 위팔은 셔츠, 아래팔은 맨살)
  pickaxe(front, K);
  limb(front, K.shF, K.armF.joint, C.shirt, 3);
  limb(front, K.armF.joint, K.hf, C.skin, 3);
  front.rect(R(K.armF.joint[0]) - 1, R(K.armF.joint[1]) - 1, 3, 3, C.shirtL); // 걷어 올린 소매
  glove(front, K.hf, false);

  // 세 겹을 합치고 외곽선, 내려치는 프레임이면 잔상
  const g = new Img(MW, MH);
  g.blit(back, 0, 0);
  overlay(g, body, C.inner);
  overlay(g, front, C.inner);
  g.outline(C.outline);
  if (p.smearFrom != null) smear(g, K, p);
  return { img: g, lamp, look: p.look };
}

// =====================================================================
// 돌 — 44x34 칸, 땅 위에 놓임 (아래쪽 줄 = 땅)
// =====================================================================
const RW = 44, RH = 34, RGY = RH - 2; // 칸 크기, 땅 줄
const RCX = 22, RCY = 22, RRX = 18, RRY = 13; // 돌 타원의 중심과 반지름

// (x, y)가 돌 안인지: 울퉁불퉁한 타원 (각도에 따라 반지름을 조금씩 흔듦)
function rockMask(x, y) {
  if (y > RGY) return false;
  const nx = (x - RCX) / RRX, ny = (y - RCY) / RRY;
  const th = Math.atan2(ny, nx);
  const r = 1 + 0.10 * Math.sin(3 * th + 1.3) + 0.06 * Math.sin(5 * th + 0.4) + 0.04 * Math.sin(9 * th + 2.1);
  return nx * nx + ny * ny <= r * r;
}
// x열에서 돌 윗면의 y (돌이 없으면 null)
function surfaceTop(x) { for (let y = 0; y <= RGY; y++) if (rockMask(x, y)) return y; return null; }

// 돌 몸통 칠하기: 왼쪽 위에서 빛이 오는 명암 + 얼룩 + 금 광맥
function drawRockBody(g) {
  for (let y = 0; y <= RGY; y++) for (let x = 0; x < RW; x++) {
    if (!rockMask(x, y)) continue;
    const nx = (x - RCX) / RRX, ny = (y - RCY) / RRY;
    // 왼쪽 위에서 오는 빛
    let l = 0.55 - 0.55 * (nx * 0.55 + ny * 0.85) + (hash(x >> 1, y >> 1, 7) - 0.5) * 0.35;
    if (!rockMask(x, y - 2)) l += 0.25; // 윗 가장자리는 밝게
    if (!rockMask(x + 2, y) || !rockMask(x, y + 2)) l -= 0.25; // 오른쪽·아래 가장자리는 어둡게
    const c = l > 0.95 ? C.rockH : l > 0.62 ? C.rockL : l > 0.3 ? C.rock : l > 0.08 ? C.rockD : C.rockDD;
    g.set(x, y, c);
  }
  // 금 광맥
  for (const [x, y] of [[27, 17], [28, 17], [29, 18], [14, 24], [15, 24], [31, 26], [24, 28], [25, 28]]) {
    g.set(x, y, C.ore);
  }
  g.set(28, 16, C.oreL); g.set(14, 23, C.oreL);
}

// 돌 단계별 프레임 4장: 멀쩡함, 금 1단계, 금 2단계, 잔해
function rockFrames(contact) {
  const [cx, cy] = contact;

  // 금은 타격점에서 시작해 돌 전체로 갈라지는 지그재그 경로
  // 경로는 한 번만 만들고, 단계마다 앞에서 몇 걸음까지 보여줄지만 정함
  // 그래서 2단계 금은 1단계 금이 더 자라난 모양이 됨. 경로는 돌 가장자리에서 멈춤
  let s = 97;
  const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  // 지그재그 경로 하나: 방향을 조금씩 틀며 1.3px씩 걸음
  const walk = (x, y, ang, steps) => {
    const pts = [[x, y]];
    for (let i = 0; i < steps; i++) {
      ang += (rnd() - 0.5) * 0.7;
      x += Math.cos(ang) * 1.3; y += Math.sin(ang) * 1.3;
      if (!rockMask(Math.round(x), Math.round(y))) break;
      pts.push([x, y]);
    }
    return pts;
  };
  const at = (pts, i) => pts[Math.min(i, pts.length - 1)];
  const main = walk(cx, cy, -0.28, 40); // 큰 금: 돌을 가로지르며 살짝 올라감
  const branches = [
    // [경로, 1단계에 보일 걸음 수, 2단계 걸음 수, 두께]
    [main, 17, 99, 2],
    [walk(...at(main, 4), -1.25, 14), 7, 99, 1], // 윗 가장자리 쪽으로
    [walk(...at(main, 7), 0.75, 12), 4, 99, 1], // 땅 쪽으로
    [walk(...at(main, 15), -1.45, 14), 3, 99, 1], // 꼭대기로 두 번째 갈라짐
    [walk(...at(main, 20), 1.1, 12), 0, 99, 1], // 먼 쪽 아래로
    [walk(...at(main, 26), -0.9, 10), 0, 99, 1], // 오른쪽 끝 근처 갈래
    [walk(cx + 1, cy + 1, 2.3, 7), 2, 99, 1], // 앞면 아래로 짧은 갈라짐
    [walk(RCX + 6, RCY - 9, 2.2, 10), 0, 99, 1], // 꼭대기의 실금 (부서지기 직전에만)
  ];

  // 단계에 맞는 길이까지 금 그리기
  const drawCracks = (g, stage) => {
    const pix = [];
    for (const [pts, n1, n2, w] of branches) {
      const n = stage === 1 ? n1 : n2;
      for (let i = 1; i < Math.min(n + 1, pts.length); i++) {
        const [x0, y0] = pts[i - 1], [x1, y1] = pts[i];
        const m = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
        for (let k = 0; k <= m; k++) {
          const x = Math.round(x0 + ((x1 - x0) * k) / m), y = Math.round(y0 + ((y1 - y0) * k) / m);
          pix.push([x, y]);
          // 큰 금은 타격점 근처가 가장 깊어서 2px로 두껍게
          if (w > 1 && stage === 2 && i < pts.length * 0.6) pix.push([x, y + 1]);
        }
      }
    }
    // 먼저 금 가장자리를 밝게 (빛이 왼쪽 위에서 오니 아래·오른쪽 가장자리가 빛을 받음), 그다음 어두운 금
    for (const [x, y] of pix) for (const [dx, dy] of [[0, 1], [1, 0]]) {
      if (rockMask(x + dx, y + dy) && g.get(x + dx, y + dy)[3]) g.set(x + dx, y + dy, C.rockL);
    }
    for (const [x, y] of pix) if (rockMask(x, y)) g.set(x, y, C.crack);
  };
  const chip = (g, r) => { // 타격점 주변 픽셀을 깎아냄
    for (let y = cy - r; y <= cy + r; y++) for (let x = cx - r; x <= cx + r; x++)
      if ((x - cx) ** 2 + (y - cy) ** 2 <= r * r) g.set(x, y, [0, 0, 0, 0]);
  };

  // 단계별 그림: 몸통 → 금 → 깎인 자국 → 외곽선
  const intact = new Img(RW, RH); drawRockBody(intact); intact.outline(C.outline);
  const c1 = new Img(RW, RH); drawRockBody(c1); drawCracks(c1, 1); chip(c1, 1); c1.outline(C.outline);
  const c2 = new Img(RW, RH); drawRockBody(c2); drawCracks(c2, 2); chip(c2, 2); c2.outline(C.outline);

  // 잔해: 낮게 쌓인 돌 조각들
  const rub = new Img(RW, RH);
  const chunks = [[8, 30, 4, 3], [13, 29, 6, 4], [20, 28, 7, 5], [28, 29, 5, 4], [34, 30, 4, 3], [17, 27, 4, 2], [25, 27, 3, 2]];
  for (const [x, y, w, h] of chunks) {
    rub.rect(x, y, w, h, C.rock); rub.rect(x, y, w, 1, C.rockL); rub.rect(x + w - 1, y + 1, 1, h - 1, C.rockD);
  }
  rub.set(22, 30, C.ore); rub.set(23, 30, C.oreL); rub.set(30, 31, C.ore);
  rub.outline(C.outline);
  return [intact, c1, c2, rub];
}

// 프레임을 한 가지 색으로 채운 실루엣 (맞았을 때 하얗게 번쩍이는 효과용)
function silhouette(src, c) {
  const g = new Img(src.w, src.h);
  for (let y = 0; y < src.h; y++) for (let x = 0; x < src.w; x++) if (src.alpha(x, y)) g.set(x, y, c);
  return g;
}

// =====================================================================
// 효과 — 파편, 불꽃, 먼지, 큰 조각, 금덩이, 충격 고리, 떠다니는 먼지, 천장 돌가루
// =====================================================================
function fxFrames() {
  // mk: 8x8 빈 그림을 만들어 fn으로 그린 뒤 돌려줌
  const mk = (fn) => { const g = new Img(8, 8); fn(g); return g; };
  // 돌 파편 3종 (하나는 금빛)
  const chips = [
    mk((g) => { g.rect(3, 3, 3, 2, C.rock); g.set(3, 3, C.rockL); g.outline(C.outline); }),
    mk((g) => { g.rect(3, 3, 2, 2, C.rockL); g.set(4, 4, C.rockD); g.outline(C.outline); }),
    mk((g) => { g.rect(3, 3, 2, 2, C.ore); g.set(3, 3, C.oreL); g.outline(C.outline); }),
  ];
  // 불꽃 2종
  const sparks = [
    mk((g) => { g.set(4, 2, C.spark); g.set(4, 6, C.spark); g.set(2, 4, C.spark); g.set(6, 4, C.spark); g.rect(3, 3, 3, 3, C.spark); g.set(4, 4, C.sparkL); }),
    mk((g) => { g.set(4, 4, C.sparkL); g.set(3, 4, C.spark); g.set(5, 4, C.spark); g.set(4, 3, C.spark); g.set(4, 5, C.spark); }),
  ];
  // 먼지 퍼프 4프레임: 점점 커지면서 성기게
  const dust = [1.2, 2.2, 3.1, 3.6].map((r, i) => mk((g) => {
    for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) {
      const d = Math.hypot(x - 3.5, y - 3.5);
      if (d <= r && (i < 2 || hash(x, y, i) > 0.25 * i)) g.set(x, y, C.dust);
    }
  }));
  // 부서질 때 튀는 큰 조각 (불규칙 다각형, 왼쪽 위에서 빛)
  const shard = (pts, seed) => {
    const g = new Img(12, 12);
    const inside = (x, y) => { // 점이 다각형 안인지
      let c = false;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const [xi, yi] = pts[i], [xj, yj] = pts[j];
        if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) c = !c;
      }
      return c;
    };
    for (let y = 0; y < 12; y++) for (let x = 0; x < 12; x++) if (inside(x + 0.5, y + 0.5)) {
      const l = 0.9 - (x + y) / 14 + (hash(x, y, seed) - 0.5) * 0.3;
      g.set(x, y, l > 0.55 ? C.rockL : l > 0.2 ? C.rock : C.rockD);
    }
    if (seed % 2) g.set(5, 5, C.ore);
    g.outline(C.outline);
    return g;
  };
  const shards = [
    shard([[2, 4], [7, 2], [9, 6], [6, 9], [3, 8]], 1),
    shard([[3, 3], [9, 3], [8, 8], [4, 9]], 2),
    shard([[2, 6], [5, 2], [9, 4], [8, 7], [4, 9]], 3),
    shard([[3, 2], [8, 4], [6, 9], [2, 7]], 4),
  ];
  // 부서질 때 튀어나오는 금덩이 (두 번째 프레임 = 반짝임)
  const nugget = [0, 1].map((glint) => {
    const g = new Img(10, 10);
    g.rect(3, 4, 4, 3, C.ore); g.rect(4, 3, 2, 1, C.ore); g.rect(4, 4, 2, 1, C.oreL); g.set(6, 6, hex('#b08a2a'));
    g.outline(C.outline);
    if (glint) { g.set(5, 0, C.sparkL); g.set(5, 1, C.sparkL); g.set(8, 3, C.sparkL); g.set(9, 3, C.sparkL); g.set(5, 2, C.spark); }
    return g;
  });
  // 충격 고리: 3프레임 동안 커지는 빈 원
  const ring = [2.5, 4.5, 6].map((r, i) => {
    const g = new Img(14, 14);
    for (let y = 0; y < 14; y++) for (let x = 0; x < 14; x++) {
      const d = Math.hypot(x - 6.5, y - 6.5);
      if (Math.abs(d - r) < 0.6 && (i < 2 || hash(x, y, 31) > 0.35)) g.set(x, y, i ? C.spark : C.sparkL);
    }
    return g;
  });
  // 램프 빛 속에 떠다니는 먼지 한 점
  const mote = [(() => { const g = new Img(3, 3); g.set(1, 1, hex('#fff2d0')); return g; })()];
  // 천장에서 떨어지는 돌가루: 1px 알갱이와 2px 조각, 외곽선 없음
  const grit = [
    [[1, 1, C.dust]], [[1, 1, C.rockH]], [[1, 1, C.rockL]],
    [[1, 1, C.rockL], [2, 1, C.rock]], [[1, 1, C.dust], [1, 2, C.rockL]],
  ].map((px) => { const g = new Img(4, 4); for (const [x, y, c] of px) g.set(x, y, c); return g; });
  return { chips, sparks, dust, shards, nugget, ring, mote, grit };
}

// =====================================================================
// 배경 — 320x180 동굴 한 장면, 땅 줄 y=150
// =====================================================================
const BG = { w: 320, h: 180, groundY: 150 }; // 배경 크기와 땅 높이
const BEAM = { y: 20, h: 8 };       // 가로 들보 (아랫면에서 천장 돌가루가 떨어지기 시작)
const LANTERN = { x: 248, y: 44 };  // 랜턴 유리 중심 (화면에서 랜턴 빛을 여기에 그림)
// 배경 그리기: 돌벽 → 천장 → 벽의 광석 → 바닥 → 나무 지지대 → 레일 → 광차 → 랜턴 → 가장자리 어둡게
function drawBackground() {
  const g = new Img(BG.w, BG.h);
  const W = BG.w, H = BG.h, GYb = BG.groundY;
  const wallTones = [hex('#2a2330'), hex('#332a35'), hex('#3c313a'), hex('#463a40')];
  // 동굴 벽: 흔들린 격자점 중 가장 가까운 점끼리 묶어 돌 블록 모양을 만듦 (경계는 어둡게)
  const cell = 14;
  const seeds = [];
  for (let gy = -1; gy <= Math.ceil(H / cell) + 1; gy++) for (let gx = -1; gx <= Math.ceil(W / cell) + 1; gx++)
    seeds.push([gx * cell + hash(gx, gy, 1) * cell, gy * cell + hash(gx, gy, 2) * cell * 0.8, hash(gx, gy, 3)]);
  for (let y = 0; y < GYb; y++) for (let x = 0; x < W; x++) {
    let b1 = 1e9, b2 = 1e9, s1 = null;
    for (const s of seeds) {
      if (Math.abs(s[0] - x) > cell * 2 || Math.abs(s[1] - y) > cell * 2) continue;
      const d = (s[0] - x) ** 2 + ((s[1] - y) * 1.3) ** 2;
      if (d < b1) { b2 = b1; b1 = d; s1 = s; } else if (d < b2) b2 = d;
    }
    const edge = Math.sqrt(b2) - Math.sqrt(b1) < 1.4;
    // 천장 쪽은 어둡게, 바닥 근처는 조금 밝게
    const v = y / GYb;
    let t = 1 + Math.floor(s1[2] * 2) + (hash(x, y, 9) > 0.93 ? 1 : 0) - (v < 0.25 ? 1 : 0);
    if (edge) t = 0;
    g.set(x, y, wallTones[Math.max(0, Math.min(3, t))]);
  }
  // 천장 종유석 실루엣
  const ceil = hex('#17121b');
  for (let x = 0; x < W; x++) {
    const h = 10 + 6 * Math.sin(x * 0.07) + 4 * Math.sin(x * 0.19 + 1) + (hash(x >> 2, 0, 4) * 6);
    for (let y = 0; y < h; y++) g.set(x, y, ceil);
  }
  // 벽에 박힌 광석 반짝임
  for (let i = 0; i < 26; i++) {
    const x = Math.floor(hash(i, 1, 11) * W), y = 18 + Math.floor(hash(i, 2, 11) * (GYb - 30));
    g.set(x, y, C.ore); if (hash(i, 3, 11) > 0.5) g.set(x + 1, y, hex('#a88430'));
  }
  // 바닥 (얼룩 + 작은 돌)
  const floorA = hex('#3a2f2c'), floorB = hex('#2e2524'), floorL = hex('#4d3f38');
  for (let y = GYb; y < H; y++) for (let x = 0; x < W; x++)
    g.set(x, y, y === GYb ? floorL : hash(x >> 1, y >> 1, 5) > 0.7 ? floorB : floorA);
  for (let i = 0; i < 40; i++) {
    const x = Math.floor(hash(i, 5, 12) * W), y = GYb + 3 + Math.floor(hash(i, 6, 12) * (H - GYb - 5));
    g.rect(x, y, 2, 1, hex('#5a4b42')); g.set(x, y + 1, floorB);
  }
  // 나무 지지대 (기둥 2개 + 가로 들보)
  const wood = hex('#6b4a2c'), woodD = hex('#4a321e'), woodL = hex('#8a6440');
  const pt = BEAM.y + BEAM.h - 2; // 기둥 윗부분은 들보의 어두운 아래 테두리 밑으로 숨김
  const post = (x) => { g.rect(x, pt, 8, GYb - pt, wood); g.rect(x, pt, 2, GYb - pt, woodL); g.rect(x + 6, pt, 2, GYb - pt, woodD);
    for (let y = pt + 8; y < GYb; y += 11) g.rect(x + 3, y, 2, 1, woodD); };
  post(18); post(292);
  g.rect(10, BEAM.y, 300, BEAM.h, wood); g.rect(10, BEAM.y, 300, 2, woodL); g.rect(10, BEAM.y + BEAM.h - 2, 300, 2, woodD);
  for (let x = 16; x < 306; x += 23) g.rect(x, BEAM.y + 3, 1, 2, woodD);
  // 바닥 뒤쪽 레일과 침목
  const rail = hex('#7d8692'), tie = hex('#4a321e');
  for (let x = 0; x < W; x += 9) g.rect(x, GYb + 2, 5, 3, tie);
  g.rect(0, GYb + 2, W, 1, rail);
  // 왼쪽 광차
  const cart = hex('#5a5f68'), cartD = hex('#3c4048'), cartL = hex('#8a919c');
  g.rect(36, 124, 46, 20, cart); g.rect(36, 124, 46, 2, cartL); g.rect(36, 140, 46, 4, cartD);
  g.rect(40, 128, 2, 10, cartD); g.rect(76, 128, 2, 10, cartD);
  for (let i = 0; i < 16; i++) { // 광석 더미
    const x = 40 + Math.floor(hash(i, 1, 21) * 38), y = 118 + Math.floor(hash(i, 2, 21) * 6);
    g.rect(x, y, 4, 4, hash(i, 3, 21) > 0.7 ? C.ore : C.rock); g.set(x, y, C.rockL);
  }
  // 바퀴
  g.disc(46, 146, 4, hex('#2b2129')); g.disc(72, 146, 4, hex('#2b2129'));
  g.disc(46, 146, 1.5, cartL); g.disc(72, 146, 1.5, cartL);
  // 들보에 매달린 랜턴 (빛은 화면에서 따로 그림)
  const L = LANTERN, beamBottom = BEAM.y + BEAM.h;
  g.rect(L.x, beamBottom, 1, L.y - 6 - beamBottom, hex('#2b2129')); // 사슬
  g.rect(L.x - 4, L.y - 6, 9, 11, hex('#2b2129')); g.rect(L.x - 3, L.y - 4, 7, 7, hex('#ffcf6a')); g.rect(L.x - 1, L.y - 3, 3, 4, hex('#fff2c0'));
  // 랜턴 뚜껑
  g.rect(L.x - 5, L.y - 7, 11, 2, hex('#4a3a2a'));
  // 가장자리를 어둡게 (비네트)
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const d = Math.hypot((x - W * 0.48) / (W * 0.62), (y - H * 0.6) / (H * 0.75));
    const k = Math.max(0, Math.min(0.65, (d - 0.55) * 1.3));
    if (k > 0 && (k > 0.4 || hash(x, y, 99) < k * 2.2)) {
      const c = g.get(x, y); g.set(x, y, [c[0] * (1 - k), c[1] * (1 - k), c[2] * (1 - k), 255].map(Math.round));
    }
  }
  return g;
}

// =====================================================================
// 실행 부분: 프레임을 그려서 시트 4개(miner, rock, fx, bg)로 저장
// =====================================================================
mkdirSync(OUT, { recursive: true });

// 광부 프레임 10장 + 타격 순간 곡괭이 끝 위치
// frames[*].lamp / .look 은 화면의 헬멧 램프 빛에 쓰임
const minerCells = SWING.map((p) => {
  const { img, lamp, look } = drawMiner(p);
  return { img, duration: p.ms, extra: { lamp, look } };
});
const tip = skeleton(SWING[IMPACT_FRAME]).tip.map(Math.round);

// 타격 순간 곡괭이 끝 바로 아래에 돌 윗면이 오도록 돌 위치를 정함:
// 돌의 각 열에서 윗면 높이(광부 좌표)가 곡괭이 끝 y와 가장 가까운 열을 찾음
const groundShift = GY - RGY; // 돌 칸의 줄 -> 광부 칸의 줄로 바꾸는 차이
let best = null;
for (let x = 4; x < RCX; x++) {
  const top = surfaceTop(x); if (top == null) continue;
  const err = Math.abs(top + groundShift - tip[1]);
  if (!best || err < best.err) best = { x, top, err };
}
const rockOffsetX = tip[0] - best.x; // 돌 칸 왼쪽 끝 위치 (광부 칸 px)
const contact = [best.x + 1, best.top + 1]; // 곡괭이가 닿는 점 (돌 칸 px)

// 점검: 타격 프레임이 아닌데 곡괭이 끝이 돌 속에 들어가면 경고
SWING.forEach((p, i) => {
  if (i === IMPACT_FRAME) return;
  const [x, y] = skeleton(p).tip.map(Math.round);
  if (rockMask(x - rockOffsetX, y - groundShift)) console.warn(`! frame ${i}: pick tip (${x},${y}) is inside the rock`);
});

// 광부 시트 저장 (기준점 = 발, 타격 프레임 번호, 타격 순간 곡괭이 끝)
pack('miner', [{ anim: 'swing', prefix: 'miner_swing', cells: minerCells }], {
  pivot: { x: AX, y: GY },
  events: { impact: IMPACT_FRAME },
  impactTip: { x: tip[0], y: tip[1] },
});

// 돌 시트 저장: 단계 그림 4장 + 맞았을 때 번쩍이는 흰 실루엣 4장
const rockImgs = rockFrames(contact);
pack('rock', [
  { anim: 'stages', prefix: 'rock_stage', cells: rockImgs.map((img) => ({ img })) },
  { anim: 'flash', prefix: 'rock_flash', cells: rockImgs.map((img) => ({ img: silhouette(img, hex('#fff6e0')) })) },
], {
  pivot: { x: 0, y: RGY },
  contact: { x: contact[0], y: contact[1] },
  // 광부 기준점에서 돌 칸 왼쪽 끝까지 거리 (곡괭이 끝이 타격점에 맞도록)
  offsetFromMinerPivot: { x: rockOffsetX - AX, y: 0 },
  stages: ['intact', 'crack1', 'crack2', 'rubble'], // 순서 = 맞은 횟수. 화면 코드는 'rubble'을 이름으로 찾음
  center: { x: RCX, y: RCY },                         // 돌 몸통 가운데 (칸 px)
});

// 효과 시트 저장 (효과 종류마다 한 줄)
const fx = fxFrames();
pack('fx', [
  { anim: 'chips', prefix: 'fx_chip', cells: fx.chips.map((img) => ({ img })) },
  { anim: 'sparks', prefix: 'fx_spark', cells: fx.sparks.map((img) => ({ img })) },
  { anim: 'dust', prefix: 'fx_dust', cells: fx.dust.map((img) => ({ img, duration: 90 })) },
  { anim: 'shards', prefix: 'fx_shard', cells: fx.shards.map((img) => ({ img })) },
  { anim: 'nugget', prefix: 'fx_nugget', cells: fx.nugget.map((img) => ({ img })) },
  { anim: 'ring', prefix: 'fx_ring', cells: fx.ring.map((img) => ({ img, duration: 60 })) },
  { anim: 'mote', prefix: 'fx_mote', cells: fx.mote.map((img) => ({ img })) },
  { anim: 'grit', prefix: 'fx_grit', cells: fx.grit.map((img) => ({ img })) },
], { anchor: { x: 0.5, y: 0.5 } }); // 프레임 크기가 제각각이라 픽셀 기준점 대신 0~1 비율 기준점(가운데)

// 배경 시트 저장 (땅 높이, 랜턴 위치, 천장 = 들보 아랫면 높이를 meta에 기록)
const bg = drawBackground();
pack('bg', [{ anim: 'cave', prefix: 'bg_cave', cells: [{ img: bg }] }], {
  groundY: BG.groundY, lantern: LANTERN, ceilingY: BEAM.y + BEAM.h,
});

// 확인용 출력
console.log(`impact tip (miner cell) = ${tip}, rock contact = ${contact}, rock offset from pivot = ${rockOffsetX - AX}`);
