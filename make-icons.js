// 아이콘 PNG 생성 (외부 라이브러리 없음)
const zlib = require('zlib'), fs = require('fs');
function crc(buf){let c,t=crc.t||(crc.t=[...Array(256)].map((_,n)=>{c=n;for(let k=0;k<8;k++)c=c&1?0xEDB88320^(c>>>1):c>>>1;return c>>>0}));c=~0;for(const b of buf)c=t[(c^b)&255]^(c>>>8);return(~c)>>>0}
function chunk(type,data){const len=Buffer.alloc(4);len.writeUInt32BE(data.length);const td=Buffer.concat([Buffer.from(type),data]);const cr=Buffer.alloc(4);cr.writeUInt32BE(crc(td));return Buffer.concat([len,td,cr])}
function png(N,scale,round){const px=Buffer.alloc(N*N*4);
 const inEl=(x,y,cx,cy,rx,ry)=>((x-cx)/rx)**2+((y-cy)/ry)**2<=1;
 for(let y=0;y<N;y++)for(let x=0;x<N;x++){const u=(x/N-.5)/scale+.5,v=(y/N-.5)/scale+.5;let c=[232,121,90,255];
  if(round){const r=.22,dx=Math.max(Math.abs(x/N-.5)-(.5-r),0),dy=Math.max(Math.abs(y/N-.5)-(.5-r),0);if(dx*dx+dy*dy>r*r)c=[0,0,0,0]}
  if(c[3]){ if(inEl(u,v,.56,.22,.07,.1)||inEl(u,v,.42,.25,.09,.055))c=[125,190,110,255];
   if(inEl(u,v,.5,.58,.34,.29))c=[255,233,214,255];
   if(inEl(u,v,.3,.62,.055,.035)||inEl(u,v,.7,.62,.055,.035))c=[247,183,163,255];
   if(inEl(u,v,.39,.52,.035,.035)||inEl(u,v,.61,.52,.035,.035))c=[43,42,40,255];
   if(inEl(u,v,.5,.63,.06,.045)&&v>.63)c=[43,42,40,255]; }
  px.set(c,(y*N+x)*4)}
 const raw=Buffer.alloc((N*4+1)*N);for(let y=0;y<N;y++){raw[y*(N*4+1)]=0;px.copy(raw,y*(N*4+1)+1,y*N*4,(y+1)*N*4)}
 const ihdr=Buffer.alloc(13);ihdr.writeUInt32BE(N,0);ihdr.writeUInt32BE(N,4);ihdr[8]=8;ihdr[9]=6;
 return Buffer.concat([Buffer.from([137,80,78,71,13,10,26,10]),chunk('IHDR',ihdr),chunk('IDAT',zlib.deflateSync(raw)),chunk('IEND',Buffer.alloc(0))])}
fs.writeFileSync('icon-192.png',png(192,1,true));fs.writeFileSync('icon-512.png',png(512,1,true));fs.writeFileSync('icon-maskable.png',png(512,.72,false));
