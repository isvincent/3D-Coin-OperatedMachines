import { THREE, group, mat, box, rbox, cyl, ball, mesh, pick, ticks, bake } from './core.js';
const cap=(p,r,l,m,x,y,z,rz=0,rx=0)=>mesh(p,new THREE.CapsuleGeometry(r,l,5,12),m,x,y,z,rx,0,rz);
// 有關節的人物：髖、膝、肩、肘、頸都能轉動
export function person(parent,x,z,ry,o={}){
  const { s=1, skin=0xe2b48c, hair=0x2a211d, top=0x3b7a78, bottom=0x34414f, shoes=0x2b2b2e, id='walk', long=false, skirt=false, coat, apron, hat, glasses, bag, old } = o;
  const g=group(parent,x,0,z,ry,true); g.scale.setScalar(s); const sk=mat(skin,{r:.65}), hr=mat(hair,{r:.85}), tp=mat(top,{r:.85}), bt=mat(bottom,{r:.85}), sh=mat(shoes,{r:.6});
  const body=group(g,0,.88,0); const torso=cap(body,.155,.3,tp,0,.32,0); torso.scale.set(1.08,1,.74); const hip=cap(body,.14,.06,bt,0,.02,0); hip.scale.set(1.08,1,.8);
  if(skirt) cyl(body,.25,.36,bt,0,-.14,0,0,0,.15);
  if(coat){ const c=mat(coat,{r:.8}); const q=cyl(body,.215,.82,c,0,.16,-.005,0,0,.17); q.scale.z=.78; box(body,.03,.76,.02,mat(0xdfe5e4),0,.16,.158); rbox(body,.09,.1,.02,.008,mat(0xe8eceb),.1,.38,.145); box(body,.012,.07,.02,mat(0x2d62b0),.1,.42,.15); }
  if(apron){ const a=mat(apron,{r:.85}); rbox(body,.27,.5,.03,.012,a,0,.18,.135); box(body,.02,.3,.02,a,-.1,.5,.1,0,-.3); box(body,.02,.3,.02,a,.1,.5,.1,0,-.3); }
  if(bag){ rbox(body,.27,.36,.15,.05,mat(bag,{r:.7}),0,.34,-.19); }
  const neck=group(body,0,.61,0); cyl(neck,.052,.1,sk,0,0,0); const head=group(neck,0,.17,0); ball(head,.125,sk,0,0,0,.93,1.1,.98); ball(head,.018,sk,0,-.015,.122); for(const e of [-1,1]){ ball(head,.0125,mat(0x2a1d18,{r:.2}),e*.043,.016,.114,.85,1.25,.5); box(head,.036,.007,.01,hr,e*.044,.053,.117,0,0,-e*.16); ball(head,.024,sk,e*.117,0,0,.5,1,.8); }
  mesh(head,new THREE.TorusGeometry(.024,.0042,5,12,Math.PI*.8),mat(0xa9524a),0,-.042,.112,.2,0,Math.PI*1.1);
  const hc=ball(head,.134,hr,0,.03,-.014,.97,1.04,1); hc.geometry=new THREE.SphereGeometry(.134,20,12,0,Math.PI*2,0,Math.PI*.5); hc.rotation.x=-.3; ball(head,.12,hr,0,.005,-.032,.98,1.02,.86);
  if(long){ const l=cap(head,.095,.2,hr,0,-.11,-.065); l.scale.set(1.15,1,.55); } if(hat){ const m=mat(hat); { const q=mesh(head,new THREE.SphereGeometry(.145,18,9,0,Math.PI*2,0,Math.PI*.5),m,0,.045,-.008); q.scale.set(.98,1,1.02); } rbox(head,.19,.016,.13,.007,m,0,.065,.13); }
  if(glasses){ const m=mat(0x22282b); for(const e of [-1,1]) mesh(head,new THREE.TorusGeometry(.029,.005,6,18),m,e*.045,.018,.126); box(head,.03,.006,.006,m,0,.02,.128); }
  const limb=(px,py,par,len,r,m1,m2,foot)=>{ const a=group(par,px,py,0), u=cap(a,r,len*.42,m1,0,-len*.25,0), b=group(a,0,-len*.5,0); cap(b,r*.86,len*.4,m2,0,-len*.23,0); if(foot){ rbox(b,.095,.07,.22,.03,sh,0,-len*.5+.01,.045); } else ball(b,r*1.02,sk,0,-len*.49,0,.9,1.25,.8); return {a,b}; };
  const LL=limb(-.082,0,body,.85,.068,bt,skirt?sk:bt,true), LR=limb(.082,0,body,.85,.068,bt,skirt?sk:bt,true); const sleeve=coat?mat(coat,{r:.8}):tp; const AL=limb(-.205,.5,body,.58,.047,sleeve,o.short?sk:sleeve), AR=limb(.205,.5,body,.58,.047,sleeve,o.short?sk:sleeve);
  if(old) body.rotation.x=.08;
  const P={g,body,head:neck,LL,LR,AL,AR,mode:o.mode||'idle',ph:Math.random()*6,wave:0,ry0:ry,id,o,speed:0}; 
  for(const n of [body,neck,LL.a,LL.b,LR.a,LR.b,AL.a,AL.b,AR.a,AR.b]) n.userData.dyn=true; for(const n of [LL.a,LL.b,LR.a,LR.b,AL.a,AL.b,AR.a,AR.b,neck,body]) bake(n,true,n===body||n===neck||n===LL.a||n===LR.a||n===LL.b||n===LR.b); 
  pick(g,.75,1.8,.7,0,.9,0,{type:'person',id,name:o.name||'和他聊聊',P}); people.push(P); return P; }
