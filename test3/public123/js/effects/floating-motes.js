// [효과·분위기] 떠다니는 먼지 (floatingMotes)
// 공중에 먼지 알갱이를 흩어 두고 각자 다른 주기로 천천히 맴돌게 함. 빛(light)에 가까울수록 밝음
// 위치가 위상(ph)만으로 정해지고 한 바퀴에 정수 번 왕복하므로 반복 장면에서 끊김 없이 이어짐
// 배치는 고정 시드 난수: 매번 같은 자리
// 에셋: fx 시트 'mote' 1프레임. 더하기 합성
// 사용:
//   const motes = createFloatingMotes({ texture: sheets.fx.animations.mote[0], anchor: sheets.fx.data.meta.anchor,
//     area: { x: 30, y: 36, w: 260, h: 105 }, light: bg.lantern });
//   world.addChild(motes.container);
//   매 프레임: motes.update(2 * Math.PI * t / LOOP);
import { Container, Sprite } from '../../vendor/pixi.min.mjs';

export function createFloatingMotes({ texture, anchor = { x: 0.5, y: 0.5 }, count = 26, area, light, seed = 7 }) {
  const container = new Container();
  let s0 = seed;
  const r = () => ((s0 = (s0 * 16807) % 2147483647) / 2147483647); // 고정 시드 난수 0~1
  const motes = [];
  for (let i = 0; i < count; i++) {
    const s = new Sprite(texture);
    s.anchor.set(anchor.x, anchor.y);
    s.blendMode = 'add';
    container.addChild(s);
    // x0, y0 중심, ax, ay 맴도는 폭, cx, cy, ct 한 바퀴에 왕복·깜빡이는 횟수(정수), p1~p3 시작 위상
    motes.push({ s, x0: area.x + r() * area.w, y0: area.y + r() * area.h, ax: 3 + r() * 5, ay: 2 + r() * 4,
      cx: 1 + Math.floor(r() * 2), cy: 1 + Math.floor(r() * 3), ct: 2 + Math.floor(r() * 4), p1: r() * 6.28, p2: r() * 6.28, p3: r() * 6.28 });
  }
  return {
    container,
    // ph: 반복 위상 (라디안)
    update(ph) {
      for (const m of motes) {
        const x = m.x0 + m.ax * Math.sin(ph * m.cx + m.p1), y = m.y0 + m.ay * Math.sin(ph * m.cy + m.p2);
        const lit = light ? Math.max(0.25, 1 - Math.hypot(x - light.x, y - light.y) / 90) : 1;
        m.s.position.set(Math.round(x), Math.round(y));
        m.s.alpha = lit * (0.25 + 0.45 * (0.5 + 0.5 * Math.sin(ph * m.ct + m.p3)));
      }
    },
  };
}
