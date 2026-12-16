# Miner Loop — 애니메이션·효과 모듈 모음 (test3)

광부가 곡괭이로 돌을 세 번 쳐서 부수는 장면(test1)을 **애니메이션 3개 + 효과 25개**로 나눈 학습용 모음.
시연용 결과물이 아니라, 필요한 효과만 골라 실제 개발에 가져다 쓰도록 만든 소스·에셋 모음이다.

- 애니메이션과 효과는 각각 **파일 하나 = 모듈 하나**다. 효과 모듈은 PixiJS와 `core/`(파티클 풀, 픽셀 글꼴) 말고는 아무것도 가져오지 않는다.
- 항목마다 **개별 화면**이 있어서 그것만 따로 재생된다. 화면 옆에 모듈 파일, 쓰는 에셋 프레임, 사용 예 코드가 함께 나온다.
- **조합 장면**은 모듈을 모아 한 장면으로 조립한 예다. 효과는 처음에 **모두 꺼져** 있다.

## 실행하기
필요한 것: [Node.js](https://nodejs.org/) **22 이상**

```
npm install
npm start
```

| 주소 | 화면 |
|---|---|
| http://127.0.0.1:3083/ | **첫 화면 = 조합 장면** (`scene.html`): 효과 모두 OFF로 시작, 오른쪽 패널에서 하나씩 켬 |
| http://127.0.0.1:3083/index.html | 목록: 모든 애니메이션·효과 카드 + 스프라이트 시트 원본 |
| http://127.0.0.1:3083/view.html?id=sparks | 개별 화면: `id` 하나만 재생 (id는 아래 표) |

- 끌 때는 터미널에서 `Ctrl + C`.
- 스프라이트 시트·효과음·PixiJS는 이미 `public123/` 안에 있어서 바로 실행된다.
- 생성 코드를 고쳤으면 `npm run build`로 다시 만든다(PixiJS 복사 + 시트 + 효과음). 하나만 다시 만들 때는 `npm run sprites` 또는 `npm run sounds`.
- 서버는 이 컴퓨터(127.0.0.1)에서만 열린다. 같은 와이파이의 다른 기기에서는 접속할 수 없다.
- 시작하다 실패하면(시트 불러오기 실패, WebGL 없음 등) 화면 위쪽에 에러 문구가 뜬다.

## 애니메이션·효과 목록

id = 개별 화면 주소(`view.html?id=…`) = 조합 장면 켜기 옵션(`scene.html?on=…`). 파일은 모두 `public123/js/` 아래.

| 묶음 | 이름 (id) | 파일 | 내보내는 함수 | 에셋 |
|---|---|---|---|---|
| 스프라이트 | 동굴 배경 (`caveBackground`) | `anims/cave-background.js` | `createCaveBackground(bgSheet)` | bg: cave |
| 스프라이트 | 광부 휘두르기 (`minerSwing`) | `anims/miner-swing.js` | `createMinerSwing(minerSheet, { x, y })` | miner: swing |
| 스프라이트 | 돌 깨짐 단계 (`rockBreak`) | `anims/rock-break.js` | `createRockBreak(rockSheet, { x, y })` | rock: stages |
| 타격감 | 히트스톱 (`hitstop`) | `effects/hitstop.js` | `createHitstop({ duration })` | 없음 (시간 계산) |
| 타격감 | 화면 흔들림 (`cameraShake`) | `effects/camera-shake.js` | `createCameraShake()` | 없음 (위치 계산) |
| 타격감 | 돌 흔들림 (`rockShake`) | `effects/rock-shake.js` | `createRockShake()` | 없음 (위치 계산) |
| 타격감 | 돌 번쩍임 (`rockFlash`) | `effects/rock-flash.js` | `createRockFlash({ textures })` | rock: flash |
| 타격감 | 화면 번쩍임 (`screenFlash`) | `effects/screen-flash.js` | `createScreenFlash({ width, height })` | 없음 (Graphics) |
| 타격감 | 타격 스파크 (`impactGlow`) | `effects/impact-glow.js` | `createImpactGlow()` | 없음 (Graphics) |
| 파티클 | 불꽃 (`sparks`) | `effects/sparks.js` | `emitSparks(pool, x, y)` | fx: sparks |
| 파티클 | 파편 (`rockChips`) | `effects/rock-chips.js` | `emitRockChips(pool, x, y, opts)` | fx: chips |
| 파티클 | 충격파 (`impactRing`) | `effects/impact-ring.js` | `emitImpactRing(pool, x, y)` | fx: ring |
| 파티클 | 타격 먼지 (`dustPuff`) | `effects/dust-puff.js` | `emitDustPuff(pool, x, y, opts)` | fx: dust |
| 파티클 | 큰 조각 (`rockShards`) | `effects/rock-shards.js` | `emitRockShards(pool, x, y)` | fx: shards |
| 파티클 | 금파편 (`goldNugget`) | `effects/gold-nugget.js` | `emitGoldNugget(pool, x, y)` | fx: nugget |
| 파티클 | 천장 돌가루 (`ceilingDebris`) | `effects/ceiling-debris.js` | `emitCeilingDebris(pool, opts)` | fx: grit, dust, chips |
| 분위기 | 랜턴 빛 (`lanternGlow`) | `effects/lantern-glow.js` | `createLanternGlow({ x, y })` | 없음 (Graphics) |
| 분위기 | 헬멧 램프 (`helmetLamp`) | `effects/helmet-lamp.js` | `createHelmetLamp()` | 없음 (Graphics) |
| 분위기 | 떠다니는 먼지 (`floatingMotes`) | `effects/floating-motes.js` | `createFloatingMotes({ texture, area, light })` | fx: mote |
| 전환 | 광석 페이드 (`respawnFade`) | `effects/respawn-fade.js` | `respawnFadeAt(ms)` | 없음 (투명도 계산) |

### 추가 효과 (게임 주스 자료 조사로 더함)

| 묶음 | 이름 (id) | 파일 | 내보내는 함수 | 에셋 | 근거 |
|---|---|---|---|---|---|
| 타격감 | 찌그러짐 (`squashStretch`) | `effects/squash-stretch.js` | `createSquashStretch({ amount })` | 없음 (배율 계산) | 스쿼시 앤 스트레치: 맞을 때 잠깐 크기를 바꿔 무게를 표현 |
| 타격감 | 광부 반동 (`minerRecoil`) | `effects/miner-recoil.js` | `createMinerRecoil({ distance })` | 없음 (위치 계산) | 넉백·리코일: 맞은 쪽·때린 쪽이 밀림 |
| 타격감 | 트라우마 흔들림 (`traumaShake`) | `effects/trauma-shake.js` | `createTraumaShake({ maxOffset })` | 없음 (위치 계산) | 쌓이고 줄어드는 트라우마 값을 제곱해서 흔들림 폭으로 씀 |
| 타격감 | 줌 펀치 (`zoomPunch`) | `effects/zoom-punch.js` | `createZoomPunch({ amount })` | 없음 (배율 계산) | 큰 타격에서 카메라를 잠깐 당김 |
| 타격감 | 휘두르기 잔상 (`afterimage`) | `effects/afterimage.js` | `createAfterimage({ every, life })` | 원본 스프라이트 텍스처를 빌려 씀 | 트레일: 빠른 동작 뒤에 남는 자국 |
| UI 피드백 | 떠오르는 숫자 (`floatingText`) | `effects/floating-text.js` | `createFloatingText()` | 없음 (3×5 픽셀 글꼴) | 플로팅 텍스트: 결과를 그 자리에 숫자로 |
| UI 피드백 | 금 카운터 (`goldCounter`) | `effects/gold-counter.js` | `createGoldCounter({ icon, x, y })` | fx: nugget | 점수 트윈: 숫자를 한 번에 바꾸지 않고 올려 감 |
| 전환 | 튀어나오기 (`popIn`) | `effects/pop-in.js` | `popInAt(ms)` | 없음 (배율 계산) | 이징·통통 튐(ease-out-back) |

참고한 자료: [itch.io — making a game feel juicy](https://itch.io/blog/1059831/making-a-game-feel-juicy-with-simple-effects), [Game Feel in Pygame](https://slicker.me/python/game_feel_pygame.htm), [Mega Cat Developer Juice Guide](https://megacatstudios.com/blogs/game-development/mega-cat-developer-juice-guide-v1-0-08-23-17), [Godot 4 hit stop·screen shake (trauma)](https://www.getly.store/store/procedural-pixel-works-mwgcav1z/posts/game-feel-in-godot-4-hit-stop-screen-shake-and-impact-sprites-in-60-lines), [Particles, Tweens & Juice](https://danprince.itch.io/midas/devlog/153070/particles-tweens-juice), [Flash, Shake, Floating Text](https://eastondev.com/blog/en/posts/dev/20260521-game-feedback-feel/), [GameAnalytics — squeezing more juice](https://www.gameanalytics.com/blog/squeezing-more-juice-out-of-your-game-design)

## 효과 하나만 가져다 쓰기

효과 모듈은 세 가지 모양뿐이다.

| 모양 | 효과 | 쓰는 법 |
|---|---|---|
| 상태 효과 `create…()` | 히트스톱, 흔들림 3개, 번쩍임 2개, 타격 스파크, 찌그러짐, 광부 반동, 줌 펀치, 잔상, 떠오르는 숫자, 금 카운터 | 타격 순간 `trigger()`(트라우마는 `add()`, 숫자는 `spawn()`), 매 프레임 `update(dt)`, 끌 때 `reset()` |
| 파티클 효과 `emit…(pool, …)` | 파티클 7개 | 타격 순간 한 번 부름. 매 프레임 `pool.update(dt)` |
| 분위기·전환 | 랜턴 빛, 헬멧 램프, 떠다니는 먼지, 광석 페이드, 튀어나오기 | 매 프레임 위상(ph)·위치·시간을 넘김 |

예: 다른 게임에 불꽃과 화면 흔들림만 붙이기

```js
import { ParticlePool } from './core/particle-pool.js';
import { emitSparks } from './effects/sparks.js';
import { createCameraShake } from './effects/camera-shake.js';

const pool = new ParticlePool(fxLayer, fxSheet, { groundY: 150 }); // fxSheet = fx.json을 불러온 Spritesheet
const shake = createCameraShake();

function onHit(x, y) {           // 무언가를 때린 순간
  emitSparks(pool, x, y);
  shake.trigger({ amp: 1, duration: 90 });
}
function tick(dt) {              // 매 프레임 (dt: ms)
  pool.update(dt);
  const o = shake.update(dt);
  world.position.set(o.x * scale, o.y * scale);
}
```

파티클 효과를 가져갈 때는 `core/particle-pool.js`와 `assets/sprites/fx.png`·`fx.json`을 함께 가져간다.

## 화면별 조작

개별 화면 (`view.html`)
- 광산 배경 없이 에셋 보기 판(체크무늬 + 바닥선) 가운데에 그 효과만 크게 확대해서 보여 준다. 돌·광부는 효과가 작용할 대상이 꼭 필요한 화면(돌 흔들림, 돌 번쩍임, 히트스톱, 헬멧 램프, 광석 페이드)에만 놓는다.
- 가운데와 오른쪽 패널 사이 손잡이를 끌면 패널 폭이 바뀐다. 더블클릭하면 넓게 ↔ 기본, 손잡이에 초점을 두고 `←` `→` 키로도 조절한다. 폭은 저장돼서 다른 효과 화면에서도 유지된다.
- `R` 다시 재생 · `Space` 일시정지 · `1`–`4` 속도(0.25/0.5/1/2×)
- 효과는 일정 간격으로 저절로 다시 터진다. 0.25배속으로 보면 프레임 단위로 보인다.
- 히트스톱·광석 페이드 화면은 왼쪽(효과 없음)과 오른쪽(효과 있음)을 나란히 보여 준다. 캔버스 위에 좌우 이름표가 붙는다.
- 화면 아래 '켜진 효과' 줄에 지금 켜진 효과가 칩으로 나온다. 히트스톱 화면은 멈춤만으로는 무엇이 멈췄는지 알기 어려워서 돌 번쩍임·돌 흔들림·불꽃을 양쪽에 똑같이 약하게 함께 켠다.
- 오른쪽 설명 칸 아래에 그 화면의 데모 코드(`js/gallery/demos.js`의 같은 이름 함수)와 모듈 원본 소스 전체가 나온다.

조합 장면 (`scene.html`)
- 이름 버튼: 켜기/끄기 · 단독: 그것만 켜기(다시 누르면 원래대로) · 보기: 개별 화면으로
- `J` 패널 접기 · `M` 소리 · `D` 디버그 HUD · `Space` 일시정지 · `,` `.` 10ms 이동 · `1`–`4` 속도
- 주소 옵션: `?all` (모두 켜고 시작), `?on=sparks,cameraShake`, `?off=…`, `?only=sparks`, `?speed=0.5`, `?debug`
- 콘솔: `__demo.toggles` (`.toggle(id)`, `.soloToggle(id)`, `.list()`), `__demo.seek(ms)`, `__demo.state`, `__demo.view`

## 구조
폴더 트리, 모듈 사이 관계, 한 바퀴 일정, 바꾸려면 어디를 고치는지는 [STRUCTURE.md](STRUCTURE.md)에 정리했다.

## 시트 규격
| 시트 | 셀 | 프레임 | 기준점(meta.pivot) |
|---|---|---|---|
| `miner` | 64×64 | `swing` 10프레임(곡괭이 포함), 프레임별 `duration`(ms), 타격 = 6번 (`meta.events.impact`) | 발밑 (24, 61) |
| `rock` | 44×34 | `stages`: 멀쩡함 → 금1 → 금2 → 잔해(`meta.stages`에서 이름으로 찾음), `flash`: 흰 실루엣 | 바닥 (0, 32), `meta.offsetFromMinerPivot`로 곡괭이 끝에 맞춰 배치, `meta.contact`·`meta.center` |
| `fx` | 3×3 ~ 14×14 (종류별) | `chips` · `sparks` · `dust` · `shards` · `nugget` · `ring` · `mote` · `grit` | 중앙 (`meta.anchor` = 0.5, 0.5) |
| `bg` | 320×180 | 1 | `meta.groundY` = 150, `meta.ceilingY` = 28(빔 아래), `meta.lantern` |

- 광부는 작은 골격(엉덩이·어깨 + 팔다리 2관절 IK)으로 그린다. 포즈는 `tools/gen-sprites.mjs`의 `SWING` 표에서 손잡이 각도·손 위치·기울기·웅크림·시선으로 조정한다.
- 광부 프레임에는 `lamp`(헬멧 램프 렌즈 위치)와 `look`(시선)이 들어 있다. `minerSwing.lampAt(frame)`이 이 값을 헬멧 램프 효과에 넘길 위치·방향으로 바꾼다.
- 화면 코드는 위치·크기 숫자를 직접 적지 않고 시트 JSON의 `meta`에서 읽는다. 그림을 바꾸면 `npm run sprites`만 다시 돌리면 된다.
- 모든 프레임은 셀 크기 고정(트리밍 없음)이고, 둘레에 2px 투명 여백이 있다.
- `scaleMode: 'nearest'`로 확대한다. 배율은 화면 칸과 기기 배율에 맞춘 가장 큰 정수라서 모든 픽셀 크기가 같다.

## 조합 장면의 한 바퀴
스윙 1030ms × 3 + 휴식 1500ms = **4590ms** (게임 시간). 히트스톱을 켜면 부서지는 순간 게임 시간이 140ms 멈춰서 실제로는 4730ms가 걸린다.

- 히트스톱 동안 멈추는 것은 게임 시간(광부·돌·랜턴·떠다니는 먼지)뿐이다. 파티클·흔들림·번쩍임은 실제 시간으로 계속 움직인다.
- 일반 타격(1·2번째)과 부서지는 타격(3번째)에서 켜진 효과만 실행된다. 효과마다 세기가 다르다(예: 화면 흔들림 1px / 3px, 천장 돌가루 0.85·1.1배 / 1.8배).
- 효과를 끄면 진행 중이던 흔들림·번쩍임·멈춤도 바로 멈춘다. 이미 나온 파티클은 남은 수명만큼 움직이고 사라진다.
- 탭을 숨겼다 돌아오면 한 틱이 최대 100ms로 잘려서 멈춘 곳부터 이어 간다.

## 효과음
`tools/gen-sounds.mjs`가 `public123/assets/sfx/*.wav`를 합성한다(의존성 없음). 재생은 [core/audio.js](public123/js/core/audio.js)가 Web Audio로 한다. 소리는 조합 장면에서만 나고, 효과 켜기/끄기와 상관없다.

| 소리 | 언제 |
|---|---|
| `whoosh` | 내려찍기 시작 |
| `clink` | 1·2번째 타격 (두 번째는 살짝 높게) |
| `break` + `pebbles` | 부서지는 타격, 잔돌은 0.18초 뒤 |
| `ting` | 금파편이 바닥에 튈 때마다 (튀는 세기만큼, 금파편이 켜져 있을 때만) |
| `regrow` | 돌이 다시 생길 때 |
| `ambient` | 동굴 바닥 소리 + 물방울, 6초 반복 |

- 모든 소리에 동굴 잔향을 입히고, 돌 위치에 맞춰 좌우로 배치한다. 재생 속도를 매번 ±4% 바꿔서 반복이 덜 기계적으로 들린다.
- 브라우저는 사용자 조작 전에는 소리를 막으므로 기본은 꺼짐. `[M] 소리` 버튼이나 `M` 키로 켠다. 탭을 숨기면 소리도 멈춘다.
