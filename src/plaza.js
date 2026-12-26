// 對街的「投幣演化廣場」：古代聖水機、紙鈔辨識器、旋轉式退幣器、感應支付，以及周圍的城市與公園
import { THREE, mat, glass, glowMat, box, rbox, cyl, ball, torus, plane, tube, mesh, group, canvasTex, sign, screen, pick, bake, ticks, FONT, sky, lod } from './core.js';
import { person } from './people.js';
import { makeCoin } from './coin.js';
import { S } from './street.js';
const FL=.12, Z=19.6;
export const SPOTS={ hero:[-8.4,Z], bill:[-2.8,Z], hopper:[2.8,Z], nfc:[8.4,Z] };
const mix=(a,b,k)=>a+(b-a)*k, sm=(a,b,x)=>{ x=Math.min(1,Math.max(0,(x-a)/(b-a))); return x*x*(3-2*x); };

export function buildPlaza(root){
  city(root); const st=group(root);
  const curb=mat(0xb9b4a6,{r:.9}), t=canvasTex(256,256,(x)=>{ x.fillStyle='#dfd6c2'; x.fillRect(0,0,256,256); for(let i=0;i<4;i++) for(let k=0;k<4;k++){ x.fillStyle=(i+k)%2?'#d3c7ad':'#e6decb'; x.fillRect(i*64+2,k*64+2,60,60); } }); t.wrapS=t.wrapT=THREE.RepeatWrapping; t.repeat.set(8,2.2);
  box(st,28,.12,7.4,curb,0,.06,21.6); plane(st,27.8,7.2,new THREE.MeshStandardMaterial({map:t,roughness:.85}),0,.126,21.6,0,-Math.PI/2);
  // 入口招牌、花臺、長椅
  const pole=mat(0x2f4a4a,{r:.5,m:.4}), wood=mat(0xb27c46,{r:.6}); for(const x of [-12.6,-10.2]) cyl(st,.06,1.7,pole,x,.95,23.6); box(st,2.7,.72,.1,mat(0x173f41,{r:.5}),-11.4,1.6,23.6); sign(st,2.6,.64,'投幣演化廣場',-11.4,1.6,23.66,{bg:'#173f41',size:128,line:'#d9a441'});
  for(const x of [-5.6,0,5.6]){ rbox(st,1.5,.42,.8,.05,mat(0xa9603f,{r:.9}),x,.33,19.3); for(let k=0;k<9;k++) ball(st,.17,mat([0x5d9150,0x79a85d,0xe07a8a,0xf1cf6a][k%4],{r:.95,flat:true}),x-.55+(k%5)*.27,.62+(k%3)*.06,19.15+(k%2)*.3); }
  for(const x of [-5.6,5.6]){ for(let i=0;i<4;i++) box(st,1.7,.04,.1,wood,x,.56,23.2+i*.12); for(const e of [-.7,.7]) box(st,.06,.44,.44,pole,x+e,.34,23.38); }
  hero(root); bill(root); hopper(root); nfc(root);
  const p=group(root,0,FL,0,0,true); S.guide=person(p,-6.6,20.6,-.5,{id:'guide',name:'廣場解說員小語',top:0x2f8f8b,bottom:0x34414f,long:true,mode:'tap',s:.97});
  person(p,1.05,21.2,2.9,{id:'stu2',name:'做筆記的學生',top:0xf4f1e6,bottom:0x2f3f63,short:true,bag:0x31566f,mode:'hold',s:.96}); person(p,10.3,20.9,-2.2,{id:'pay',name:'剛付完款的客人',top:0xb9788a,bottom:0x3b4a57,long:true,mode:'insert',s:.96});
  bake(st); }

const stand=(root,k,t,s)=>{ const [x,z]=SPOTS[k], g=group(root,x,FL,z,0,true), b=group(g); rbox(b,2.7,.66,1.0,.05,mat(0xe9e0cc,{r:.75}),0,.33,0); sign(b,2.45,.4,t,0,.36,.506,{bg:'#173f41',size:82,sub:s,night:.8}); return {g,b}; };
const tag=(b,s,x,y,z,w=.4)=>sign(b,w,.13,s,x,y,z,{size:170,bg:'#fff6df',fg:'#123b3a',night:.7});

