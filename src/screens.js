// 儀表畫面：同一套繪圖函式同時供 3D 場景螢幕與面板使用
import { FONT } from './core.js';
import { COINS, KNOWN, WIN } from './data.js';
import { CAP } from './kinematics.js';
const C={bg:'#0e2226',ink:'#e9f3ee',dim:'#8fb0ac',line:'#2a4a4d',lf:'#5fd0ff',hf:'#c79bff',ok:'#59e08d',no:'#ff7a62',gold:'#f2c14e'};
const T=(x,s,px,py,size,col=C.ink,al='left',w=700)=>{ x.font=`${w} ${size}px ${FONT}`; x.fillStyle=col; x.textAlign=al; x.textBaseline='middle'; x.fillText(s,px,py); };
const bg=(x,w,h)=>{ x.fillStyle=C.bg; x.fillRect(0,0,w,h); };
export function drawScope(x,w,h,run,t){ bg(x,w,h); const u=w/640, L=20*u,R=w-20*u,top=62*u,bot=h-46*u,mid=(top+bot)/2; T(x,'感測波形',L,30*u,27*u); 
  x.strokeStyle=C.line; x.lineWidth=1.5*u; for(let i=0;i<=10;i++){ const p=L+(R-L)*i/10; x.beginPath(); x.moveTo(p,top); x.lineTo(p,bot); x.stroke(); } for(let i=0;i<=4;i++){ const p=top+(bot-top)*i/4; x.beginPath(); x.moveTo(L,p); x.lineTo(R,p); x.stroke(); }
  T(x,'光束',R-245*u,30*u,22*u,C.gold); T(x,'低頻',R-165*u,30*u,22*u,C.lf); T(x,'高頻',R-85*u,30*u,22*u,C.hf);
  if(!run){ T(x,'等待投幣',w/2,mid,34*u,C.dim,'center'); return; }
  const a=run.mk.roll, b=run.mk.rollEnd+.02, X=q=>L+(R-L)*(q-a)/(b-a), te=Math.min(t,b);
  const plot=(f,col,sc,off)=>{ x.strokeStyle=col; x.lineWidth=4.5*u; x.lineJoin='round'; x.beginPath(); for(let i=0;i<=160;i++){ const q=a+(b-a)*i/160; if(q>te) break; const y=off-f(q)*sc; i?x.lineTo(X(q),y):x.moveTo(X(q),y); } x.stroke(); };
  const H=bot-top; plot(q=>(run.beamA(q)?1:0),C.gold,H*.13,top+H*.17); plot(q=>(run.beamB(q)?1:0),C.gold,H*.13,top+H*.34); plot(run.lf,C.lf,H*.55/85,top+H*.93); plot(run.hf,C.hf,H*.55/85,top+H*.93);
  if(t>a&&t<b){ x.fillStyle='rgba(255,255,255,.5)'; x.fillRect(X(t)-u,top,2*u,H); }
  T(x,`真實時間 ${(Math.min(t,run.T)*1000).toFixed(0)} 毫秒`,L,h-20*u,22*u,C.dim); if(t>run.mk.gateB0) T(x,`速度 ${run.speed.toFixed(2)} m/s`,R,h-20*u,22*u,C.gold,'right'); }
