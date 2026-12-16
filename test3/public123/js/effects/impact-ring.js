// [효과·파티클] 충격파 (impactRing)
// 타격점에서 퍼지는 고리 하나. 수명 0.18초 동안 3프레임을 차례로 보여 줌 (작은 고리 → 큰 고리)
// 에셋: fx 시트 'ring' 3프레임. 더하기 합성(add)
// 사용: emitImpactRing(pool, x, y)
export function emitImpactRing(pool, x, y, { life = 180 } = {}) {
  pool.spawn({ kind: 'ring', x, y, vx: 0, vy: 0, life, gravity: false, anim: true, add: true });
}
