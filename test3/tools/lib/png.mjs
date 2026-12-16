// [도구 라이브러리] 아주 작은 PNG 저장기 (8비트 RGBA, 필터 없음, node:zlib로 압축)
// sheet.mjs가 스프라이트 시트를 PNG 파일로 저장할 때 사용
import { deflateSync, crc32 } from 'node:zlib';

// PNG 청크 하나 만들기: [길이 4바이트][종류 4글자][데이터][CRC 4바이트]
function chunk(type, data) {
  const len = Buffer.alloc(4); len.writeUInt32BE(data.length);
  const td = Buffer.concat([Buffer.from(type, 'ascii'), data]);
  const crc = Buffer.alloc(4); crc.writeUInt32BE(crc32(td) >>> 0);
  return Buffer.concat([len, td, crc]);
}

// 그림 { w, h, d: RGBA 바이트 } -> PNG 파일 바이트
export function encodePng(img) {
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(img.w, 0); ihdr.writeUInt32BE(img.h, 4);
  ihdr[8] = 8; ihdr[9] = 6; ihdr[10] = 0; ihdr[11] = 0; ihdr[12] = 0; // 크기, 8비트 RGBA
  // 줄마다 맨 앞에 필터 종류 바이트(0 = 없음)를 붙여 픽셀을 한 덩어리로 모음
  const raw = Buffer.alloc((img.w * 4 + 1) * img.h);
  for (let y = 0; y < img.h; y++) {
    raw[y * (img.w * 4 + 1)] = 0;
    Buffer.from(img.d.buffer, y * img.w * 4, img.w * 4).copy(raw, y * (img.w * 4 + 1) + 1);
  }
  // PNG 서명 + 헤더(IHDR) + 압축된 픽셀(IDAT) + 끝 표시(IEND)
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk('IHDR', ihdr), chunk('IDAT', deflateSync(raw, { level: 9 })), chunk('IEND', Buffer.alloc(0)),
  ]);
}
