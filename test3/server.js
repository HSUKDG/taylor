// [서버] 광부 데모용 정적 파일 서버 (Express)
// - 127.0.0.1(이 PC)에서만 접속 가능, 포트 3083
// - public123/ 안의 모든 파일을 그대로 내려주고, 폴더 주소로 들어가면 파일 목록을 보여줌
// 실행: npm start
import express from 'express';
import serveIndex from 'serve-index';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

// 접속 주소, 포트, 공개 폴더 경로 (이 파일 위치 기준 public123)
const HOST = '127.0.0.1';
const PORT = 3083;
const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), 'public123');

// Express 앱 생성 (응답 헤더에 서버 종류를 드러내지 않음)
const app = express();
app.disable('x-powered-by');

// 1) 요청한 파일이 있으면 그 파일을 보냄 ("/"는 조합 장면 scene.html, 목록은 /index.html)
// 2) 폴더 주소면 파일 목록 페이지를 보여줌 (숨김 파일도 조회 가능)
app.use(express.static(ROOT, { dotfiles: 'allow', fallthrough: true, index: 'scene.html' }));
app.use(serveIndex(ROOT, { icons: true, hidden: true, view: 'details' }));

// 3) 둘 다 아니면 404
app.use((req, res) => res.status(404).type('text/plain').send('Not found'));

// 서버 시작: 127.0.0.1에만 열어서 다른 PC에서는 접속할 수 없음
app.listen(PORT, HOST, () => {
  console.log(`miner demo: http://${HOST}:${PORT}/  (root: ${ROOT})`);
});
