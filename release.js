// 버전 올리기: node release.js <버전> "<바뀐 점>" ["<바뀐 점 2>" ...]
// 버전 표기(version.json, index.html, sw.js)와 CHANGELOG를 고치고, 커밋·태그·푸시까지 한다. main 브랜치에서 실행한다.
// 마지막에 GitHub Actions의 Release 작업을 실행해 릴리스와 APK를 만든다.
const fs = require('fs'), { execFileSync } = require('child_process');
const [version, ...notes] = process.argv.slice(2);
if (!/^\d+\.\d+\.\d+$/.test(version || '') || !notes.length) { console.error('사용법: node release.js 0.2.1 "바뀐 점"'); process.exit(1); }
const git = (...a) => execFileSync('git', a, { stdio: 'inherit' });
if (execFileSync('git', ['tag', '-l', 'v' + version]).toString().trim()) { console.error('이미 있는 버전입니다.'); process.exit(1); }
const cur = JSON.parse(fs.readFileSync('version.json', 'utf8'));
fs.writeFileSync('version.json', JSON.stringify({ version, code: cur.code + 1 }) + '\n');
const sub = (file, re, to) => { const s = fs.readFileSync(file, 'utf8'); if (!re.test(s)) throw new Error(file + ': 버전 표기를 찾지 못했습니다.'); fs.writeFileSync(file, s.replace(re, to)); };
sub('index.html', /const APP_VERSION='[^']*'/, `const APP_VERSION='${version}'`);
sub('sw.js', /const CACHE = '[^']*'/, `const CACHE = 'lynnlog-v${version}'`);
const d = new Date(), day = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const log = fs.existsSync('CHANGELOG.md') ? fs.readFileSync('CHANGELOG.md', 'utf8').replace(/^# .*\n+/, '') : '';
fs.writeFileSync('CHANGELOG.md', `# 바뀐 내역\n\n## v${version} (${day})\n\n${notes.map(n => '- ' + n).join('\n')}\n\n${log}`);
git('add', '-A');
git('-c', 'user.name=lovet0713-sys', '-c', 'user.email=292686745+lovet0713-sys@users.noreply.github.com', 'commit', '-q', '-m', `v${version}: ${notes[0]}\n\nCo-Authored-By: Claude Fable 5.2 <noreply@anthropic.com>`);
git('tag', 'v' + version);
git('push', '-q', 'origin', 'main');
try { git('push', '-q', 'origin', 'v' + version); } catch (e) { console.error('태그를 직접 올리지 못했습니다. 릴리스 작업이 태그를 만듭니다.'); }
const sha = execFileSync('git', ['rev-parse', 'HEAD']).toString().trim();
// 릴리스와 APK 빌드 시작. 태그가 없으면 작업이 sha 커밋에 태그를 만든다
execFileSync('gh', ['api', '-X', 'POST', 'repos/lovet0713-sys/lynn-log-mobile/actions/workflows/release.yml/dispatches', '-f', 'ref=main', '-f', 'inputs[tag]=v' + version, '-f', 'inputs[sha]=' + sha], { stdio: 'inherit' });
console.log('v' + version + ' 올림');
