// [애니메이션] 돌 깨짐 단계 (rockBreak)
// 에셋: rock.png / rock.json 의 'stages' 4프레임 (44×34): intact → crack1 → crack2 → rubble(잔해)
//   같은 시트의 'flash' 4프레임은 단계별 흰 실루엣. rockFlash 효과에 flashTextures로 넘김
//   meta: pivot(왼쪽 아래 기준점), contact(곡괭이가 닿는 점), center(돌 가운데),
//         offsetFromMinerPivot(광부 발에서 돌까지 거리: 곡괭이 끝이 돌에 닿게)
// 사용:
//   const rock = createRockBreak(sheets.rock, { x: 154, y: groundY });
//   world.addChild(rock.sprite);
//   타격마다: rock.sprite.gotoAndStop(stage)   // 0~3
import { AnimatedSprite } from '../../vendor/pixi.min.mjs';

// x, y: 기준점(왼쪽 아래) 위치 (장면 좌표)
export function createRockBreak(rockSheet, { x = 0, y = 0 } = {}) {
  const m = rockSheet.data.meta;
  const sprite = new AnimatedSprite(rockSheet.animations.stages, false);
  const { w, h } = rockSheet.data.frames[rockSheet.data.animations.stages[0]].sourceSize;
  sprite.anchor.set(m.pivot.x / w, m.pivot.y / h);
  sprite.position.set(x, y);

  return {
    sprite,
    stageNames: m.stages,                  // ['intact', 'crack1', 'crack2', 'rubble']
    RUBBLE: m.stages.indexOf('rubble'),    // 잔해 단계 번호
    flashTextures: rockSheet.animations.flash,
    // 곡괭이가 닿는 점 (파편·불꽃이 튀는 곳). 흔들림과 상관없이 놓은 자리 기준
    contact: { x: x + m.contact.x, y: y - (m.pivot.y - m.contact.y) },
    // 돌 가운데 (부서질 때 큰 조각·금파편이 나오는 곳)
    center: { x: x + m.center.x, y: y - (m.pivot.y - m.center.y) },
  };
}

// 광부 발 x에서 돌을 놓을 거리 (시트에 적힌 값)
export const rockOffsetFromMiner = (rockSheet) => rockSheet.data.meta.offsetFromMinerPivot.x;