export function drawMCU(x,w,h,run,t){ bg(x,w,h); const u=w/640; T(x,'處理器判定',20*u,30*u,27*u); const done=run&&t>=run.mk.decide;
  const rows=[['直徑','d',18,30,run&&t>run.mk.gateB1,'mm',C.gold],['低頻','lf',-40,90,run&&t>run.mk.lf1,'',C.lf],['高頻','hf',-10,75,run&&t>run.mk.hf+.02,'',C.hf]]; const L=100*u,R=w-110*u;
  rows.forEach(([n,k,lo,hi,on,un,col],i)=>{ const y=(100+i*88)*u, X=v=>L+(R-L)*(v-lo)/(hi-lo); T(x,n,20*u,y,25*u,col); x.fillStyle=C.line; x.fillRect(L,y-13*u,R-L,26*u);
    KNOWN.forEach(id=>{ const c=COINS[id], me=done&&run.res.id===id; x.fillStyle=me?C.ok:'#4f7f7b'; const a=X(c[k]-WIN[k]),b=X(c[k]+WIN[k]); x.fillRect(a,y-13*u,b-a,26*u); T(x,c.face,(a+b)/2,y+(k==='d'?29:(id==='c10'||id==='c50')?29:29)*u,18*u,me?C.ok:C.dim,'center'); });
    if(on){ const v=run.m[k],p=X(Math.max(lo,Math.min(hi,v))); x.fillStyle='#fff'; x.beginPath(); x.moveTo(p,y-6*u); x.lineTo(p-9*u,y-27*u); x.lineTo(p+9*u,y-27*u); x.fill(); x.fillRect(p-1.5*u,y-13*u,3*u,26*u); T(x,v.toFixed(1)+(un?' '+un:''),w-14*u,y,23*u,C.ink,'right'); } else T(x,'— —',w-14*u,y,23*u,C.dim,'right'); });
  const y=h-34*u; if(done){ x.fillStyle=run.res.ok?'#1d5a3a':'#6a2a20'; x.fillRect(0,h-68*u,w,68*u); T(x,run.res.ok?`接受 ${run.c.name}`:'退幣',20*u,y,31*u,run.res.ok?C.ok:'#ffb3a3',undefined,900); let s=22*u; x.font=`700 ${s}px ${FONT}`; while(x.measureText(run.res.why).width>w*.6&&s>12*u){ s-=u; x.font=`700 ${s}px ${FONT}`; } T(x,run.res.why,w-20*u,y,s,C.ink,'right'); } else T(x,run?'量測中，尚未判定':'等待投幣',20*u,y,24*u,C.dim); }
export function drawTubes(x,w,h,S){ bg(x,w,h); const u=w/640; T(x,'幣管庫存與帳務',20*u,30*u,27*u); const top=64*u,bot=h-92*u;
  ['c1','c5','c10'].forEach((id,i)=>{ const px=(40+i*95)*u,n=S.stock[id],H=bot-top; x.strokeStyle=C.dim; x.lineWidth=2*u; x.strokeRect(px,top,58*u,H); const low=n<5; x.fillStyle=low?C.no:'#'+COINS[id].col.toString(16); for(let k=0;k<n;k++) x.fillRect(px+4*u,bot-(k+1)*H/CAP+1*u,50*u,H/CAP-2*u); T(x,`${n} 枚`,px+29*u,bot+20*u,22*u,low?C.no:C.ink,'center'); T(x,COINS[id].name,px+29*u,bot+48*u,21*u,C.dim,'center'); });
  const rows=[['目前金額',`${S.credit} 元`,C.gold],['錢箱',`${S.cashN} 枚　${S.cashV} 元`],['收下',`${S.okN} 枚`,C.ok],['退回',`${S.noN} 枚`,C.no],['已售出',`${S.sold} 件`]]; rows.forEach(([a,b,c],i)=>{ const y=(88+i*50)*u; T(x,a,345*u,y,23*u,C.dim); T(x,b,w-18*u,y,25*u,c||C.ink,'right'); }); }
const STEPS=[['投入','start'],['緩衝','anvil'],['測直徑','gateA0'],['低頻','lf0'],['高頻','hf0'],['判定','decide'],['閘門','flap'],['完成','end']];
export function drawFlow(x,w,h,run,t){ bg(x,w,h); const u=w/640; T(x,'流程進度',20*u,30*u,27*u); let cur=-1; if(run) STEPS.forEach(([,k],i)=>{ if(t>=run.mk[k]-1e-6) cur=i; });
  STEPS.forEach(([n],i)=>{ const c=i%4,r=Math.floor(i/4),px=(88+c*155)*u,py=(120+r*130)*u,on=i<=cur; if(c<3){ x.fillStyle=i<cur?C.ok:C.line; x.fillRect(px+34*u,py-2*u,87*u,4*u); } x.fillStyle=i===cur?C.gold:on?C.ok:C.line; x.beginPath(); x.arc(px,py,30*u,0,7); x.fill(); T(x,String(i+1),px,py+u,27*u,on?'#0e2226':C.dim,'center',900); T(x,n,px,py+52*u,23*u,on?C.ink:C.dim,'center'); });
  if(run) T(x,`${run.c.name}　直徑 ${run.c.d} mm　重量 ${run.c.w} g`,20*u,h-26*u,22*u,C.dim); }
export function drawLed(x,w,h,a,b,col='#ffb648'){ x.fillStyle='#14100c'; x.fillRect(0,0,w,h); T(x,a,w/2,h*.34,h*.3,col,'center',900); T(x,b,w/2,h*.74,h*.24,'#ffe9c0','center'); }
