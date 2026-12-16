# 파일 구조 — Miner Loop 애니메이션·효과 모듈 모음 (test3)

광부가 곡괭이로 돌을 캐는 장면(test1)을 애니메이션 3개와 효과 25개로 나눈 학습용 모음.
파일 하나가 모듈 하나이고, 모듈마다 따로 재생되는 개별 화면이 있다. 조합 장면은 모듈을 다시 모아 조립한 예다.

작업은 두 단계로 나뉜다.

1. **만들기 (Node, 한 번만):** 그림과 소리를 코드로 생성해 `public123/assets/`에 저장. `npm run build`
2. **보기 (브라우저):** 서버가 `public123/`을 제공하고, 브라우저의 PixiJS가 그 파일을 읽어 재생. `npm start`

## 폴더 트리

```
test3/
├─ server.js                 Express. 127.0.0.1:3083에만 열림. public123/ 정적 제공 + 폴더 목록. "/" = scene.html
├─ package.json              npm start / npm run build / sprites / sounds
├─ README.md                 실행법, 효과 목록, 가져다 쓰는 법
├─ STRUCTURE.md              이 문서
├─ tools/                    만들기 단계 (Node)
│  ├─ gen-sprites.mjs        광부·돌·효과·배경 그림 → assets/sprites/*.png + *.json
│  ├─ gen-sounds.mjs         효과음 합성 → assets/sfx/*.wav
│  ├─ copy-vendor.mjs        node_modules의 PixiJS → public123/vendor/
│  └─ lib/                   raster.mjs(픽셀 캔버스), png.mjs(PNG 저장), sheet.mjs(시트 묶기)
└─ public123/                브라우저가 읽는 파일 전부
   ├─ index.html             목록 화면: 묶음별 카드 + 시트 원본 (/index.html)
   ├─ view.html              개별 화면: ?id=<id> 하나만 재생
   ├─ scene.html             조합 장면: 효과 모두 OFF로 시작. 첫 화면(/)
   ├─ css/base.css           세 화면 공통 스타일
   ├─ vendor/pixi.min.mjs    PixiJS v8
   ├─ assets/sprites/        miner · rock · fx · bg 시트 (png + json)
   ├─ assets/sfx/            효과음 wav
   └─ js/
      ├─ catalog.js          애니메이션·효과 목록 (id, 이름, 설명, 파일, 함수, 쓰는 에셋). 세 화면이 모두 읽음
      ├─ core/               여러 모듈이 같이 쓰는 바탕
      │  ├─ stage.js         시트 불러오기(loadSheets), PixiJS 앱 + 정수 배율 맞춤(createStage, setSize로 아트 크기 변경)
      │  ├─ particle-pool.js 파티클 풀 (중력·바닥 튕김·회전·사라짐). 파티클 효과 7개가 씀
      │  ├─ timeline.js      조합 장면의 한 바퀴 일정 (시간 t → 광부 프레임·돌 단계·이벤트)
      │  ├─ pixel-font.js    3×5 픽셀 글꼴 (숫자·기호를 Graphics로 찍음). 떠오르는 숫자·금 카운터가 씀
      │  └─ audio.js         Web Audio 효과음·동굴 잔향·배경음
      ├─ anims/              스프라이트 애니메이션 3개
      │  ├─ cave-background.js
      │  ├─ miner-swing.js
      │  └─ rock-break.js
      ├─ effects/            효과 25개 (파일 하나 = 효과 하나)
      │  ├─ hitstop.js  camera-shake.js  rock-shake.js  rock-flash.js  screen-flash.js  impact-glow.js
      │  ├─ sparks.js  rock-chips.js  impact-ring.js  dust-puff.js  rock-shards.js  gold-nugget.js  ceiling-debris.js
      │  ├─ lantern-glow.js  helmet-lamp.js  floating-motes.js
      │  ├─ squash-stretch.js  miner-recoil.js  trauma-shake.js  zoom-punch.js  afterimage.js
      │  ├─ floating-text.js  gold-counter.js
      │  └─ respawn-fade.js  pop-in.js
      ├─ gallery/            목록·개별 화면 코드
      │  ├─ home.js          index.html: catalog.js → 카드
      │  ├─ view.js          view.html: 화면 틀, 왼쪽 목록, 오른쪽 설명(모듈 파일, 에셋 프레임, 데모 코드, 모듈 원본 소스), 재생 조작
      │  └─ demos.js         id별 데모 함수 20개. 각 함수는 그 항목의 모듈만 씀
      └─ scene/              조합 장면 코드
         ├─ scene.js         모든 모듈을 모아 한 장면으로 조립. 타임라인 이벤트 → 켜진 효과만 실행
         ├─ toggles.js       켜짐/꺼짐 상태 (처음엔 모두 꺼짐), 단독 보기, 주소 옵션(?all ?on ?off ?only)
         └─ toggle-panel.js  오른쪽 효과 패널 (켜기/끄기, 단독, 보기 링크)
```

## 모듈 의존 관계

