// [효과·파티클] 큰 조각 (rockShards)
// 돌이 부서질 때 사방으로 튀는 큰 조각. 파편보다 무겁게 보이도록 위로 더 세게 튀고 바닥에서 두 번 튕김
// 에셋: fx 시트 'shards' 4프레임 중 무작위
// 사용: emitRockShards(pool, rock.center.x, rock.contact.y)
import { rnd } from '../core/particle-pool.js';

// spreadX: 나오는 위치를 좌우로 흩는 폭 (돌 크기만큼)
export function emitRockShards(pool, x, y, { count = 7, spreadX = 8 } = {}) {
  for (let i = 0; i < count; i++) {
    const ang = -Math.PI * rnd(0.05, 0.95), sp = rnd(0.07, 0.16);
    pool.spawn({ kind: 'shards', x: x + rnd(-spreadX, spreadX), y: y + rnd(-2, 6),
      vx: Math.cos(ang) * sp, vy: Math.sin(ang) * sp - 0.04, life: rnd(900, 1300), bounces: 2, spin: rnd(-0.03, 0.03) });
  }
}
