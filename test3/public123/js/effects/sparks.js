// [효과·파티클] 불꽃 (sparks)
// 타격점에서 위쪽으로 튀는 밝은 불꽃. 중력 없이 직선으로 날아가고 0.1~0.2초 만에 사라짐
// 에셋: fx 시트 'sparks' 2프레임 중 무작위. 더하기 합성(add)으로 겹치면 더 밝게 보임
// 사용: emitSparks(pool, x, y)   // pool: core/particle-pool.js의 ParticlePool, 매 프레임 pool.update(dt)
import { rnd } from '../core/particle-pool.js';

export function emitSparks(pool, x, y, { count = 4 } = {}) {
  for (let i = 0; i < count; i++) {
    const ang = -Math.PI * rnd(0.1, 0.9); // 위쪽 반원 안에서 무작위 방향
    const sp = rnd(0.13, 0.22);           // 속도 (px/ms)
    pool.spawn({ kind: 'sparks', x, y, vx: Math.cos(ang) * sp, vy: Math.sin(ang) * sp, life: rnd(120, 220), gravity: false, add: true });
  }
}