```
effects/*.js ──→ vendor/pixi.min.mjs
            ├──→ core/particle-pool.js   (파티클 효과만, rnd 함수)
            └──→ core/pixel-font.js      (떠오르는 숫자·금 카운터만)
anims/*.js   ──→ vendor/pixi.min.mjs
gallery/demos.js ─→ anims/* + effects/* + core/particle-pool.js
scene/scene.js   ─→ anims/* + effects/* + core/* + scene/toggles.js + scene/toggle-panel.js
```

- 효과 모듈끼리는 서로 가져오지 않는다. 효과 하나를 다른 프로젝트로 옮길 때는 그 파일(+ 파티클이면 `core/particle-pool.js`와 `fx` 시트)만 가져간다.
- 효과 모듈은 타임라인·토글·소리를 모른다. 언제 부를지는 쓰는 쪽(개별 화면이면 `demos.js`, 조합 장면이면 `scene.js`)이 정한다.

## 모듈 모양

| 모양 | 효과 | 함수 |
|---|---|---|
| 상태 효과 | 히트스톱, 화면 흔들림, 돌 흔들림, 돌 번쩍임, 화면 번쩍임, 타격 스파크, 찌그러짐, 광부 반동, 트라우마 흔들림, 줌 펀치, 휘두르기 잔상 | `createX(opts)` → `{ trigger(), update(dt), reset() }` (히트스톱은 `update` 대신 `consume(dt)`, 트라우마는 `trigger` 대신 `add(양)`, 잔상은 `update(dt, 원본, 남길지)`) |
| UI 피드백 | 떠오르는 숫자, 금 카운터 | `createX(opts)` → `{ container, spawn(x, y, 글자) 또는 add(n), update(dt), reset() }` |
| 파티클 효과 | 불꽃, 파편, 충격파, 타격 먼지, 큰 조각, 금파편, 천장 돌가루 | `emitX(pool, x, y, opts)`: 파티클을 풀에 넣고 끝. 움직임은 `pool.update(dt)` |
| 분위기 | 랜턴 빛, 헬멧 램프, 떠다니는 먼지 | `createX(opts)` → `{ graphic 또는 container, update(ph) 또는 set(at) }` |
| 전환 | 광석 페이드, 튀어나오기 | 순수 함수 `respawnFadeAt(ms)` → `{ old, fresh }` 투명도, `popInAt(ms)` → 배율 |

- `dt`는 지난 프레임부터 흐른 시간(ms), `ph`는 루프 위상(라디안, 0~2π).
- 그림을 쓰는 효과는 PixiJS 객체(`sprite`, `graphic`, `container`)를 돌려주고, 쓰는 쪽이 원하는 층에 `addChild`한다.

## 흐름

개별 화면 (`view.html?id=…`)
1. `gallery/view.js`가 `catalog.js`에서 id 항목을 찾아 제목·설명·에셋 프레임·데모 코드를 그리고, 모듈 파일을 fetch해서 원본 소스를 보여 준다.
2. `core/stage.js`로 시트 4장을 불러오고 PixiJS 앱을 만든다.
3. `demos.js`의 같은 id 함수가 `ctx`(시트, 층, `viewer()`, `particles()`, `every(ms, fn)`, `onTick(fn)`, 상태 줄)를 받아 그 모듈만 써서 장면을 만든다.
   `ctx.viewer({ w, h, floor })`는 아트 크기를 작게 바꿔(`stage.setSize`) 효과를 크게 확대하고, 광산 배경 대신 체크무늬 판과 바닥선을 깐다.
   오른쪽 패널 폭은 가운데 손잡이(`#split`)로 조절하고 localStorage에 저장한다.
4. 매 프레임 `onTick` 함수들을 부른다. `R` 다시 재생, `Space` 일시정지, `1`–`4` 속도.

조합 장면 (`scene.html`)
1. `scene/toggles.js`가 빈 상태(모두 꺼짐)로 시작하고 주소 옵션을 적용한다.
2. `scene.js`가 애니메이션 3개와 효과 25개를 모두 만든다. 꺼진 효과는 만들어 두기만 하고 부르지 않는다.
3. 매 프레임: 게임 시간 `t`를 히트스톱에 통과시켜 늘림 → 그 사이 지난 이벤트 실행 → 광부·돌 그림 → 켜진 효과 `update(dt)` → 분위기 `update(ph)` → `pool.update(dt)` → 디버그 표시.
4. 이벤트(`strike`, `impact`, `break`, `respawn`)마다 소리는 항상 나고, 효과는 켜진 것만 실행된다(`onHit`).

## 한 바퀴 일정 (조합 장면, 4.59초)

| 게임 시간 (ms) | 일 | 이벤트 |
|---|---|---|
| 0 | 휘두르기 1 시작 | |
| 520 / 610 | 내려치기 / 타격 1 → 돌에 금 1 | `strike` / `impact` |
| 1550 / 1640 | 내려치기 / 타격 2 → 금 2 | `strike` / `impact` |
| 2580 / 2670 | 내려치기 / 타격 3 → 부서짐 | `strike` / `break` |
| 3090 | 휘두르기 끝, 쉬기 시작 | 잔해가 사라지기 시작 (광석 페이드) |
| 3740 | 새 돌 등장 | `respawn` |
| 4590 | 처음(0)으로 | |

