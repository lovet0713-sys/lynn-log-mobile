// Lynn Log 수신 서버. 휴대폰의 린로그가 올린 기록 사본을 받아 두고, 대시보드가 읽어 가게 한다.
// 실행: node lynnlog-sync.js   (Node 18 이상, 설치할 것 없음)
// 환경 변수: PORT(기본 8787), HOST(기본 127.0.0.1), LYNNLOG_DATA(저장 폴더, 기본 이 파일 옆 data/), LYNNLOG_TOKEN(비밀 열쇠)
// 열쇠를 정하지 않으면 처음 실행할 때 만들어 data/token.txt에 적는다. 이 열쇠를 린로그 설정과 대시보드에 넣는다.
//
//   PUT /state   린로그가 기록 전체를 올린다 (열쇠 필요)
//   GET /state   올라온 기록을 그대로 돌려준다 (열쇠 필요)
//   GET /health  서버가 떠 있는지와 마지막으로 받은 시각 (열쇠 불필요, 기록 내용 없음)
const http = require('http'), fs = require('fs'), path = require('path'), crypto = require('crypto');

const PORT = +process.env.PORT || 8787, HOST = process.env.HOST || '127.0.0.1';
const DIR = process.env.LYNNLOG_DATA || path.join(__dirname, 'data');
const FILE = path.join(DIR, 'state.json'), SNAP = path.join(DIR, 'snapshots');
const MAX = 50 * 1024 * 1024, KEEP_DAYS = 30;
fs.mkdirSync(SNAP, { recursive: true });

let TOKEN = process.env.LYNNLOG_TOKEN;
const tokenFile = path.join(DIR, 'token.txt');
if (!TOKEN) {
  if (fs.existsSync(tokenFile)) TOKEN = fs.readFileSync(tokenFile, 'utf8').trim();
  else { TOKEN = crypto.randomBytes(24).toString('base64url'); fs.writeFileSync(tokenFile, TOKEN + '\n', { mode: 0o600 }); console.log('열쇠를 새로 만들었습니다: ' + tokenFile); }
}
const authed = req => {
  const got = Buffer.from((req.headers.authorization || '').replace(/^Bearer\s+/i, '')), want = Buffer.from(TOKEN);
  return got.length === want.length && crypto.timingSafeEqual(got, want);
};

// 열쇠로만 지키고 쿠키를 쓰지 않으므로 어느 주소의 화면에서 불러도 된다.
const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, PUT, OPTIONS',
  'Access-Control-Allow-Headers': 'Authorization, Content-Type',
  'Access-Control-Allow-Private-Network': 'true', // 공개 주소의 앱이 집 안 서버를 부를 때 브라우저가 묻는다
  'Access-Control-Max-Age': '86400',
  'Cache-Control': 'no-store',
};
const send = (res, code, body) => { res.writeHead(code, { ...CORS, 'Content-Type': 'application/json; charset=utf-8' }); res.end(typeof body === 'string' ? body : JSON.stringify(body)); };
const meta = () => { try { const s = fs.statSync(FILE); return { receivedAt: s.mtime.toISOString(), bytes: s.size }; } catch (e) { return { receivedAt: null, bytes: 0 }; } };

function store(text) {
  const tmp = FILE + '.tmp';
  fs.writeFileSync(tmp, text); fs.renameSync(tmp, FILE); // 쓰다 끊겨도 앞선 사본이 깨지지 않게 한다
  // 하루에 하나씩 사본을 남기고 오래된 것은 지운다
  const d = new Date(), day = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  fs.copyFileSync(FILE, path.join(SNAP, day + '.json'));
  const old = fs.readdirSync(SNAP).filter(f => /^\d{4}-\d\d-\d\d\.json$/.test(f)).sort().slice(0, -KEEP_DAYS);
  for (const f of old) fs.unlinkSync(path.join(SNAP, f));
}

http.createServer((req, res) => {
  const url = req.url.split('?')[0].replace(/\/+$/, '') || '/';
  if (req.method === 'OPTIONS') { res.writeHead(204, CORS); return res.end(); }
  if (req.method === 'GET' && url === '/health') return send(res, 200, { ok: true, ...meta() });
  if (url !== '/state') return send(res, 404, { error: 'not found' });
  if (!authed(req)) return send(res, 401, { error: 'unauthorized' });
  if (req.method === 'GET') {
    if (!fs.existsSync(FILE)) return send(res, 404, { error: 'empty' });
    return send(res, 200, fs.readFileSync(FILE, 'utf8'));
  }
  if (req.method !== 'PUT') return send(res, 405, { error: 'method' });
  const chunks = []; let size = 0, over = false;
  req.on('data', c => { size += c.length; if (size > MAX) { over = true; chunks.length = 0; } else if (!over) chunks.push(c); });
  req.on('end', () => {
    if (over) return send(res, 413, { error: 'too large' });
    const text = Buffer.concat(chunks).toString('utf8');
    let o; try { o = JSON.parse(text); } catch (e) { return send(res, 400, { error: 'json' }); }
    if (!o || !o.state || !Array.isArray(o.state.entries)) return send(res, 400, { error: 'shape' });
    try { store(text); } catch (e) { console.error(e); return send(res, 500, { error: 'store' }); }
    send(res, 200, { ok: true, ...meta() });
  });
  req.on('error', () => {});
}).listen(PORT, HOST, () => console.log(`Lynn Log 수신 서버 http://${HOST}:${PORT}  저장 폴더 ${DIR}`));
