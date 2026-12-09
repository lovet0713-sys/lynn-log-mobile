// 아이콘 PNG 생성: art/moonlit-clay.webp(점토 달밤 그림, 913×628)에서 달·산·달빛 물길 부분을 오려 낸다.
// 실행: node make-icons.js  (Playwright의 Chromium으로 그림을 오리고 크기를 맞춘다)
const { chromium } = require('playwright'), path = require('path'), fs = require('fs');
const SRC = 'art/moonlit-clay.webp', W = 913;
const ICON = { x: 245, y: 150, s: 360 };      // 일반 아이콘: 달 중심으로 가깝게
const MASK = { x: 160, y: 105, s: 480 };      // 마스크형: 가장자리가 잘려도 달이 남도록 넓게
const data = 'data:image/webp;base64,' + fs.readFileSync(path.join(__dirname, SRC)).toString('base64');
(async () => {
  const b = await chromium.launch(), p = await b.newPage();
  async function make(file, N, c, round) {
    const k = N / c.s;
    await p.setViewportSize({ width: N, height: N });
    await p.setContent(`<body style="margin:0;background:transparent"><div style="width:${N}px;height:${N}px;overflow:hidden;position:relative;border-radius:${round ? '22%' : '0'}"><img src="${data}" style="position:absolute;left:${-c.x * k}px;top:${-c.y * k}px;width:${W * k}px"></div></body>`);
    await p.waitForFunction(() => document.images[0].complete && document.images[0].naturalWidth > 0);
    await p.screenshot({ path: path.join(__dirname, file), omitBackground: true });
  }
  await make('icon-192.png', 192, ICON, true);
  await make('icon-512.png', 512, ICON, true);
  await make('icon-maskable.png', 512, MASK, false);
  await make('android/app/src/main/res/mipmap-xxxhdpi/ic_launcher.png', 192, ICON, true); // 설치형(APK) 아이콘
  await b.close();
})();