// ── 亞歷山卓的聖水機：硬幣壓下槓桿，打開水閥 ──
function hero(root){ const {g,b}=stand(root,'hero','古代聖水機','約西元 1 世紀，亞歷山卓的希羅'); const stone=mat(0xcbb48c,{r:.95,ds:true}), bronze=mat(0xa9713a,{r:.35,m:.8}), dark=mat(0x6d5a3d,{r:.9});
  const cut=(r1,r2,h,y)=>mesh(b,new THREE.CylinderGeometry(r1,r2,h,40,1,true,.95,Math.PI*2-1.9),stone,0,y,0); cut(.66,.58,1.5,1.5); cut(.61,.53,1.5,1.5); mesh(b,new THREE.TorusGeometry(.66,.05,10,40),stone,0,2.25,0,Math.PI/2); cyl(b,.66,.1,stone,0,.72,0); cyl(b,.72,.08,stone,0,.7,0);
  for(const a of [.95,-.95]) mesh(b,new THREE.BoxGeometry(.05,1.5,.07),dark,Math.sin(a)*.6,1.5,Math.cos(a)*.6,0,a,0);
  // 頂蓋與投幣口（剖開一半）
  mesh(b,new THREE.CylinderGeometry(.68,.68,.07,40,1,false,Math.PI/2,Math.PI),stone,0,2.31,0); box(b,.05,.16,.22,bronze,.17,2.42,0); box(b,.05,.16,.22,bronze,.41,2.42,0);
  cyl(b,.018,.74,bronze,0,1.95,-.12,0,0); box(b,.05,.05,.3,bronze,0,1.98,-.02);            // 支柱與軸
  box(b,.05,.05,.05,bronze,-.3,.86,0); cyl(b,.06,.12,bronze,-.3,.8,0); cyl(b,.035,.42,bronze,-.56,.8,0,0,Math.PI/2); cyl(b,.035,.16,bronze,-.78,.74,0);
  const bowl=mesh(b,new THREE.SphereGeometry(.24,24,10,0,Math.PI*2,Math.PI/2,Math.PI/2),mat(0x9b6a3c,{r:.5,m:.5,ds:true}),-1.06,.9,0); bowl.scale.y=.7; bowl.position.x=-.98; cyl(b,.1,.06,bronze,-.98,.7,0);
  tag(b,'槓桿',.02,2.12,.36,.3); tag(b,'承幣盤',.52,1.63,.5,.4); tag(b,'水閥',-.3,1.0,.5,.3); tag(b,'出水口',-1.02,1.2,.12,.36); bake(b);
  const water=mesh(g,new THREE.CylinderGeometry(.52,.5,.62,36),mat(0x4fa3c9,{r:.08,m:.1,op:.42}),0,1.1,0);
  const beam=group(g,0,1.98,0,0,true); box(beam,.86,.035,.05,bronze,0,0,0); const pan=group(beam,.29,0,0,0,true); for(const e of [-.09,.09]) cyl(pan,.005,.26,bronze,e,-.13,0); cyl(pan,.13,.02,bronze,0,-.26,0); bake(pan); const rod=group(g,-.3,0,0,0,true); cyl(rod,.012,1.02,bronze,0,1.47,0); const plug=ball(rod,.055,bronze,0,.93,0,1,.7,1); bake(rod);
  const stream=mesh(g,new THREE.CylinderGeometry(.022,.03,1,10),mat(0x7cc6e6,{r:.05,op:.75}),-.78,0,0), drops=[]; for(let i=0;i<8;i++) drops.push(ball(g,.018,mat(0xa9dcef,{r:.05,op:.8}),-.9,.8,0)); const pool=cyl(g,.18,.02,mat(0x4fa3c9,{r:.08,op:.7}),-.98,.8,0);
  const coin=makeCoin('c50',.0075); g.add(coin); coin.rotation.x=Math.PI/2;
  pick(g,2.6,2.6,1.2,0,1.3,0,{type:'talk',name:'古代聖水機',title:'古代聖水機',text:'亞歷山卓的希羅記載的神廟裝置：硬幣落在槓桿一端的盤子上，重量讓槓桿傾斜，另一端拉開水閥。等硬幣從傾斜的盤子滑落，槓桿回正，水就停了。它只認重量，所以用一塊等重的石頭也騙得過它。',cam:[[-8.4,1.5,Z],-10,8,4.3]});
  ticks.push((dt,t)=>{ const u=(t/7)%1, dn=sm(.16,.24,u)*(1-sm(.66,.74,u)), a=-.2*dn; beam.rotation.z=a; const flow=sm(.2,.27,u)*(1-sm(.7,.77,u)); rod.position.y=.3*Math.sin(-a); const px=.29*Math.cos(a), py=1.98+.29*Math.sin(a)-.235;
    coin.visible=u<.86; coin.rotation.y=0; if(u<.16){ const k=u/.16; coin.position.set(.29,mix(2.75,1.745,k*k),0); coin.rotation.x=Math.PI/2*sm(.55,1,k); } else if(u<.62) coin.position.set(px+.09*sm(.3,.62,u),py,0); else { const k=(u-.62)/.12; coin.position.set(px+.12+.05*Math.min(1,k),Math.max(.8,py-1.6*k*k),.05); }
    stream.visible=flow>.02; stream.scale.set(flow,.14,flow); stream.position.set(-.78,.86,0); stream.rotation.z=.9; stream.position.x=-.86; stream.position.y=.86;
    pool.position.y=.77+.08*sm(.25,.75,u)*(1-sm(.9,1,u)); pool.scale.setScalar(.7+.3*sm(.25,.75,u)*(1-sm(.9,1,u))); water.scale.y=1-.06*sm(.25,.75,u)*(1-sm(.9,1,u)); drops.forEach((d,i)=>{ const k=(t*2.2+i/8)%1; d.visible=flow>.3; d.position.set(-.8-.18*k,.86-.09*k*k+.02*Math.sin(i*9),Math.sin(i*5)*.02); }); }); }

