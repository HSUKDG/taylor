// [효과·파티클] 파편 (rockChips)
// 작은 돌 조각이 위쪽으로 튀었다가 중력으로 떨어지고 바닥에서 한 번 튕김. 90도 단위로 돌아감
// 에셋: fx 시트 'chips' 3프레임 중 무작위
// 사용:
//   일반 타격: emitRockChips(pool, x, y)
//   부서질 때(많이, 넓게): emitRockChips(pool, cx, y, { count: 12, spreadX: 10, spreadY: 6, arc: [0, 1], speed: [0.05, 0.15], life: [800, 1300], spin: 0.03 })
import { rnd } from '../core/particle-pool.js';

// arc: 위쪽 반원 중 튀는 범위 (0 = 오른쪽, 1 = 왼쪽). 기본 [0.3, 1]은 광부 쪽(왼쪽 위)
export function emitRockChips(pool, x, y, {
  count = 6, spreadX = 0, spreadY = 0, arc = [0.3, 1], speed = [0.05, 0.12], life = [700, 1100], spin = 0.02,
} = {}) {
  for (let i = 0; i < count; i++) {
    const ang = -Math.PI * rnd(arc[0], arc[1]);
    const sp = rnd(speed[0], speed[1]);
    pool.spawn({ kind: 'chips', x: x + rnd(-spreadX, spreadX), y: y + rnd(0, spreadY),
      vx: Math.cos(ang) * sp, vy: Math.sin(ang) * sp, life: rnd(life[0], life[1]), spin: rnd(-spin, spin) });
  }
}
