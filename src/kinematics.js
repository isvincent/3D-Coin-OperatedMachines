// 硬幣在投幣器內的運動。單位：毫米、秒。整段路徑由重力、斜角與滾動公式算出，
// 畫面狀態是時間 t 的純函數，因此可以暫停、倒退、逐格觀察。
import { COINS, KNOWN, WIN } from './data.js';
export const G = 9810;
export const R1 = { x0:-70, y0:180, x1:36, y1:150 };            // 量測斜軌
export const R2 = { x0:66, y0:88.4, x1:-66, y1:60 };            // 分幣斜軌
export const FLAP = { x:33, y:124, len:35.8, a:Math.PI/6 };     // 判定閘門
export const TUBE = { c1:28, c5:-8, c10:-44 };
export const SENS = { a:-44, b:-30, lf:-8, hf:14, h:11 };       // 感測器在軌道上的位置、光束高度
export const CAP = 24;
export const TH1 = Math.atan((R1.y0-R1.y1)/(R1.x1-R1.x0));
export const TH2 = Math.atan((R2.y0-R2.y1)/(R2.x0-R2.x1));
export const y1 = x => R1.y0-(x-R1.x0)*Math.tan(TH1);
export const y2 = x => R2.y0-(R2.x0-x)*Math.tan(TH2);
const quad = (v,a,s) => (-v+Math.sqrt(v*v+2*a*s))/a;            // 走完距離 s 需要的時間
const ease = u => u<0?0:u>1?1:u*u*(3-2*u);

export function measure(id, noise=true){
  const c=COINS[id], n=k=>noise?(Math.random()*2-1)*k:0;
  return { d:c.d+n(.1), lf:c.lf+n(1.1), hf:c.hf+n(1.1) };
}
export function classify(m){
  for(const k of KNOWN){ const c=COINS[k];
    if(Math.abs(m.d-c.d)<=WIN.d && Math.abs(m.lf-c.lf)<=WIN.lf && Math.abs(m.hf-c.hf)<=WIN.hf) return {ok:true,id:k,why:`三項都落在「${c.name}」的窗口內`}; }
  const byD=KNOWN.find(k=>Math.abs(m.d-COINS[k].d)<=WIN.d);
  if(Math.abs(m.lf)<3&&Math.abs(m.hf)<3) return {ok:false,why:'線圈沒有反應：不導電，不是金屬'};
  if(m.lf<0) return {ok:false,why:'低頻訊號方向相反：含有鐵磁性材料'};
  if(byD) return {ok:false,why:`直徑符合 ${COINS[byD].name}，但合金訊號不符`};
  return {ok:false,why:`直徑 ${m.d.toFixed(1)} mm 不在任何已登錄的窗口內`};
}

