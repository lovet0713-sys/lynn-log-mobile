# Lynn Log Mobile

하루를 기록하고 저녁에 돌아보는 개인용 모바일 웹앱(시제품 0.1).

- 음성·타이핑·사진으로 빠르게 기록하고, 말한 내용에서 사용 시간을 읽는다.
- 엔진(DE/TE/BE/SE/LE/RE)별 정리, 할 일과 진행률, 저녁 회고, 주간·월간 통계.
- 하루 기록을 YAML이 붙은 Markdown으로 내보낸다.
- 기록은 기기 안(IndexedDB)에만 저장된다. 서버로 보내지 않는다.

2026-12-07부터 Lynn Log MVP는 이 모바일 앱으로 개발한다. 이전 Streamlit 시제품은 동결했다.

빌드 과정 없음. `index.html`, `manifest.json`, `sw.js`, 아이콘이 전부다. 아이콘은 `node make-icons.js`로 다시 만든다.