- 시간은 광부 시트 JSON의 프레임 시간(`duration`)으로 계산한다. 프레임 시간을 바꾸면 일정도 따라 바뀐다.
- 히트스톱을 켜면 `break` 순간 게임 시간이 140ms 멈춘다. 일정표는 그대로이고 실제 한 바퀴만 4730ms가 된다.

## 생성기와 화면이 주고받는 정보 (시트 JSON의 `meta`)

숫자는 생성기(`gen-sprites.mjs`)가 정하고 화면 코드는 읽기만 한다. 그림을 바꿔도 화면 코드는 그대로 둔다.

| 시트 | 항목 | 뜻 | 쓰는 곳 |
|---|---|---|---|
| miner | `pivot` | 칸 안의 발 위치 | `anims/miner-swing.js` |
| miner | `events.impact` | 타격 프레임 번호 (6) | `core/timeline.js`, `miner-swing.js` |
| miner | `frames[*].duration` | 프레임 표시 시간 | `core/timeline.js`, `miner-swing.js` |
| miner | `frames[*].lamp` / `look` | 헬멧 램프 위치 / 시선 | `miner-swing.js`의 `lampAt` → `effects/helmet-lamp.js` |
| rock | `offsetFromMinerPivot` | 광부 발에서 돌까지 거리 | `rockOffsetFromMiner` (곡괭이 끝이 돌에 닿게) |
| rock | `contact` | 곡괭이가 닿는 점 | 파편·불꽃이 튀는 곳 |
| rock | `center` | 돌 가운데 | 부서질 때 효과 위치 |
| rock | `stages` | 단계 이름 (`rubble` = 잔해) | `anims/rock-break.js` |
| fx | `anchor` | 효과 그림 기준점 (가운데) | `core/particle-pool.js` |
| bg | `groundY` | 땅 높이 (150) | 모든 배치의 기준, 파티클 바닥 |
| bg | `lantern` | 랜턴 위치 | 랜턴 빛, 떠다니는 먼지 밝기 |
| bg | `ceilingY` | 들보 아랫면 (28) | 천장 돌가루 시작 높이 |

## 변경시

| 바꾸고 싶은 것 | 파일 | 위치 | 그다음 |
|---|---|---|---|
| 광부 자세·휘두르는 속도 | `tools/gen-sprites.mjs` | `SWING` 표 | `npm run sprites` |
| 색 | `tools/gen-sprites.mjs` | `C` 팔레트 | `npm run sprites` |
| 돌 금 모양 | `tools/gen-sprites.mjs` | `rockFrames`의 `branches` | `npm run sprites` |
| 배경 (벽, 들보, 광차, 랜턴) | `tools/gen-sprites.mjs` | `drawBackground` | `npm run sprites` |
| 효과 하나의 기본 모양 (개수, 속도, 세기, 길이) | `public123/js/effects/<효과>.js` | 함수 인자 기본값 | 새로고침 |
| 조합 장면에서 효과 세기 | `public123/js/scene/scene.js` | `onHit` | 새로고침 |
| 개별 화면 데모 (반복 간격, 비교 배치) | `public123/js/gallery/demos.js` | 같은 id 함수 | 새로고침 |
| 효과 이름·설명·묶음 | `public123/js/catalog.js` | `CATALOG` | 새로고침 |
| 몇 번 쳐야 부서지는지, 쉬는 시간 | `public123/js/core/timeline.js` | `HITS`, `REST` | 새로고침 (`HITS`를 바꾸면 돌 단계 그림 수도 맞춰야 함) |
| 파티클 공통 동작 (중력, 튕김, 사라짐) | `public123/js/core/particle-pool.js` | `GRAVITY`, `update` | 새로고침 |
| 효과음 소리 자체 | `tools/gen-sounds.mjs` | 소리 이름 함수 | `npm run sounds` |
| 효과음 크기 | `public123/js/core/audio.js` | `VOLUME` | 새로고침 |
| 서버 포트 | `server.js` | `PORT` | 서버 재시작 |

## 새 효과 추가하기

1. `public123/js/effects/<이름>.js`에 위 모양 중 하나로 만든다. PixiJS와 `core/`(파티클 풀, 픽셀 글꼴) 말고는 가져오지 않는다.
2. `catalog.js`의 `CATALOG`에 항목을 넣는다 (id, 묶음, 이름, 설명, 파일, 함수, 에셋).
3. `gallery/demos.js`에 같은 id 함수를 넣는다. 목록·개별 화면에 바로 나타난다.
4. 조합 장면에도 넣으려면 `scene/scene.js`에서 만들고 `onHit` 또는 `render`에서 `on('<id>')`일 때만 부른다. 패널 버튼은 `catalog.js`에서 자동으로 생긴다.