// ── 紙鈔辨識器：輸送、三種感測、暫存、堆疊 ──
function bill(root){ const {g,b}=stand(root,'bill','紙鈔辨識器','光學、紫外線、磁性，三關都要過'); const teal=mat(0x1f4a4d,{r:.5}), steel=mat(0xc3cbd0,{r:.3,m:.8}), blk=mat(0x22282b,{r:.7}), rub=mat(0x2b2f31,{r:.95});
  box(b,2.5,1.5,.06,teal,0,1.5,-.36); box(b,1.9,.03,.5,steel,-.5,1.52,-.08); rbox(b,.26,.3,.62,.04,mat(0xe9a93a,{r:.4}),-1.27,1.56,-.05); box(b,.28,.03,.5,mat(0x59e08d,{e:0x2fae62,ei:.7}),-1.28,1.56,-.02);
  const pts=[[-2.3,1.565],[-1.6,1.565],[-1,1.565],[-.3,1.565],[.2,1.56],[.46,1.49],[.56,1.3],[.56,1.05],[.56,.75]].map(p=>new THREE.Vector3(p[0],p[1],0)), cv=new THREE.CatmullRomCurve3(pts), LEN=cv.getLength(), BL=.72;
  tube(b,[[.3,1.53,-.3],[.5,1.45,-.3],[.6,1.28,-.3],[.6,.76,-.3]],.012,steel); 
  // 收納箱與推板
  box(b,.03,.62,.5,steel,1.16,1.03,-.08); box(b,.6,.03,.5,steel,.88,.71,-.08); box(b,.6,.03,.5,steel,.88,1.36,-.08); for(let i=0;i<14;i++) box(b,.012,.56,.4,mat(i%2?0xd98f8a:0xe0a29a,{r:.95}),1.13-i*.016,1.03,-.08);
  const rolls=[]; for(const [x,y] of [[-1.0,1.65],[-.62,1.65],[-.12,1.65],[.2,1.65],[-1.0,1.47],[-.62,1.47],[-.12,1.47],[.2,1.47],[.65,1.2],[.47,1.0]]){ const r=group(g,x,y,-.08,0,true); cyl(r,.065,.46,rub,0,0,0,Math.PI/2); cyl(r,.03,.5,steel,0,0,0,Math.PI/2); box(r,.02,.1,.505,mat(0xe9a93a),0,0,0); bake(r,true); r.userData.s=y>1.6?1:-1; rolls.push(r); }
  const heads=[[-.82,0xff4a35,'紅外線'],[-.38,0x9a6bff,'紫外線'],[.05,0x4fc3a0,'磁性']].map(([x,c,n],i)=>{ box(b,.17,.17,.4,blk,x,1.86,-.08); tag(b,n,x,2.06,.02,.36); const m=new THREE.MeshBasicMaterial({color:c,transparent:true,opacity:.1,depthWrite:false}); const o=mesh(g,new THREE.BoxGeometry(.09,.2,.36),m,x,1.67,-.08); o.castShadow=false; return {x,m}; }); if(1) tag(b,'收納箱',.92,1.5,.18,.36);
  const push=group(g,.44,1.03,-.08,0,true); box(push,.03,.5,.34,mat(0xcf3f30,{r:.5}),0,0,0); cyl(push,.02,.24,steel,-.12,0,0,0,Math.PI/2); bake(push);
  const s=screen(g,1.02,.42,512,-.66,1.02,-.3); bake(b); s.mesh.position.z=-.1;
  // 會沿路徑彎曲的樣張
  const N=26, geo=new THREE.BufferGeometry(), pos=new Float32Array((N+1)*6), uv=new Float32Array((N+1)*4), idx=[]; for(let i=0;i<=N;i++){ uv.set([i/N,0,i/N,1],i*4); if(i<N){ const a=i*2; idx.push(a,a+1,a+2,a+1,a+3,a+2); } } geo.setAttribute('position',new THREE.BufferAttribute(pos,3)); geo.setAttribute('uv',new THREE.BufferAttribute(uv,2)); geo.setIndex(idx);
  const paper=(c,ink,tx)=>canvasTex(512,256,(x,w,h)=>{ x.fillStyle=c; x.fillRect(0,0,w,h); x.strokeStyle=ink; x.lineWidth=8; x.strokeRect(14,14,w-28,h-28); x.lineWidth=2; for(let i=0;i<14;i++){ x.beginPath(); x.ellipse(w*.24,h/2,20+i*5,76-i*4,i*.22,0,7); x.stroke(); } x.fillStyle=ink; x.textAlign='center'; x.font=`900 92px ${FONT}`; x.fillText(tx,w*.66,h*.55); x.font=`700 34px ${FONT}`; x.fillText('教學樣張',w*.66,h*.78); });
  const ma=new THREE.MeshStandardMaterial({map:paper('#efb8b0','#8b2f35','100'),side:THREE.DoubleSide,roughness:.9}), mb=new THREE.MeshStandardMaterial({map:paper('#e9dcd8','#7b6a6c','影印'),side:THREE.DoubleSide,roughness:.9}); const note=mesh(g,geo,ma); note.frustumCulled=false; note.position.z=-.08;
  const v=new THREE.Vector3(); let last=-1, sPrev=0, dn=0;
  pick(g,2.7,2.3,1.1,0,1.2,0,{type:'talk',name:'紙鈔辨識器',title:'紙鈔辨識器',text:'滾輪把紙鈔送過三組感測器。紅外線看油墨與紙張的穿透圖樣，紫外線看紙張會不會異常發光，磁頭讀取含磁性成分的油墨。全部符合，推板才把它壓進收納箱；影印的假鈔沒有這些特徵，馬達會反轉把它吐出來。',cam:[[-2.8,1.45,Z],-10,7,4.0]});
  ticks.push((dt,t)=>{ const c=t/8, q=c%1, good=Math.floor(c)%2===0; note.material=good?ma:mb; const end=LEN-.02, mid=1.72+BL+.35; let h; if(good) h=q<.62?mix(.75,end,q/.62):end; else h=q<.42?mix(.75,mid+.35,q/.42):q<.5?mid+.35:q<.86?mix(mid+.35,.75,(q-.5)/.36):.75;
    const go=h-sPrev; sPrev=h; if(Math.abs(go)<.5) for(const r of rolls) r.rotation.z-=go/.065*r.userData.s; const pushK=good?sm(.68,.76,q)*(1-sm(.84,.94,q)):0; push.position.x=.44+.3*pushK; const shift=good?.33*sm(.68,.76,q):0; note.visible=q<.97&&!(good&&q>.8);
    for(let i=0;i<=N;i++){ cv.getPointAt(Math.min(1,Math.max(0,(h-BL+BL*i/N)/LEN)),v); pos.set([v.x+shift,v.y+.004,.2,v.x+shift,v.y+.004,-.2],i*6); } geo.attributes.position.needsUpdate=true; if(Math.floor(t*10)%3===0) geo.computeVertexNormals();
    const lead=h-2.3, tail=lead-BL; const on=heads.map(e=>lead>e.x+0&&tail<e.x); heads.forEach((e,i)=>e.m.opacity=on[i]?.55+Math.sin(t*22)*.12:.1);
    const k=Math.floor(t*8); if(k===last) return; last=k; const x=s.ctx,W=s.w,H=s.h; x.fillStyle='#0e2226'; x.fillRect(0,0,W,H); const done=good?q>.62:q>.42; ['紅外線','紫外線','磁性'].forEach((n,i)=>{ const seen=lead>heads[i].x+.12||done, ok=good||i===0&&false; x.fillStyle='#8fb0ac'; x.font=`700 34px ${FONT}`; x.textAlign='left'; x.fillText(n,22,52+i*48); x.fillStyle=!seen?'#35575a':ok?'#59e08d':'#ff7a62'; x.fillText(!seen?'等待':ok?'符合':'不符',150,52+i*48); }); x.textAlign='center'; x.font=`900 58px ${FONT}`; x.fillStyle=!done?'#f2c14e':good?'#59e08d':'#ff7a62'; x.fillText(!done?'辨識中':good?'收下':'退回',W*.75,H*.5); x.font=`700 28px ${FONT}`; x.fillStyle='#8fb0ac'; x.fillText(good?(q>.76?'堆疊完成':'馬達正轉'):(q>.5&&q<.86?'馬達反轉':'馬達正轉'),W*.75,H*.75); s.up(); }); }

