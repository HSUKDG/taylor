// [효과·파티클] 금파편 (goldNugget)
// 돌이 부서질 때 금덩이 하나가 광부 쪽으로 튀어나와 세 번 튕기고, 바닥에 멈추면 반짝임 (보상 표시)
// 에셋: fx 시트 'nugget' 2프레임 (0 보통, 1 반짝). 멈춘 뒤 0.22초마다 번갈아 보여 줌
// 소리: 바닥에 튕길 때 pool.onBounce(kind, x, vy)가 불림. kind === 'nugget'이면 '팅' 소리를 붙이면 됨
// 사용: emitGoldNugget(pool, rock.center.x, rock.contact.y + 2)
export function emitGoldNugget(pool, x, y, { vx = -0.045, vy = -0.2, life = 2100 } = {}) {
  pool.spawn({ kind: 'nugget', x, y, vx, vy, life, bounces: 3, glint: true });
}
