// [공용] 화면 준비: PixiJS 앱 만들기, 스프라이트 시트 불러오기, 정수 배율 화면 맞춤
// 좌표는 모두 아트 픽셀(기본 320×180). world·overlay를 정수 배율로 키워서 픽셀을 선명하게 보여 줌
// 쓰는 곳: gallery/view.js(개별 화면), scene/scene.js(조합 장면)
import { Application, Assets, Container, TextureSource } from '../../vendor/pixi.min.mjs';

TextureSource.defaultOptions.scaleMode = 'nearest'; // 픽셀을 선명하게. 시트를 불러오기 전에 설정해야 함

export const ART_W = 320, ART_H = 180; // 아트 크기 (배경 그림 크기)

// 스프라이트 시트 불러오기. 돌려주는 값: { miner, rock, fx, bg } (각각 PixiJS Spritesheet)
export async function loadSheets(names = ['miner', 'rock', 'fx', 'bg'], base = 'assets/sprites/') {
  const urls = names.map((n) => `${base}${n}.json`);
  const res = await Assets.load(urls);
  return Object.fromEntries(names.map((n, i) => [n, res[urls[i]]]));
}

// box(HTML 요소) 안에 캔버스를 만들고 box 크기에 맞춤
// world: 장면 (화면 흔들림은 이걸 움직임), overlay: 흔들리지 않는 맨 위 층 (화면 번쩍임)
// width·height: 아트 크기. 작게 잡을수록 더 크게 확대됨. 나중에 stage.setSize(w, h)로 바꿀 수 있음
export async function createStage(box, { background = '#0b0910', width = ART_W, height = ART_H } = {}) {
  const app = new Application();
  // resolution 1: 캔버스 1픽셀 = 기기 1픽셀. 배율은 fit()이 직접 정함
  await app.init({ width, height, resolution: 1, background, antialias: false, roundPixels: true });
  box.appendChild(app.canvas);
  const world = new Container();
  const overlay = new Container();
  app.stage.addChild(world, overlay);
  const stage = { app, world, overlay, scale: 1, width, height };

  // box에 들어가는 가장 큰 정수 배율을 기기 픽셀 기준으로 구함 (아트 픽셀이 모두 같은 크기로 보임)
  function fit() {
    const dpr = window.devicePixelRatio || 1;
    const scale = Math.max(1, Math.floor(Math.min(box.clientWidth * dpr / stage.width, box.clientHeight * dpr / stage.height)));
    stage.scale = scale;
    app.renderer.resize(stage.width * scale, stage.height * scale);
    app.canvas.style.width = `${stage.width * scale / dpr}px`;
    app.canvas.style.height = `${stage.height * scale / dpr}px`;
    world.scale.set(scale);
    overlay.scale.set(scale);
  }
  stage.setSize = (w, h) => { stage.width = w; stage.height = h; fit(); };
  fit();
  addEventListener('resize', fit); // 브라우저 확대·축소도 resize로 들어옴
  new ResizeObserver(fit).observe(box); // 패널을 접거나 펼 때
  return stage;
}