// ── 旋轉式退幣器（hopper）──
function hopper(root){ const {g,b}=stand(root,'hopper','旋轉式退幣器','兌幣機與大量找零的主角'); const steel=mat(0xc3cbd0,{r:.3,m:.8}), teal=mat(0x1f4a4d,{r:.5}), blk=mat(0x22282b,{r:.7}), cream=mat(0xf3ead6,{r:.6});
  const T=-.62, top=group(g,-.15,1.42,0,0,true); top.rotation.x=T; const tb=group(top); cyl(tb,.72,.06,teal,0,0,-.09,Math.PI/2,0,.72,48); torus(tb,.69,.035,steel,0,0,.0); cyl(b,.12,.34,blk,-.15,1.3,-.34,Math.PI/2+T); box(b,.5,.8,.3,teal,-.15,1.0,-.42); 
  const disc=group(top,0,0,-.03,0,true); cyl(disc,.62,.04,cream,0,0,0,Math.PI/2,0,.62,48); cyl(disc,.13,.07,steel,0,0,.02,Math.PI/2); const n=8, slots=[]; for(let i=0;i<n;i++){ const a=i*Math.PI*2/n; torus(disc,.165,.012,steel,Math.cos(a)*.42,Math.sin(a)*.42,.022,0,0,24); cyl(disc,.03,.09,mat(0xcf3f30,{r:.4}),Math.cos(a+Math.PI/n)*.5,Math.sin(a+Math.PI/n)*.5,.05,Math.PI/2); } bake(disc);
  for(let i=0;i<n;i++){ const a=i*Math.PI*2/n, c=makeCoin('c10',.0112); c.position.set(Math.cos(a)*.42,Math.sin(a)*.42,.035); disc.add(c); slots.push({c,a}); }
  // 下半部的硬幣堆與透明料斗
  const heap=group(top,0,0,0,0,true); for(let i=0;i<26;i++){ const c=makeCoin('c10',.0112), a=-Math.PI/2+((i*37%26)/26-.5)*1.7, r=.2+((i*17)%26)/26*.33; c.position.set(Math.cos(a)*r,Math.sin(a)*r,.09+(i%6)*.035); c.rotation.set((i%5-2)*.22,(i%7-3)*.16,i); heap.add(c); }
  lod(top,[heap],11);
  mesh(top,new THREE.CylinderGeometry(.7,.7,.42,40,1,true,Math.PI*.5+.35,Math.PI-.7),mat(0xcfe8ee,{r:.06,m:.1,op:.22,ds:true}),0,0,.2,Math.PI/2);
  // 出口滑道、感測器、托盤
  const chute=group(b,.72,1.42,.05,0); box(chute,.6,.03,.3,steel,.2,-.08,0,0,0,-.5); box(chute,.6,.1,.02,steel,.2,-.04,-.15,0,0,-.5); box(b,.12,.2,.08,blk,.88,1.6,-.12); box(b,.12,.08,.08,blk,.92,1.12,.2); tag(b,'光學計數',1.02,1.82,-.05,.44); rbox(b,.6,.05,.6,.02,steel,1.02,.7,.12); for(const z of [-.18,.42]) box(b,.6,.12,.02,steel,1.02,.77,z); box(b,.02,.12,.6,steel,1.32,.77,.12); bake(tb); bake(b);
  const beam=mesh(g,new THREE.CylinderGeometry(.008,.008,.42,8),new THREE.MeshBasicMaterial({color:0xff4a35,transparent:true,opacity:.85}),.9,1.36,.04,.5); beam.castShadow=false; const s=screen(g,.86,.36,420,-.05,2.2,-.42); s.mesh.position.set(.82,2.18,-.3); const fr=box(g,.92,.42,.05,blk,.82,2.18,-.34); cyl(g,.03,1.5,steel,.82,1.4,-.4);
  const fly=[]; for(let i=0;i<5;i++){ const c=makeCoin('c10',.0112); c.visible=false; g.add(c); fly.push({c,t:9}); } const tray=[]; for(let i=0;i<10;i++){ const c=makeCoin('c10',.0112); c.rotation.x=Math.PI/2; c.position.set(.88+(i%2)*.27,.735+Math.floor(i/4)*.02,-.02+(Math.floor(i/2)%2)*.28); c.rotation.z=i; c.visible=false; g.add(c); tray.push(c); }
  let cnt=0, rest=0, ang=0, fi=0, dirty=true; const draw=()=>{ const x=s.ctx,W=s.w,H=s.h; x.fillStyle='#0e2226'; x.fillRect(0,0,W,H); x.fillStyle='#8fb0ac'; x.font=`700 32px ${FONT}`; x.textAlign='left'; x.fillText('100 元換 10 枚',20,46); x.fillStyle=rest>0?'#59e08d':'#f2c14e'; x.font=`900 76px ${FONT}`; x.fillText(String(cnt).padStart(2,'0'),20,130); x.font=`700 34px ${FONT}`; x.fillText(rest>0?'數量正確，停止':'枚，出幣中',122,124); s.up(); };
  pick(g,2.7,2.4,1.2,0,1.3,0,{type:'talk',name:'旋轉式退幣器',title:'旋轉式退幣器（hopper）',text:'硬幣整堆倒進料斗，轉盤的凹槽從底部各帶走一枚，轉到上方出口時被撥片推進滑道。出口的光束每被遮斷一次，計數就加一，數到指定數量馬達立刻停止。它不必把硬幣排整齊，所以容量比幣管大得多。',cam:[[2.95,1.45,Z],10,9,4.0]});
  ticks.push((dt)=>{ if(rest>0){ rest-=dt; if(rest<=0){ cnt=0; tray.forEach(c=>c.visible=false); draw(); } } else { ang+=dt*.85; disc.rotation.z=ang; for(const q of slots){ const a=((q.a+ang)%(Math.PI*2)+Math.PI*2)%(Math.PI*2); if(!q.c.visible&&a>Math.PI*1.35&&a<Math.PI*1.8) q.c.visible=true; if(q.c.visible&&a>.12&&a<1.0){ q.c.visible=false; const f=fly[fi++%5]; f.t=0; f.c.visible=true; } } }
    beam.material.opacity=.85; for(const f of fly){ if(f.t>1){ continue; } f.t+=dt*1.5; const k=f.t; if(k<.6){ const e=k/.6; f.c.position.set(mix(.32,1.02,e),mix(1.5,1.24,e)+.03,mix(.1,.05,e)); f.c.rotation.set(-Math.PI/2+.1,mix(0,.5,e),0); if(e>.68&&e<1) beam.material.opacity=.08; } else { const e=Math.min(1,(k-.6)/.4); f.c.position.set(mix(1.02,1.05,e),mix(1.27,.78,e*e),.08); f.c.rotation.x+=dt*5; } if(k>=1){ f.c.visible=false; f.t=9; if(cnt<10&&rest<=0){ tray[cnt].visible=true; cnt++; if(cnt===10) rest=3.2; draw(); } } } if(dirty){ dirty=false; draw(); } }); }

