// [목록] 애니메이션·효과 이름표: id, 묶음, 이름, 설명, 모듈 파일, 내보내는 함수, 쓰는 에셋
// 목록 화면(index.html), 개별 화면(view.html), 조합 장면(scene.html)이 모두 이 목록을 읽음
// id = 개별 화면 주소(view.html?id=<id>) = 조합 장면 켜기 옵션(scene.html?on=<id>)
// assets: [시트 이름, 애니메이션 이름]. 시트 파일은 assets/sprites/<시트>.png / .json
//   빈 배열이면 그림 파일 없이 코드로 그린 도형(Graphics)이나 시간 계산만 씀

export const GROUPS = ['스프라이트', '타격감', '파티클', 'UI 피드백', '분위기', '전환'];

export const CATALOG = [
  // ---------- 스프라이트 애니메이션 (그림 자체) ----------
  { id: 'caveBackground', group: '스프라이트', label: '동굴 배경', file: 'anims/cave-background.js', api: 'createCaveBackground(bgSheet)',
    desc: '움직이지 않는 배경 한 장. 땅 높이·랜턴 위치·천장 높이 같은 배치 기준을 meta에 담고 있음', assets: [['bg', 'cave']] },
  { id: 'minerSwing', group: '스프라이트', label: '광부 휘두르기', file: 'anims/miner-swing.js', api: 'createMinerSwing(minerSheet, { x, y })',
    desc: '곡괭이를 들어 올려 내려치는 10프레임. 프레임마다 표시 시간이 다르고 6번 프레임이 타격 순간', assets: [['miner', 'swing']] },
  { id: 'rockBreak', group: '스프라이트', label: '돌 깨짐 단계', file: 'anims/rock-break.js', api: 'createRockBreak(rockSheet, { x, y })',
    desc: '멀쩡함 → 금 1 → 금 2 → 잔해 4단계. 타격마다 한 단계씩 넘김', assets: [['rock', 'stages']] },

  // ---------- 타격감 ----------
  { id: 'hitstop', group: '타격감', label: '히트스톱', file: 'effects/hitstop.js', api: 'createHitstop({ duration })',
    desc: '부서지는 타격에서 0.14초 화면 스탑. 게임 시간만 멈추고 파티클·흔들림은 계속 움직임', assets: [] },
  { id: 'cameraShake', group: '타격감', label: '화면 흔들림', file: 'effects/camera-shake.js', api: 'createCameraShake()',
    desc: '타격마다 화면이 흔들림. 일반 타격은 위아래 1px, 부서질 때는 위아래 3px + 좌우 2px', assets: [] },
  { id: 'rockShake', group: '타격감', label: '돌 흔들림', file: 'effects/rock-shake.js', api: 'createRockShake()',
    desc: '맞은 돌이 좌우로 잠깐 떨림 (0.22초, 점점 약해짐)', assets: [] },
  { id: 'rockFlash', group: '타격감', label: '돌 번쩍임', file: 'effects/rock-flash.js', api: 'createRockFlash({ textures })',
    desc: '맞은 돌 위에 같은 모양의 흰 실루엣을 겹쳐 하얗게 번쩍 (0.07초)', assets: [['rock', 'flash']] },
  { id: 'screenFlash', group: '타격감', label: '화면 번쩍임', file: 'effects/screen-flash.js', api: 'createScreenFlash({ width, height })',
    desc: '부서질 때 화면 전체가 밝게 번쩍 (0.18초)', assets: [] },
  { id: 'impactGlow', group: '타격감', label: '타격 스파크', file: 'effects/impact-glow.js', api: 'createImpactGlow()',
    desc: '타격 시 곡괭이 끝에 잠깐 켜지는 빛 (원 2겹, 0.14초)', assets: [] },
  { id: 'squashStretch', group: '타격감', label: '찌그러짐', file: 'effects/squash-stretch.js', api: 'createSquashStretch({ amount })',
    desc: '맞은 돌이 납작하게 눌렸다가 위로 살짝 늘어나며 돌아옴 (스쿼시 앤 스트레치, 0.32초)', assets: [] },
  { id: 'minerRecoil', group: '타격감', label: '광부 반동', file: 'effects/miner-recoil.js', api: 'createMinerRecoil({ distance })',
    desc: '때리는 순간 광부가 뒤로 2px 밀렸다가 천천히 돌아옴 (넉백·리코일)', assets: [] },
  { id: 'traumaShake', group: '타격감', label: '트라우마 흔들림', file: 'effects/trauma-shake.js', api: 'createTraumaShake({ maxOffset })',
    desc: '타격마다 트라우마(0~1)를 쌓고, 흔들림 = 최대 폭 × 트라우마². 연속 타격이 쌓여 점점 크게 흔들림', assets: [] },
  { id: 'zoomPunch', group: '타격감', label: '줌 펀치', file: 'effects/zoom-punch.js', api: 'createZoomPunch({ amount })',
    desc: '부서질 때 화면이 타격점 쪽으로 6% 확 당겨졌다가 돌아옴 (0.22초)', assets: [] },
  { id: 'afterimage', group: '타격감', label: '휘두르기 잔상', file: 'effects/afterimage.js', api: 'createAfterimage({ every, life })',
    desc: '내려치는 동안 광부의 지난 모습을 35ms마다 남기고 0.15초에 걸쳐 흐려짐. 원본 텍스처를 빌려 씀', assets: [] },

  // ---------- 파티클 ----------
  { id: 'sparks', group: '파티클', label: '불꽃', file: 'effects/sparks.js', api: 'emitSparks(pool, x, y, { count })',
    desc: '타격점에서 튀는 밝은 불꽃. 중력 없이 날아가며 금방 사라짐', assets: [['fx', 'sparks']] },
  { id: 'rockChips', group: '파티클', label: '파편', file: 'effects/rock-chips.js', api: 'emitRockChips(pool, x, y, opts)',
    desc: '작은 돌 조각이 튀어 바닥에 한 번 튕김', assets: [['fx', 'chips']] },
  { id: 'impactRing', group: '파티클', label: '충격파', file: 'effects/impact-ring.js', api: 'emitImpactRing(pool, x, y)',
    desc: '타격점에서 퍼지는 고리 (3프레임, 0.18초)', assets: [['fx', 'ring']] },
  { id: 'dustPuff', group: '파티클', label: '타격 먼지', file: 'effects/dust-puff.js', api: 'emitDustPuff(pool, x, y, { count, spread })',
    desc: '타격·부서짐·새 돌 때 바닥에서 피어오르는 먼지', assets: [['fx', 'dust']] },
  { id: 'rockShards', group: '파티클', label: '큰 조각', file: 'effects/rock-shards.js', api: 'emitRockShards(pool, x, y, { count })',
    desc: '부서질 때 튀는 큰 돌 조각. 바닥에서 두 번 튕김', assets: [['fx', 'shards']] },
  { id: 'goldNugget', group: '파티클', label: '금파편', file: 'effects/gold-nugget.js', api: 'emitGoldNugget(pool, x, y)',
    desc: '부서질 때 굴러 나와 바닥에서 반짝이는 금덩이. 튕길 때 소리를 붙일 수 있음', assets: [['fx', 'nugget']] },
  { id: 'ceilingDebris', group: '파티클', label: '천장 돌가루', file: 'effects/ceiling-debris.js', api: 'emitCeilingDebris(pool, opts)',
    desc: '타격에 흔들려 천장에서 떨어지는 돌가루·옅은 먼지·잔돌', assets: [['fx', 'grit'], ['fx', 'dust'], ['fx', 'chips']] },

  // ---------- UI 피드백 ----------
  { id: 'floatingText', group: 'UI 피드백', label: '떠오르는 숫자', file: 'effects/floating-text.js', api: 'createFloatingText()',
    desc: "얻은 양을 그 자리에서 '+1'처럼 띄움. 톡 올라갔다 멈추고 흐려짐. 3×5 픽셀 글꼴(core/pixel-font.js)", assets: [] },
  { id: 'goldCounter', group: 'UI 피드백', label: '금 카운터', file: 'effects/gold-counter.js', api: 'createGoldCounter({ icon, x, y })',
    desc: '화면 구석 금 개수. 숫자가 1씩 올라가고(트윈) 오를 때마다 아이콘·숫자가 톡 커짐', assets: [['fx', 'nugget']] },

  // ---------- 분위기 ----------
  { id: 'lanternGlow', group: '분위기', label: '랜턴 빛', file: 'effects/lantern-glow.js', api: 'createLanternGlow({ x, y })',
    desc: '깜빡이는 랜턴 빛 (원 3겹을 함께 키우고 줄임)', assets: [] },
  { id: 'helmetLamp', group: '분위기', label: '헬멧 램프', file: 'effects/helmet-lamp.js', api: 'createHelmetLamp()',
    desc: '광부 시선을 따라가는 헬멧 램프 빛줄기와 렌즈 빛', assets: [] },
  { id: 'floatingMotes', group: '분위기', label: '떠다니는 먼지', file: 'effects/floating-motes.js', api: 'createFloatingMotes({ texture, area, light })',
    desc: '공중을 천천히 떠다니는 먼지 알갱이. 랜턴에 가까울수록 밝음', assets: [['fx', 'mote']] },

  // ---------- 전환 ----------
  { id: 'respawnFade', group: '전환', label: '광석 페이드', file: 'effects/respawn-fade.js', api: 'respawnFadeAt(ms)',
    desc: '잔해가 서서히 사라지고 새 돌이 서서히 나타남. 끄면 한 번에 바뀜', assets: [] },
  { id: 'popIn', group: '전환', label: '튀어나오기', file: 'effects/pop-in.js', api: 'popInAt(ms)',
    desc: '새 돌이 0에서 커지며 목표 크기를 살짝 넘었다 돌아옴 (ease-out-back, 0.36초)', assets: [] },
];

// 조합 장면에서 켜고 끄는 효과 (스프라이트 애니메이션은 항상 보임)
export const EFFECT_IDS = CATALOG.filter((c) => c.group !== '스프라이트').map((c) => c.id);

export const findItem = (id) => CATALOG.find((c) => c.id === id);
