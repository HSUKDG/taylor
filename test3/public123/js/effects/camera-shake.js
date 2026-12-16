// [효과·타격감] 화면 흔들림 (cameraShake)
// 장면 전체를 정해진 폭만큼 위아래(·좌우)로 번갈아 움직이고, 시간이 지날수록 폭이 줄어듦
// 위아래는 28ms, 좌우는 41ms마다 방향이 바뀜 (두 주기가 달라서 기계적으로 안 보임)
// 값은 아트 픽셀 단위 정수 (그림이 픽셀 격자에서 벗어나지 않게)
// 그림 없음. 위치값만 계산
// 사용:
//   const shake = createCameraShake();
//   일반 타격: shake.trigger({ amp: 1, duration: 90 })
//   부서질 때: shake.trigger({ amp: 3, ampX: 2, duration: 260 })
//   매 프레임: const o = shake.update(dt); world.position.set(o.x * scale, o.y * scale);
export function createCameraShake() {
  let since = Infinity;                       // 시작 후 지난 시간 (ms)
  let opt = { amp: 0, ampX: 0, duration: 1 };
  const offset = { x: 0, y: 0 };
  return {
    // amp: 위아래 폭(px), ampX: 좌우 폭(px), duration: 길이(ms)
    trigger({ amp = 1, ampX = 0, duration = 90 } = {}) { since = 0; opt = { amp, ampX, duration }; },
    // 시간 진행 후 지금 위치값 {x, y}
    update(dt) {
      since += dt;
      if (since >= opt.duration) { offset.x = 0; offset.y = 0; return offset; }
      const k = 1 - since / opt.duration; // 1 → 0으로 줄어듦
      offset.y = Math.round(opt.amp * k * (Math.floor(since / 28) % 2 ? -1 : 1));
      offset.x = Math.round(opt.ampX * k * (Math.floor(since / 41) % 2 ? 1 : -1));
      return offset;
    },
    offset,
    reset() { since = Infinity; offset.x = 0; offset.y = 0; },
  };
}
