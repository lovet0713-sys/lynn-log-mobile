# Lynn Log Mobile

하루를 기록하고 저녁에 돌아보는 개인용 모바일 웹앱(시제품 0.1).

- 음성·타이핑·사진으로 빠르게 기록하고, 말한 내용에서 사용 시간을 읽는다.
- 엔진(DE/TE/BE/SE/LE/RE)별 정리, 할 일과 진행률, 저녁 회고, 주간·월간 통계.
- 하루 기록을 YAML이 붙은 Markdown으로 내보낸다.
- 기록은 기기 안(IndexedDB)에 저장된다. 설정에서 내 서버 주소와 열쇠를 넣으면 기록이 바뀔 때마다 사본을 그 서버로 올린다(올리기만 하고 받아 오지 않는다. 사진과 API 키는 보내지 않는다). 넣지 않으면 기기 밖으로 나가지 않는다.
- 설정에서 Claude API 키를 넣으면 말한 내용을 AI가 엔진·시간대별로 나누고 애매한 점을 되묻는다. 이때 이번 발화, 지금 시각, 열린 할 일, 오늘 기록이 Anthropic API로 전송된다. 키는 기기 안에만 저장되며 코드와 백업 파일에 들어가지 않는다. 키가 없거나 연결이 안 되면 기기 안의 규칙으로 정리한다.
- 하루의 경계는 새벽 4시다.

2026-12-07부터 Lynn Log MVP는 이 모바일 앱으로 개발한다. 이전 Streamlit 시제품은 동결했다.

빌드 과정 없음. `index.html`, `manifest.json`, `sw.js`, 아이콘이 전부다. 아이콘은 `art/evening.webp`(점토 달밤 그림)에서 오려 만들며, `node make-icons.js`로 다시 만든다(Playwright 필요).

## 버전 관리

- 버전은 `version.json`이 기준이다. 앱 화면(설정 탭 아래), 서비스워커 캐시 이름, APK 버전이 모두 여기서 나온다.
- 버전을 올릴 때: `node release.js 0.2.1 "바뀐 점"` — 표기와 `CHANGELOG.md`를 고치고 커밋·태그·푸시한다.
- 스크립트가 마지막에 GitHub Actions의 Release 작업을 실행해 릴리스를 만들고 APK를 붙인다(`.github/workflows/release.yml`).
- 숫자 규칙: 고침은 끝자리(0.2.0 → 0.2.1), 기능 추가는 가운데(0.2.0 → 0.3.0), 정식판은 1.0.0.

## 수신 서버 (보기 전용 사본)

`server/lynnlog-sync.js`는 앱이 올린 기록 사본을 받아 두는 작은 서버다. 설치할 것 없이 `node server/lynnlog-sync.js`로 띄운다(기본 `127.0.0.1:8787`). 처음 실행하면 열쇠를 만들어 `server/data/token.txt`에 적는다.

- `PUT /state` 앱이 올림, `GET /state` 대시보드가 읽음(둘 다 `Authorization: Bearer <열쇠>`), `GET /health` 마지막으로 받은 시각.
- 받은 사본은 `server/data/state.json`, 하루 하나씩 30일치를 `server/data/snapshots/`에 둔다. 이 폴더는 저장소에 올리지 않는다.
- 앱은 https 주소에서 열리므로 서버도 https로 닿아야 한다(예: `tailscale serve 8787`).

## APK

`android/`는 웹앱을 주소창 없이 여는 얇은 껍데기다. 화면과 기능은 웹에서 불러오므로 웹을 고치면 APK를 다시 깔지 않아도 반영된다.
