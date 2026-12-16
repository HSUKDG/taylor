// [효과·파티클] 타격 먼지 (dustPuff)
// 바닥에서 위로 천천히 피어오르며 퍼지고 서서히 사라지는 먼지. 중력 없음
// 에셋: fx 시트 'dust' 4프레임 (수명 동안 차례로: 작은 덩어리 → 퍼진 덩어리)
// 사용:
//   타격 때: emitDustPuff(pool, x, y + 2)                     // 2개
//   부서짐·새 돌 때: emitDustPuff(pool, cx, groundY - 3, { count: 8, spread: 16 })
import { rnd } from '../core/particle-pool.js';

// spread: 좌우로 흩어지는 폭 (px)
export function emitDustPuff(pool, x, y, { count = 2, spread = 4 } = {}) {
  for (let i = 0; i < count; i++) {
    pool.spawn({ kind: 'dust', x: x + rnd(-spread, spread), y, vx: rnd(-0.012, 0.012), vy: rnd(-0.018, -0.008),
      life: rnd(500, 850), gravity: false, anim: true, alpha: 0.55, fade: 'linear' });
  }
}
