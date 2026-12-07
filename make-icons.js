// 아이콘 PNG 생성 (외부 라이브러리 없음): 한지를 오려 붙인 달밤 — 달, 겹친 산, 호수, 종이배
const zlib = require('zlib'), fs = require('fs');
function crc(buf){let c,t=crc.t||(crc.t=[...Array(256)].map((_,n)=>{c=n;for(let k=0;k<8;k++)c=c&1?0xEDB88320^(c>>>1):c>>>1;return c>>>0}));c=~0;for(const b of buf)c=t[(c^b)&255]^(c>>>8);return(~c)>>>0}
function chunk(type,data){const len=Buffer.alloc(4);len.writeUInt32BE(data.length);const td=Buffer.concat([Buffer.from(type),data]);const cr=Buffer.alloc(4);cr.writeUInt32BE(crc(td));return Buffer.concat([len,td,cr])}
const hex=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
const mix=(a,b,t)=>{t=Math.max(0,Math.min(1,t));return a.map((x,i)=>x+(b[i]-x)*t)};
const C={sky1:hex('#A892C8'),sky2:hex('#D2BEE1'),moon1:hex('#FFEFD6'),moon2:hex('#F2B98A'),m1:hex('#A796C9'),m2:hex('#8777B6'),hill:hex('#2F4A54'),water:hex('#453E80'),water2:hex('#383270'),glint:hex('#F4E0C4'),boat1:hex('#FBF4E8'),boat2:hex('#E3D4BF'),hull:hex('#F6ECDD')};
const inEl=(x,y,cx,cy,rx,ry)=>((x-cx)/rx)**2+((y-cy)/ry)**2<=1;
const tri=(x,y,a,b,c)=>{const s=(p,q,r)=>(p[0]-r[0])*(q[1]-r[1])-(q[0]-r[0])*(p[1]-r[1]),d1=s([x,y],a,b),d2=s([x,y],b,c),d3=s([x,y],c,a);return!((d1<0||d2<0||d3<0)&&(d1>0||d2>0||d3>0))};
// 한 점의 색. u,v는 0~1 (바깥으로 나가도 하늘과 물이 이어진다)
function scene(u,v){
 let c=mix(C.sky1,C.sky2,v/.66);
 const md=Math.hypot(u-.63,v-.34)/.175;
 if(md<=1.22&&md>1)c=mix(c,C.moon1,.28*(1.22-md)/.22);            // 달무리
 if(md<=1)c=mix(C.moon1,C.moon2,Math.hypot(u-.57,v-.28)/.26);      // 달
 const y1=.585-.065*Math.sin(u*7.2+1.1)-.035*Math.sin(u*13+2.3);   // 먼 산
 if(v>y1)c=mix(mix(C.m1,[255,255,255],.10),C.m1,(v-y1)/.03);
 const y2=.665-.055*Math.sin(u*5.1+3.4)-.028*Math.sin(u*11.5+.4);  // 가까운 산
 if(v>y2)c=mix(mix(C.m2,[255,255,255],.10),C.m2,(v-y2)/.03);
 const y3=.775-.115*Math.exp(-(((u-.06)/.24)**2));                 // 왼쪽 솔숲 언덕
 if(v>y3)c=C.hill;
 if(v>.745){c=mix(C.water,C.water2,(v-.745)/.3);                   // 호수와 달빛
  for(let k=0;k<4;k++)if(inEl(u,v,.63+.012*(k%2?1:-1),.795+.05*k,.085+.03*k,.0085))c=C.glint}
 if(v>=.845&&v<=.895&&u>=.215+(v-.845)*.7&&u<=.415-(v-.845)*.7)c=C.hull;   // 종이배
 if(tri(u,v,[.315,.715],[.235,.84],[.315,.84]))c=C.boat1;
 if(tri(u,v,[.315,.715],[.315,.84],[.385,.84]))c=C.boat2;
 return c}
const grain=(x,y)=>{let h=(x*374761393+y*668265263)>>>0;h=((h^(h>>>13))*1274126177)>>>0;return((h&255)/255-.5)*7}; // 종이 결
function png(N,scale,round){const px=Buffer.alloc(N*N*4),S=3;
 for(let y=0;y<N;y++)for(let x=0;x<N;x++){let r=0,g=0,b=0,a=0;
  for(let j=0;j<S;j++)for(let i=0;i<S;i++){const fx=(x+(i+.5)/S)/N,fy=(y+(j+.5)/S)/N;let ok=1;
   if(round){const rr=.22,dx=Math.max(Math.abs(fx-.5)-(.5-rr),0),dy=Math.max(Math.abs(fy-.5)-(.5-rr),0);if(dx*dx+dy*dy>rr*rr)ok=0}
   if(ok){const c=scene((fx-.5)/scale+.5,(fy-.5)/scale+.5);r+=c[0];g+=c[1];b+=c[2];a++}}
  const n=grain(x,y),o=(y*N+x)*4;if(a){px[o]=Math.max(0,Math.min(255,r/a+n));px[o+1]=Math.max(0,Math.min(255,g/a+n));px[o+2]=Math.max(0,Math.min(255,b/a+n))}px[o+3]=Math.round(255*a/(S*S))}
 const raw=Buffer.alloc((N*4+1)*N);for(let y=0;y<N;y++){raw[y*(N*4+1)]=0;px.copy(raw,y*(N*4+1)+1,y*N*4,(y+1)*N*4)}
 const ihdr=Buffer.alloc(13);ihdr.writeUInt32BE(N,0);ihdr.writeUInt32BE(N,4);ihdr[8]=8;ihdr[9]=6;
 return Buffer.concat([Buffer.from([137,80,78,71,13,10,26,10]),chunk('IHDR',ihdr),chunk('IDAT',zlib.deflateSync(raw)),chunk('IEND',Buffer.alloc(0))])}
fs.writeFileSync('icon-192.png',png(192,1,true));fs.writeFileSync('icon-512.png',png(512,1,true));fs.writeFileSync('icon-maskable.png',png(512,.72,false));
fs.writeFileSync('android/app/src/main/res/mipmap-xxxhdpi/ic_launcher.png',png(192,1,true)); // 설치형(APK) 아이콘
