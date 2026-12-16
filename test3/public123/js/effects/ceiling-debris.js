// [효과·파티클] 천장 돌가루 (ceilingDebris)
// 타격에 천장이 흔들려 가로 전체에서 돌가루가 흘러내림. 타격 지점 위쪽에 더 많이 떨어짐
// 시간차(delay)를 둬서 한꺼번에가 아니라 조금씩 흘러내리게 보임
// 에셋: fx 시트 'grit'(돌가루 5프레임), 'dust'(옅은 먼지 막), 'chips'(잔돌, gravel을 줄 때)
// 사용:
//   일반 타격: emitCeilingDebris(pool, { x0: 12, x1: 308, ceilingY, focusX: contact.x, amount: 0.85 })
//   부서질 때: emitCeilingDebris(pool, { x0: 12, x1: 308, ceilingY, focusX: center.x, amount: 1.8, gravel: 6 })
import { rnd } from '../core/particle-pool.js';

// x0~x1: 떨어지는 가로 범위, ceilingY: 천장 높이, focusX: 더 많이 떨어지는 곳, amount: 양 배수, gravel: 잔돌 개수
export function emitCeilingDebris(pool, { x0, x1, ceilingY, focusX, amount = 1, gravel = 0 }) {
  const grains = Math.round(26 * amount), puffs = Math.round(4 * amount);
  // 돌가루: 3분의 1쯤은 타격 지점 바로 위
  for (let i = 0; i < grains; i++) {
    const near = Math.random() < 0.35;
    const x = near ? focusX + rnd(-30, 30) : rnd(x0, x1);
    pool.spawn({ kind: 'grit', x, y: ceilingY + rnd(-6, 4), vx: rnd(-0.004, 0.004), vy: rnd(0, 0.02),
      life: rnd(650, 1000), bounces: 0, gScale: rnd(0.45, 1), delay: rnd(30, near ? 220 : 420), alpha: rnd(0.55, 0.95) });
  }
  // 옅은 먼지 막이 천천히 내려옴
  for (let i = 0; i < puffs; i++) {
    pool.spawn({ kind: 'dust', x: rnd(x0 + 10, x1 - 10), y: ceilingY + rnd(0, 4), vx: rnd(-0.004, 0.004), vy: rnd(0.012, 0.022),
      life: rnd(800, 1100), gravity: false, anim: true, alpha: 0.22, delay: rnd(40, 300), fade: 'linear' });
  }
  if (!gravel) return;
  // 잔돌: 잠시 뒤 타격 지점 위에서 자갈이 떨어지고 옅은 먼지가 따라옴
  for (let i = 0; i < gravel; i++) {
    pool.spawn({ kind: 'chips', x: focusX + rnd(-22, 22), y: ceilingY, vx: rnd(-0.005, 0.005), vy: 0.02, life: 1300, delay: rnd(120, 520) });
  }
  for (let i = 0; i < 3; i++) {
    pool.spawn({ kind: 'dust', x: focusX + rnd(-18, 18), y: ceilingY + 2, vx: 0, vy: 0.012, life: 900,
      gravity: false, anim: true, alpha: 0.35, delay: rnd(80, 300), fade: 'linear' });
  }
}