export function buildRun(id, {full=false, stackY=20, noise=true}={}){
  const c=COINS[id], r=c.d/2, m=measure(id,noise), res=classify(m), ok=res.ok;
  const k=c.hole?0.5*(1+(c.hole/r)**2):0.5;                       // 轉動慣量係數，實心圓盤 0.5
  const a1=G*Math.sin(TH1)/(1+k), a2=G*Math.sin(TH2)/(1+k), s=Math.sin(TH1), cs=Math.cos(TH1), s2=Math.sin(TH2), c2=Math.cos(TH2);
  const seg=[], mk={start:0}, ev=[]; let T=0, rot=0;
  const add=(dur,fn)=>{ seg.push({t0:T,t1:T+dur,fn}); T+=dur; };
  // 1 手指放入
  const yTop=258, yRel=214; add(.07,u=>({x:-62,y:yTop+(yRel-yTop)*ease(u/.07),r:0})); mk.fall=T; ev.push([T,'slot']);
  // 2 落到緩衝砧
  const xc0=-62-r*s, yc0=y1(xc0)+r*cs, tf=Math.sqrt(2*(yRel-yc0)/G);
  add(tf,u=>({x:-62,y:yRel-.5*G*u*u,r:0})); mk.anvil=T; ev.push([T,'clink']);
  add(.045,u=>({x:-62,y:yc0+2.6*Math.abs(Math.sin(u/.045*Math.PI*2))*(1-u/.045),r:0})); mk.roll=T;
  // 3 斜軌純滾動 s = v0 t + ½ a t²
  const v0=90, S=(R1.x1-xc0)/cs, tr=quad(v0,a1,S), sAt=u=>v0*u+.5*a1*u*u, tr0=T;
  add(tr,u=>{const q=sAt(u);return{x:-62+q*cs,y:yc0-q*s,r:-q/r,v:v0+a1*u}}); rot=-S/r;
  const tAt=x=>tr0+quad(v0,a1,(x-xc0)/cs), h=SENS.h;
  const sPos=x=>(x-xc0)/cs, chord=2*Math.sqrt(2*r*h-h*h), tS=q=>tr0+quad(v0,a1,Math.max(q,0));
  mk.gateA0=tS(sPos(SENS.a)-chord/2); mk.gateA1=tS(sPos(SENS.a)+chord/2);
  mk.gateB0=tS(sPos(SENS.b)-chord/2); mk.gateB1=tS(sPos(SENS.b)+chord/2);
  mk.lf=tAt(SENS.lf); mk.hf=tAt(SENS.hf);
  mk.lf0=tAt(SENS.lf-22); mk.lf1=tAt(SENS.lf+20); mk.hf0=tAt(SENS.hf-22); mk.hf1=tAt(SENS.hf+21);
  mk.decide=tAt(30); mk.rollEnd=T;
  ev.push([mk.gateA0,'beam'],[mk.gateB0,'beam'],[mk.lf,'coil'],[mk.hf,'coil2'],[mk.decide,ok?'accept':'deny']);
  // 4 離開斜軌、碰到緩衝壁後落下
  const vE=v0+a1*tr, x0=-62+S*cs, yE=yc0-S*s, vx=vE*cs, vy=vE*s, xb=66-r, tb=(xb-x0)/vx;
  const yFall=u=>yE-vy*u-.5*G*u*u; const om=vE/r, r0=rot;
  const timeToY=y=>quad(vy,G,yE-y);
  if(ok){
    const xcL=xb+r*s2, yL=y2(xcL)+r*c2, tl=timeToY(yL);
    ev.push([T+tb,'clink']); mk.flap=T+timeToY(124); mk.credit=T+timeToY(104); ev.push([mk.credit,'credit']);
    add(tl,u=>({x:u<tb?x0+vx*u:xb,y:yFall(u),r:r0-om*Math.min(u,tb)-om*.3*Math.max(0,u-tb)}));
    rot=r0-om*tb-om*.3*(tl-tb); mk.sort=T; ev.push([T,'clink']);
    const toCash=full||!(id in TUBE), xT=toCash?R2.x1-r*s2:TUBE[id], v2=60, S2=(xb-xT)/c2, t2=quad(v2,a2,S2), r1=rot;
    add(t2,u=>{const q=v2*u+.5*a2*u*u;return{x:xb-q*c2,y:yL-q*s2,r:r1+q/r,v:v2+a2*u}}); rot=r1+S2/r; const r2=rot, yD=yL-S2*s2; mk.drop=T;
    if(toCash){
      const v=(v2+a2*t2), xw=-100+r, tw=(xT-xw)/(v*c2), te=quad(v*s2,G,yD+6);
      ev.push([T+tw,'clink']); add(te,u=>({x:u<tw?xT-v*c2*u:xw,y:yD-v*s2*u-.5*G*u*u,r:r2+v/r*Math.min(u,tw)})); mk.end=T; ev.push([T,'cash']);
    } else {
      const te=Math.sqrt(2*(yD-stackY)/G);
      add(te,u=>({x:xT,y:yD-.5*G*u*u,r:r2*(1-ease(u/te)),tilt:ease(u/te/.62)*Math.PI/2})); mk.end=T; ev.push([T,'stack']);
    }
    mk.toCash=toCash;
  } else {
    const sf=.5, cf=Math.cos(FLAP.a), xc=xb-r*sf, yL=FLAP.y-(xc-FLAP.x)*Math.tan(FLAP.a)+r*cf, tl=timeToY(yL);
    ev.push([T+tb,'clink']);
    add(tl,u=>({x:u<tb?x0+vx*u:xb,y:yFall(u),r:r0-om*Math.min(u,tb)})); rot=r0-om*tb; mk.flap=T; ev.push([T,'clink']);
    const S3=(64-xc)/cf, a3=G*.5/(1+k), v3=180, t3=quad(v3,a3,S3), r3=rot, xx=xb, yy=yL;
    add(t3,u=>{const q=v3*u+.5*a3*u*u;return{x:xx+q*cf,y:yy-q*sf,r:r3-q/r,v:v3+a3*u}}); rot=r3-S3/r; const r4=rot;
    const v=v3+a3*t3, xq=xx+S3*cf, yq=yy-S3*sf, xw=98-r, tw=Math.max(0,(xw-xq)/(v*cf)), te=quad(v*sf,G,yq+4);
    mk.credit=mk.sort=mk.drop=T; ev.push([T+tw,'clink']);
    add(te,u=>({x:Math.min(xw,xq+v*cf*u),y:yq-v*sf*u-.5*G*u*u,r:r4-v/r*Math.min(u,tw)})); mk.end=T; ev.push([T,'return']);
  }
  ev.sort((p,q)=>p[0]-q[0]);
  const w=(r+9)*.55, bell=(t,x)=>{ if(t<tr0||t>mk.rollEnd+.03) return 0; const q=sAt(Math.min(t-tr0,tr+.03)); const d=(q-sPos(x))/w; return Math.exp(-d*d); };
  const run={ id,c,r,m,res,T,mk,ev,seg,
    at(t){ t=Math.max(0,Math.min(T,t)); const g=seg.find(g=>t<=g.t1)||seg[seg.length-1]; const p=g.fn(Math.min(t-g.t0,g.t1-g.t0)); return {tilt:0,v:0,...p}; },
    lf:t=>m.lf*bell(t,SENS.lf), hf:t=>m.hf*bell(t,SENS.hf), field:t=>[bell(t,SENS.lf),bell(t,SENS.hf)],
    beamA:t=>t>=mk.gateA0&&t<=mk.gateA1, beamB:t=>t>=mk.gateB0&&t<=mk.gateB1,
    speed:14/cs/(mk.gateB0-mk.gateA0)/1000, block:mk.gateA1-mk.gateA0, chord,
    open(t){ if(!ok) return 0; const a=mk.decide, b=mk.credit+.035; return ease((t-a)/.018)*(1-ease((t-b)/.03)); },
    door(t){ if(!ok||mk.toCash) return 0; return ease((t-mk.drop+.05)/.035)*(1-ease((t-mk.drop-.07)/.03)); },
  };
  return run;
}
// 集膚深度 δ = √(ρ / (π f μ0))，回傳毫米
export const skin=(rho,f)=>Math.sqrt(rho/(Math.PI*f*4e-7*Math.PI))*1000;
