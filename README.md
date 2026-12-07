# Lynn Log Mobile

하루를 기록하고 저녁에 돌아보는 개인용 모바일 웹앱(시제품 0.1).

- 음성·타이핑·사진으로 빠르게 기록하고, 말한 내용에서 사용 시간을 읽는다.
- 엔진(DE/TE/BE/SE/LE/RE)별 정리, 할 일과 진행률, 저녁 회고, 주간·월간 통계.
- 하루 기록을 YAML이 붙은 Markdown으로 내보낸다.
- 기록은 기기 안(IndexedDB)에만 저장된다. 서버로 보내지 않는다.

2026-12-07부터 Lynn Log MVP는 이 모바일 앱으로 개발한다. 이전 Streamlit 시제품은 동결했다.

빌드 과정 없음. `index.html`, `manifest.json`, `sw.js`, 아이콘이 전부다. 아이콘은 `node make-icons.js`로 다시 만든다.

## 버전 관리

- 버전은 `version.json`이 기준이다. 앱 화면(설정 탭 아래), 서비스워커 캐시 이름, APK 버전이 모두 여기서 나온다.
- 버전을 올릴 때: `node release.js 0.2.1 "바뀐 점"` — 표기와 `CHANGELOG.md`를 고치고 커밋·태그·푸시한다.
- 스크립트가 마지막에 GitHub Actions의 Release 작업을 실행해 릴리스를 만들고 APK를 붙인다(`.github/workflows/release.yml`).
- 숫자 규칙: 고침은 끝자리(0.2.0 → 0.2.1), 기능 추가는 가운데(0.2.0 → 0.3.0), 정식판은 1.0.0.

## APK

`android/`는 웹앱을 주소창 없이 여는 얇은 껍데기다. 화면과 기능은 웹에서 불러오므로 웹을 고치면 APK를 다시 깔지 않아도 반영된다.
