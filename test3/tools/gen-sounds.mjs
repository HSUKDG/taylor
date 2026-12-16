// [도구] 데모의 효과음을 전부 코드로 합성해서 WAV 파일로 저장
// 출력: public123/assets/sfx/*.wav (16비트, 모노, 44.1kHz). 외부 라이브러리 없음
// 동굴 울림(리버브)은 브라우저에서 재생할 때 입힘(js/audio.js), 그래서 여기 소리는 울림 없이 건조함
// 실행: npm run sounds
import { mkdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

// 출력 폴더, 샘플레이트(1초당 샘플 수), 2π
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUT = path.join(ROOT, 'public123', 'assets', 'sfx');
const SR = 44100;
const TAU = Math.PI * 2;

// ---------- 결정적 노이즈: 시드가 같아서 실행할 때마다 똑같은 소리가 나옴 ----------
let seed = 1234567;
const rand = () => ((seed = (Math.imul(seed, 1103515245) + 12345) >>> 0) / 4294967296);
const noise = () => rand() * 2 - 1;

// ---------- 소리 재료 (모두 Float32Array 버퍼에 더해 넣음) ----------
// buf: sec초 길이의 빈 버퍼 / env: attack초 동안 커졌다가 tau 속도로 작아지는 볼륨 곡선
const buf = (sec) => new Float32Array(Math.ceil(sec * SR));
const env = (t, attack, tau) => (t < attack ? t / attack : Math.exp(-(t - attack) / tau));

// 상태 변수 필터: 낮은음(lp) / 가운데(bp) / 높은음(hp)만 남김. 호출할 때마다 상태가 이어지는 함수를 돌려줌
function svf(mode) {
  let lp = 0, bp = 0;
  return (x, fc, q = 0.7) => {
    const f = 2 * Math.sin(Math.PI * Math.min(fc, SR / 6) / SR);
    const hp = x - lp - bp / q;
    bp += f * hp; lp += f * bp;
    return mode === 'lp' ? lp : mode === 'bp' ? bp : hp;
  };
}

// 금속 '팅' 소리: 점점 작아지는 사인파 여러 개(배음)를 더함
function ping(out, at, partials, gain = 1, detune = 1) {
  const s0 = Math.floor(at * SR);
  for (const [f, a, tau] of partials) {
    let ph = rand() * TAU;
    for (let i = 0; s0 + i < out.length; i++) {
      const t = i / SR, e = a * env(t, 0.0008, tau);
      if (e < 1e-4 && t > 0.01) break;
      ph += (TAU * f * detune) / SR;
      out[s0 + i] += Math.sin(ph) * e * gain;
    }
  }
}

// '쿵' 소리: 음높이가 빠르게 내려가는 사인파
function thud(out, at, f0, f1, tau, gain) {
  const s0 = Math.floor(at * SR);
  let ph = 0;
  for (let i = 0; s0 + i < out.length; i++) {
    const t = i / SR, e = env(t, 0.002, tau);
    if (e < 1e-4 && t > 0.01) break;
    const f = f1 + (f0 - f1) * Math.exp(-t / 0.04);
    ph += (TAU * f) / SR;
    out[s0 + i] += Math.sin(ph) * e * gain;
  }
}

// 필터를 거친 짧은 노이즈 덩어리 ('칙', '샥' 같은 소리)
function burst(out, at, dur, fc, mode, tau, gain, q = 0.8) {
  const s0 = Math.floor(at * SR), n = Math.floor(dur * SR), flt = svf(mode);
  for (let i = 0; i < n && s0 + i < out.length; i++) {
    const t = i / SR;
    out[s0 + i] += flt(noise(), typeof fc === 'function' ? fc(t / dur) : fc, q) * env(t, 0.001, tau) * gain;
  }
}

// ---------- 실제 효과음들 ----------
// 곡괭이 휘두르는 바람 소리: 점점 높아지고 커지는 노이즈
function whoosh() {
  const o = buf(0.26), flt = svf('bp');
  for (let i = 0; i < o.length; i++) {
    const k = i / o.length;
    const e = k < 0.6 ? (k / 0.6) ** 2 : Math.exp(-(k - 0.6) * 14);
    o[i] = flt(noise(), 500 + 2200 * k, 1.4) * e * 0.9;
  }
  return o;
}

// 돌을 때리는 소리: 금속 울림 + 쿵 + 짧게 튀는 파편 소리
function clink() {
  const o = buf(0.5);
  ping(o, 0, [[2150, 0.5, 0.12], [3320, 0.32, 0.08], [4710, 0.2, 0.05], [6150, 0.1, 0.03]], 0.55);
  thud(o, 0, 150, 70, 0.07, 0.55);
  burst(o, 0, 0.08, 1800, 'lp', 0.018, 0.9);
  for (let i = 0; i < 4; i++) burst(o, 0.01 + rand() * 0.05, 0.012, 3000 + rand() * 2000, 'bp', 0.004, 0.6, 2);
  return o;
}

// 돌이 부서지는 소리: 큰 쿵 + 울림 + 부서지는 알갱이 + 낮은 우르릉
function breakSfx() {
  const o = buf(1.1);
  thud(o, 0, 120, 45, 0.22, 0.95);
  ping(o, 0, [[1980, 0.4, 0.1], [3050, 0.25, 0.07], [4400, 0.15, 0.04]], 0.45);
  burst(o, 0, 0.12, 1400, 'lp', 0.03, 1.0);
  // 부서지는 알갱이: 0.45초 동안 점점 드물어지는 짧은 소리 34개
  for (let i = 0; i < 34; i++) {
    const at = 0.005 + (rand() ** 1.8) * 0.45;
    burst(o, at, 0.03, 900 + rand() * 3500, 'bp', 0.006 + rand() * 0.01, 0.5 + rand() * 0.6, 1.5);
  }
  // 끝에 남는 낮은 우르릉
  burst(o, 0.02, 1.0, (k) => 380 - 250 * k, 'lp', 0.28, 0.55);
  return o;
}

// 자갈 굴러떨어지는 소리: 짧은 딸깍 16개를 흩어 놓음
function pebbles() {
  const o = buf(1.0);
  for (let i = 0; i < 16; i++) {
    const at = rand() * 0.8, g = 0.2 + rand() * 0.35;
    burst(o, at, 0.006, 4500, 'hp', 0.0015, g * 1.4);
    ping(o, at, [[2400 + rand() * 2600, 1, 0.012 + rand() * 0.02]], g * 0.35);
  }
  return o;
}

// 금덩이가 바닥에 튕길 때 '팅'
function ting() {
  const o = buf(0.45);
  ping(o, 0, [[3520, 0.5, 0.11], [5330, 0.28, 0.07], [7110, 0.14, 0.045], [8800, 0.06, 0.02]], 0.6);
  return o;
}

// 새 돌이 솟아오르는 소리: 낮은 웅웅거림 + 커졌다 작아지는 노이즈, 끝에 작은 딸깍
function regrow() {
  const o = buf(0.85), flt = svf('lp');
  let ph = 0;
  for (let i = 0; i < o.length; i++) {
    const k = i / o.length, t = i / SR;
    const e = Math.sin(Math.PI * Math.min(1, k * 1.15)) ** 2;
    ph += (TAU * (52 + 20 * k)) / SR;
    o[i] = (flt(noise(), 200 + 900 * k, 0.9) * 0.9 + Math.sin(ph) * 0.4) * e * 0.6;
    if (t > 0.6) o[i] *= Math.max(0, 1 - (t - 0.6) / 0.25);
  }
  burst(o, 0.62, 0.05, 2600, 'bp', 0.012, 0.35, 2);
  return o;
}

// 동굴 배경음(6초): 낮은 웅웅거림 + 물방울 몇 번. 끝부분을 앞에 겹쳐서(크로스페이드) 끊김 없이 반복됨
function ambient() {
  const LEN = 6, XF = 0.5;
  const o = buf(LEN + XF), flt = svf('lp'), flt2 = svf('lp');
  for (let i = 0; i < o.length; i++) {
    const t = i / SR;
    const swell = 0.75 + 0.25 * Math.sin((TAU * t) / LEN * 2);
    o[i] = (flt(noise(), 260, 0.6) * 0.55 + flt2(noise(), 900, 0.6) * 0.06) * swell;
  }
  // 물방울 '똑': 음이 살짝 올라가는 짧은 사인파
  const drip = (at, f) => {
    const s0 = Math.floor(at * SR);
    let ph = 0;
    for (let i = 0; i < 0.25 * SR && s0 + i < o.length; i++) {
      const t = i / SR, fr = f * (1 + 0.6 * Math.min(1, t / 0.03));
      ph += (TAU * fr) / SR;
      o[s0 + i] += Math.sin(ph) * env(t, 0.001, 0.05) * 0.22;
    }
  };
  drip(1.3, 1300); drip(1.47, 1700); drip(4.1, 1500);
  const out = new Float32Array(LEN * SR), xf = XF * SR;
  for (let i = 0; i < out.length; i++) out[i] = o[i];
  for (let i = 0; i < xf; i++) { // 끝 0.5초를 앞 0.5초에 겹침
    const k = i / xf;
    out[i] = o[i] * Math.sqrt(k) + o[LEN * SR + i] * Math.sqrt(1 - k);
  }
  return out;
}

// ---------- WAV 파일 만들기 ----------
// 샘플 -> WAV 바이트: 가장 큰 소리가 peak가 되게 맞춘 뒤 16비트 정수로 바꾸고 44바이트 헤더를 붙임
function wav(samples, peak = 0.89) {
  let max = 1e-9;
  for (const s of samples) max = Math.max(max, Math.abs(s));
  const k = peak / max;
  const data = Buffer.alloc(samples.length * 2);
  samples.forEach((s, i) => data.writeInt16LE(Math.round(Math.max(-1, Math.min(1, s * k)) * 32767), i * 2));
  const h = Buffer.alloc(44);
  h.write('RIFF', 0); h.writeUInt32LE(36 + data.length, 4); h.write('WAVE', 8);
  h.write('fmt ', 12); h.writeUInt32LE(16, 16); h.writeUInt16LE(1, 20); h.writeUInt16LE(1, 22);
  h.writeUInt32LE(SR, 24); h.writeUInt32LE(SR * 2, 28); h.writeUInt16LE(2, 32); h.writeUInt16LE(16, 34);
  h.write('data', 36); h.writeUInt32LE(data.length, 40);
  return Buffer.concat([h, data]);
}

mkdirSync(OUT, { recursive: true });
// 소리마다 WAV로 저장
// 파일마다 최대 음량을 맞춰 두고, 소리끼리의 크기 차이는 재생할 때(js/audio.js의 VOLUME) 정함
const sounds = { whoosh, clink, break: breakSfx, pebbles, ting, regrow, ambient };
for (const [name, fn] of Object.entries(sounds)) {
  const s = fn();
  writeFileSync(path.join(OUT, `${name}.wav`), wav(s));
  console.log(`${name}.wav  ${(s.length / SR).toFixed(2)}s`);
}
