// [효과·타격감] 찌그러짐·늘어남 (squashStretch)
// 맞는 순간 납작하게 눌렸다가(가로 늘고 세로 줄고) 용수철처럼 위로 살짝 늘어난 뒤 제자리로 돌아옴
// 애니메이션의 '스쿼시 앤 스트레치'. 무게와 탄성이 느껴짐. 부피가 같아 보이게 가로 = 1 / 세로로 맞춤
// 그림 없음. 배율값만 계산 (바닥을 기준으로 줄어들어야 땅에 붙어 보임)
// 사용:
//   const squash = createSquashStretch();
//   타격 순간: squash.trigger();            // 부서질 때: squash.trigger({ amount: 0.3 })
//   매 프레임: const s = squash.update(dt);
//             rock.sprite.scale.set(s.x, s.y);
//             rock.sprite.x = rockX + centerX * (1 - s.x);   // 기준점이 왼쪽 아래라 가운데가 제자리에 있게 보정
export function createSquashStretch({ amount = 0.18, duration = 320 } = {}) {
  let since = Infinity;
  let amt = amount;
  const scale = { x: 1, y: 1 };
  return {
    // amount: 처음 눌리는 정도 (0.18 = 세로 18% 납작)
    trigger({ amount: a = amount } = {}) { since = 0; amt = a; },
    // 시간 진행 후 지금 배율 {x, y}
    update(dt) {
      since += dt;
      if (since >= duration) { scale.x = 1; scale.y = 1; return scale; }
      // 감쇠 진동: 처음엔 눌림(-), 다음엔 늘어남(+), 점점 작아짐
      const k = Math.exp(-since / 90) * Math.cos(since * 0.028);
      scale.y = 1 - amt * k;
      scale.x = 1 / scale.y;
      return scale;
    },
    scale,
    reset() { since = Infinity; scale.x = 1; scale.y = 1; },
  };
}