export const people=[];
const _w=new THREE.Vector3(), _d=new THREE.Vector3();
// 近看機構時，暫時隱藏擋在鏡頭前的人
export function clearView(cam,target){ const L=_d.copy(target).sub(cam).length(); _d.divideScalar(L); for(const P of people){ if(L>9){ P.g.visible=true; continue; } P.g.getWorldPosition(_w); const dx=_w.x-cam.x, dz=_w.z-cam.z, h=Math.hypot(_d.x,_d.z)||1, ux=_d.x/h, uz=_d.z/h, a=dx*ux+dz*uz, b=Math.abs(dx*uz-dz*ux); P.g.visible=!(a<L*h*.88&&a>-.6&&b<.55+a*.28); } }
export function tickPeople(dt,time){ for(const P of people){ const {body,head,LL,LR,AL,AR,mode}=P; const t=time+P.ph; let ll=0,lr=0,kl=0,kr=0,al=.05,ar=.05,el=-.18,er=-.18,by=.88+Math.sin(t*1.7)*.004, hy=Math.sin(t*.5)*.25, sz=.09, arz=.09, bx=P.o.old?.08:0;
    if(P.walking){ const w=t*(P.o.s<.8?8.5:6.6); ll=Math.sin(w)*.52; lr=-ll; kl=Math.max(0,-Math.cos(w))*.75; kr=Math.max(0,Math.cos(w))*.75; al=-ll*.75; ar=-lr*.75; el=er=-.45; by+=Math.abs(Math.cos(w))*.025-.012; hy*=.4; }
    else if(mode==='tap'){ ar=-1.15+Math.sin(t*2.2)*.08; er=-.75+Math.sin(t*2.2)*.25; al=-.95; el=-1.0; hy=Math.sin(t*.7)*.12; }
    else if(mode==='insert'){ const c=(Math.sin(t*1.1)+1)/2; ar=-1.25*c; er=-.5-.3*c; hy=.12; }
    else if(mode==='sit'){ ll=lr=-1.5; kl=kr=1.45; by=.88; al=ar=-.5; el=er=-.7; }
    else if(mode==='hold'){ al=ar=-.7; el=er=-1.0; sz=arz=.02; }
    if(P.wave>0){ P.wave-=dt; ar=-.2; arz=2.55+Math.sin(time*9)*.22; er=-.25; hy=0; }
    const k=1-Math.exp(-dt*9), L=(o,p,v)=>{ o[p]+=(v-o[p])*k; }; if(P.walking){ LL.a.rotation.x=ll; LR.a.rotation.x=lr; LL.b.rotation.x=kl; LR.b.rotation.x=kr; } else { L(LL.a.rotation,'x',ll); L(LR.a.rotation,'x',lr); L(LL.b.rotation,'x',kl); L(LR.b.rotation,'x',kr); }
    L(AL.a.rotation,'x',al); L(AR.a.rotation,'x',ar); L(AL.b.rotation,'x',el); L(AR.b.rotation,'x',er); L(AL.a.rotation,'z',-sz); L(AR.a.rotation,'z',arz); L(head.rotation,'y',hy); body.position.y=P.mode==='sit'?.88:by; body.rotation.x=bx;
    if(P.path&&!P.hold){ const q=P.path[P.i], dx=q[0]-P.g.position.x, dz=q[1]-P.g.position.z, d=Math.hypot(dx,dz), v=(P.o.v||1.05)*dt; if(P.gate&&!P.gate(P,q)){ P.walking=false; } else { P.walking=true; if(d<v+.02){ P.i=(P.i+1)%P.path.length; } else { P.g.position.x+=dx/d*v; P.g.position.z+=dz/d*v; let da=Math.atan2(dx,dz)-P.g.rotation.y; da=Math.atan2(Math.sin(da),Math.cos(da)); P.g.rotation.y+=da*(1-Math.exp(-dt*7)); } } }
    else if(P.path){ P.walking=false; }
    if(P.face!==undefined){ let da=P.face-P.g.rotation.y; da=Math.atan2(Math.sin(da),Math.cos(da)); P.g.rotation.y+=da*(1-Math.exp(-dt*6)); } } }