// ── 感應支付 ──
function nfc(root){ const {g,b}=stand(root,'nfc','感應支付','同樣是線圈，這次用來傳資料'); const teal=mat(0x1f4a4d,{r:.5}), blk=mat(0x1b2224,{r:.4}), cop=mat(0xc8703a,{r:.32,m:.8}), wh=mat(0xf7f8f6,{r:.4});
  // 讀卡機：透明上蓋，看得見線圈
  const rd=group(b,-.45,1.1,0); rbox(rd,1.0,.9,.16,.05,teal,0,.32,-.1); box(rd,.3,.45,.3,teal,0,-.24,-.1); const coil=(p,w,h,n,z,m)=>{ for(let i=0;i<n;i++){ const a=w/2-i*.035,c=h/2-i*.035; box(p,a*2,.013,.013,m,0,c,z); box(p,a*2,.013,.013,m,0,-c,z); box(p,.013,c*2,.013,m,a,0,z); box(p,.013,c*2,.013,m,-a,0,z); } }; const cg=group(rd,0,.38,0); coil(cg,.72,.52,5,0,cop); box(rd,.14,.1,.03,blk,.0,.38,0); tag(b,'讀卡機線圈',-.45,2.02,.02,.56);
  const led=screen(g,.8,.2,420,-.45,1.01,0); led.mesh.position.set(-.45,1.0,.0); bake(b); led.mesh.position.set(-.45,.98,.09);
  // 手機（背面透明，看得見線圈與晶片）
  const ph=group(g,.6,1.5,.3,0,true); rbox(ph,.42,.84,.05,.03,blk,0,0,0); const scr=screen(ph,.37,.76,256,0,0,.028); const back=group(ph,0,.1,-.03,0,true); coil(back,.3,.3,4,0,cop); box(back,.07,.07,.02,mat(0xd9a441,{m:.7,r:.3}),0,0,0); bake(back);
  const rings=[]; for(let i=0;i<4;i++){ const o=torus(g,.3,.008,new THREE.MeshBasicMaterial({color:0x57c8ff,transparent:true,opacity:.5,depthWrite:false}),-.45,1.48,.1,0,0,48); o.castShadow=false; rings.push(o); }
  pick(g,2.6,2.2,1.2,0,1.2,0,{type:'talk',name:'感應支付',title:'感應支付（NFC）',text:'讀卡機的線圈以 13.56 百萬赫茲產生變化的磁場。卡片沒有電池，靠自己的線圈感應出電流來供電，再改變耗電量把資料傳回去。電磁感應在投幣器裡用來辨認金屬，在這裡則同時送電與傳資料。',cam:[[8.4,1.45,Z],-10,8,3.8]});
  let last=-1; ticks.push((dt,t)=>{ const q=(t/6.5)%1, k=sm(.12,.3,q)*(1-sm(.72,.9,q)); ph.position.set(mix(.95,.16,k),mix(1.42,1.5,k),mix(.34,.3,k)); ph.rotation.y=mix(-.75,-.55,k); ph.rotation.z=mix(-.1,-.04,k); rings.forEach((o,i)=>{ const e=(t*.9+i/4)%1; o.position.z=.02+e*.42; o.scale.setScalar(.75+e*.7); o.material.opacity=(1-e)*(.25+.5*k); o.material.color.setHex(q>.42&&q<.8?0x59e08d:0x57c8ff); });
    const s=q<.24?0:q<.36?1:q<.46?2:q<.8?3:0; if(s===last) return; last=s; const A=[['請感應','25 元','#ffb648'],['線圈供電中','請勿移開','#7fe0ff'],['驗證付款代碼','連線中','#7fe0ff'],['付款完成','25 元','#59e08d']][s]; { const x=led.ctx,W=led.w,H=led.h; x.fillStyle='#14100c'; x.fillRect(0,0,W,H); x.fillStyle=A[2]; x.textAlign='center'; x.textBaseline='middle'; x.font=`900 ${s===2?40:46}px ${FONT}`; x.fillText(A[0]+'　'+A[1],W/2,H/2); led.up(); }
    { const x=scr.ctx,W=scr.w,H=scr.h; x.fillStyle=s===3?'#1d7a48':'#fffaf0'; x.fillRect(0,0,W,H); x.fillStyle=s===3?'#fff':'#123b3a'; x.textAlign='center'; x.textBaseline='middle'; x.font=`900 38px ${FONT}`; x.fillText(s===3?'付款完成':'行動錢包',W/2,H*.2); x.font=`900 68px ${FONT}`; x.fillText('25',W/2,H*.45); x.font=`700 30px ${FONT}`; x.fillText('元',W/2,H*.58); x.fillText(s===3?'已扣款':s?'傳輸中':'靠近讀卡機',W/2,H*.8); scr.up(); } }); }

