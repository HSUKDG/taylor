// [공용] 파티클 엔진: 스프라이트 재사용 풀 + 중력·이동·바닥 튕김·회전·프레임·투명도
// 무엇을 몇 개, 어느 방향으로 뿌릴지는 effects/ 안의 파티클 효과 파일이 정함 (emitSparks 등)
// 좌표는 아트 픽셀 (부모 컨테이너가 화면 배율만큼 키움)
import { Sprite } from '../../vendor/pixi.min.mjs';

export const GRAVITY = 0.0009;   // 중력 (px / ms^2)
const QUARTER = Math.PI / 2;     // 90도 (회전을 90도 단위로 맞출 때)
export const rnd = (a, b) => a + Math.random() * (b - a); // a~b 사이 무작위 값

export class ParticlePool {
  // parent: 파티클을 올릴 컨테이너
  // fxSheet: fx 시트. spawn의 kind는 이 시트의 애니메이션 이름 (sparks, chips, dust ...)
  // groundY: 바닥 높이. 중력 받는 파티클이 여기서 튕김 (없으면 바닥 없음)
  constructor(parent, fxSheet, { groundY = Infinity } = {}) {
    this.parent = parent;
    this.groundY = groundY;
    this.tex = fxSheet.animations;
    this.anchor = fxSheet.data.meta.anchor; // 효과 그림은 위치의 가운데에 그려짐
    this.pool = []; // 다 쓴 스프라이트 보관함
    this.live = []; // 지금 살아 있는 파티클
    this.onBounce = null; // 바닥에 튕길 때 부를 함수 (kind, x, vy). 소리 연결용
  }

  // 보관함에서 스프라이트를 꺼내거나 새로 만들어 초기 상태로 맞춤
  _get(texture) {
    const s = this.pool.pop() ?? new Sprite();
    s.texture = texture;
    s.anchor.set(this.anchor.x, this.anchor.y);
    s.alpha = 1;
    s.rotation = 0;
    s.visible = false; // 지연 시간이 지나야 보임
    s.blendMode = 'normal';
    this.parent.addChild(s);
    return s;
  }

  // 파티클 하나 만들기. o:
  //   kind 시트 애니메이션 이름, x, y 위치, vx, vy 속도(px/ms), life 수명(ms)
  //   gravity 중력 받음(기본 true), gScale 중력 배수, bounces 튕기는 횟수(기본 1), delay 나오기 전 지연(ms), spin 회전 속도
  //   anim 수명 동안 프레임 진행, glint 바닥에 멈추면 반짝임, add 더하기 합성(빛나게), alpha 투명도
  //   fade 'tail' 끝 25%에서 사라짐(기본) | 'linear' 처음부터 서서히 사라짐
  spawn(o) {
    const frames = this.tex[o.kind];
    const s = this._get(o.anim || o.glint ? frames[0] : frames[Math.floor(Math.random() * frames.length)]);
    if (o.add) s.blendMode = 'add';
    this.live.push({ gravity: true, bounces: 1, delay: 0, spin: 0, alpha: 1, fade: 'tail', ...o, s, frames, age: 0, rot: 0 });
  }

  // 살아 있는 파티클 하나를 보관함으로
  _free(i) {
    const p = this.live[i];
    p.s.visible = false;
    this.parent.removeChild(p.s);
    this.pool.push(p.s);
    this.live.splice(i, 1);
  }

  // 매 프레임: 지연 처리, 수명이 끝나면 보관함으로, 중력·이동·튕김·회전·프레임·투명도 갱신
  update(dt) {
    for (let i = this.live.length - 1; i >= 0; i--) {
      const p = this.live[i];
      if (p.delay > 0) { p.delay -= dt; if (p.delay > 0) continue; }
      p.age += dt;
      if (p.age >= p.life) { this._free(i); continue; }
      p.s.visible = true;
      if (p.gravity) p.vy += GRAVITY * (p.gScale ?? 1) * dt;
      p.x += p.vx * dt; p.y += p.vy * dt;
      if (p.gravity && p.y > this.groundY - 1) { // 바닥에 닿으면 튕기고, 다 튕기면 미끄러지다 멈춤
        p.y = this.groundY - 1;
        if (this.onBounce && p.vy > 0.03) this.onBounce(p.kind, p.x, p.vy);
        p.vy = p.bounces > 0 ? -p.vy * 0.4 : 0;
        p.vx *= 0.55;
        if (p.bounces > 0) p.bounces--; else p.spin = 0;
      }
      p.rot += p.spin * dt;
      p.s.rotation = Math.round(p.rot / QUARTER) * QUARTER; // 90도 단위로만 돌려서 픽셀이 뭉개지지 않게

      // 수명 진행률 k로 애니메이션 프레임, 반짝임, 서서히 사라짐 처리
      const k = p.age / p.life;
      if (p.anim) p.s.texture = p.frames[Math.min(p.frames.length - 1, Math.floor(k * p.frames.length))];
      if (p.glint) p.s.texture = p.frames[Math.floor(p.age / 220) % 2 && p.vy === 0 ? 1 : 0];
      p.s.alpha = p.fade === 'linear' ? p.alpha * (1 - k) : (k > 0.75 ? (1 - k) / 0.25 : 1) * p.alpha;
      p.s.position.set(Math.round(p.x), Math.round(p.y));
    }
  }

  // 모두 치움
  clear() { for (let i = this.live.length - 1; i >= 0; i--) this._free(i); }

  // 살아 있는 파티클 수
  get count() { return this.live.length; }
}