// ───────── 周圍城市與公園 ─────────
// 遠景專用的輕量材質：明暗預先寫進頂點色，不逐像素計算光源；夜晚則壓暗並點亮窗戶
const SUN=new THREE.Vector3(14,26,22).normalize();
function flatMat(o={},lit=null){ const m=new THREE.MeshBasicMaterial({vertexColors:true,...o}); m.onBeforeCompile=s=>{ s.uniforms.uN=sky.material.uniforms.n; if(lit) s.uniforms.uL={value:lit}; s.fragmentShader='uniform float uN;\n'+(lit?'uniform sampler2D uL;\n':'')+s.fragmentShader.replace('#include <opaque_fragment>',`outgoingLight*=mix(vec3(1.),vec3(.13,.17,.26),uN);${lit?'outgoingLight+=texture2D(uL,vMapUv*.5).rgb*uN*.8;':''}\n#include <opaque_fragment>`); }; m.customProgramCacheKey=()=>lit?'fl1':'fl0'; return m; }
const _n=new THREE.Vector3(), _c=new THREE.Color();
function shade(g,col=0xffffff){ g=g.index?g.toNonIndexed():g; g.computeVertexNormals(); const N=g.attributes.normal,a=new Float32Array(N.count*3); _c.set(col); for(let i=0;i<N.count;i++){ _n.fromBufferAttribute(N,i); const k=.5+.62*Math.max(0,_n.dot(SUN))+.1*_n.y; a.set([_c.r*k*1.03,_c.g*k,_c.b*k*(1.08-.1*k)],i*3); } g.setAttribute('color',new THREE.BufferAttribute(a,3)); return g; }
function city(root){ const st=group(root); S.city=st; const plain=flatMat(), far=(w,d,c,x,y,z)=>{ const g=new THREE.PlaneGeometry(w,d); g.rotateX(-Math.PI/2); const o=mesh(st,shade(g,c),plain,x,y,z); o.castShadow=o.receiveShadow=false; return o; }, slab=(w,h,d,c,x,y,z)=>{ const o=mesh(st,shade(new THREE.BoxGeometry(w,h,d),c),plain,x,y,z); o.castShadow=o.receiveShadow=false; return o; };
  far(420,420,0x98ab80,0,-.05,0); const asphalt=0x565c60, pave=0xcfc5b0, white=0xf0c34a; for(const e of [-1,1]){ far(110,7,asphalt,e*82,.004,9.5); far(110,3.8,pave,e*82,.06,3.9); far(110,4.8,pave,e*82,.06,15.6); for(let i=0;i<30;i++) slab(1.5,.01,.12,white,e*(28.5+i*3.4),.012,9.5); }
  far(3.2,70,0xd8cdb4,0,-.03,60); far(120,2.6,0xd8cdb4,0,-.028,31); for(const [g,c,y] of [[new THREE.CircleGeometry(9,48),0x6fa9bd,-.02],[new THREE.RingGeometry(9,9.7,48),0xd8cdb4,-.015]]){ g.rotateX(-Math.PI/2); mesh(st,shade(g,c),plain,-19,y,43).castShadow=false; }
  far(230,14,pave,0,-.03,-18); far(16,150,asphalt,-38,-.02,-58); far(16,150,asphalt,38,-.02,-58);
  const pal=[['#c9b79c','#587782'],['#a9bcb6','#46636b'],['#d8c6ad','#5d7d86'],['#b8a58e','#4e6d77'],['#c4cfc6','#55757e']].map(([a,b],i)=>{ const wt=canvasTex(128,128,(x)=>{ x.fillStyle=a; x.fillRect(0,0,128,128); for(let r=0;r<2;r++) for(let c=0;c<2;c++){ x.fillStyle=b; x.fillRect(9+c*64,10+r*64,44,36); x.fillStyle='rgba(255,255,255,.22)'; x.fillRect(9+c*64,10+r*64,20,36); } }), lt=canvasTex(256,256,(x)=>{ x.fillStyle='#000'; x.fillRect(0,0,256,256); for(let r=0;r<4;r++) for(let c=0;c<4;c++) if((r*7+c*5+i)%3===0){ x.fillStyle='#ffcf86'; x.fillRect(9+c*64,10+r*64,44,36); } }); for(const q of [wt,lt]) q.wrapS=q.wrapT=THREE.RepeatWrapping; return flatMat({map:wt},lt); }), roof=0x9a9287;
  const rnd=(i)=>{ const s=Math.sin(i*127.1)*43758.5453; return s-Math.floor(s); }; let n=0; const bld=(x,z,w,d,h)=>{ const g=new THREE.BoxGeometry(w,h,d), uv=g.attributes.uv, nm=g.attributes.normal; for(let i=0;i<uv.count;i++){ const sx=Math.abs(nm.getX(i))>.5?d:w; uv.setXY(i,uv.getX(i)*Math.round(sx/2.2),uv.getY(i)*Math.round(h/2.2)); } const o=mesh(st,shade(g),pal[n%5],x,h/2-.05,z); o.castShadow=o.receiveShadow=false; slab(w+.3,.35,d+.3,roof,x,h+.1,z); if(n%4===0) slab(w*.3,1.6,d*.3,roof,x+w*.15,h+1,z); n++; };
  for(let r=0;r<4;r++) for(let i=0;i<17;i++){ const x=-92+i*11.5+rnd(r*31+i)*2.4, z=-37-r*19-rnd(i*7+r)*5; if(Math.abs(Math.abs(x)-38)<11.5||rnd(i*13+r*5)<.22) continue; bld(x,z,7+rnd(i+r*3)*2.6,8+rnd(i*3+r)*3,5+rnd(i*5+r*11)*(6+r*4.5)); }
  for(const e of [-1,1]) for(let i=0;i<5;i++) bld(e*(34+i*11.4),-6.5-rnd(i+e)*1.5,8.6,10,6+rnd(i*9+e)*6);
  bake(st); for(const c of st.children){ c.renderOrder=2; }          // 最後才畫，被建築擋住的部分不必計算
  // 公園樹木（實例化，兩次繪製）與步道、池塘
  
  const T=[]; for(let i=0;i<150;i++){ const x=(rnd(i+3)-.5)*190, z=28+rnd(i*3+1)*78; if(Math.abs(x)<3||Math.abs(z-31)<2.4||Math.hypot(x+19,z-43)<11.5) continue; T.push([x,z,.8+rnd(i*7)*.7]); } for(let i=0;i<26;i++){ T.push([(i%2?1:-1)*(30+Math.floor(i/2)*6.5),i%4<2?4.4:15.6,.95]); }
  const D=new THREE.Object3D(), tr=new THREE.InstancedMesh(shade(new THREE.CylinderGeometry(.12,.2,1.8,7),0x7a5a3d),plain,T.length), cr=new THREE.InstancedMesh(shade(new THREE.IcosahedronGeometry(1.15,1)),plain,T.length*2), C=new THREE.Color(); T.forEach(([x,z,s],i)=>{ D.position.set(x,.9*s,z); D.scale.setScalar(s); D.rotation.y=i; D.updateMatrix(); tr.setMatrixAt(i,D.matrix); for(let k=0;k<2;k++){ D.position.set(x+(k?.45:-.1)*s,(k?3.1:2.4)*s,z+(k?-.2:.1)*s); D.scale.set(s*(k?.72:1),s*(k?.7:.95),s*(k?.72:1)); D.updateMatrix(); cr.setMatrixAt(i*2+k,D.matrix); cr.setColorAt(i*2+k,C.setHex([0x4f8a4a,0x66a052,0x5a944c,0x7bab58][(i+k)%4])); } }); for(const q of [tr,cr]){ q.castShadow=false; q.receiveShadow=false; q.renderOrder=1; root.add(q); q.userData.dyn=true; } S.trees=[tr,cr]; }
