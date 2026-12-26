// 放大 20 倍的電子式投幣器模型。座標以毫米建立，再整體乘上比例 K。
import { THREE, scene, mat, glass, box, cyl, torus, tube, mesh, group, plane, pick, bake, canvasTex, FONT, ticks, rbox } from './core.js';
import { R1,R2,TH1,TH2,y1,y2,FLAP,TUBE,SENS,CAP,buildRun } from './kinematics.js';
import { COINS, PARTS } from './data.js';
import { makeCoin, coinParts } from './coin.js';
export const K=.02, ORG=[0,1.27,-3.2];
export const toWorld=(x,y,z=0)=>new THREE.Vector3(ORG[0]+x*K,ORG[1]+y*K,ORG[2]+z*K);

export const mech={ stock:{c1:14,c5:12,c10:15}, run:null, t:0, xray:true };
export function buildMech(lab){
  const root=group(lab,...ORG,0,true); root.scale.setScalar(K); mech.root=root; const st=group(root); // 靜態部分
  const plate=mat(0x1f4a4d,{r:.55,m:.15}), dark=mat(0x14282b,{r:.6,m:.2}), steel=mat(0x98a3a9,{r:.36,m:.8}), brass=mat(0xc69a45,{r:.3,m:.85}), red=mat(0xcf3f30,{r:.45}), rail=mat(0xd6cfb8,{r:.6}), copper=mat(0xc8703a,{r:.32,m:.8}), blk=mat(0x22282b,{r:.7}), clear=glass(0xd8f0f2,.15);
  const Z0=-9;                                   // 背板前緣
  // 背板與外框
  box(st,206,236,6,plate,0,120,-15); box(st,206,5,30,dark,0,1,0); box(st,5,238,30,dark,-103,120,0); box(st,5,238,30,dark,103,120,0); box(st,150,5,30,dark,28,238,0); box(st,26,5,30,dark,-90,238,0);
  for(const [x,y] of [[-96,230],[96,230],[-96,8],[96,8]]) cyl(st,3.2,34,steel,x,y,0,Math.PI/2);
  // 1 投幣口漏斗
  box(st,3.5,30,16,steel,-79,225,0,0,0,.12); box(st,3.5,30,16,steel,-45,225,0,0,0,-.12); box(st,42,4,5,steel,-62,243,8); box(st,42,4,5,steel,-62,243,-8); box(st,2.5,28,14,rail,-78.5,197,0); 
  // 2 緩衝砧與斜軌
  const railBar=(x0,ya,x1,yb,m,th=3.4,p=st)=>{const L=Math.hypot(x1-x0,yb-ya),a=Math.atan2(yb-ya,x1-x0);return box(p,L,th,14,m,(x0+x1)/2+Math.sin(a)*th/2,(ya+yb)/2-Math.cos(a)*th/2,0,0,0,a);};
  railBar(R1.x0-8,y1(R1.x0-8),-52,y1(-52),brass,7); railBar(-52,y1(-52),R1.x1,y1(R1.x1),rail);
  for(let i=0;i<4;i++) torus(st,3.4,.7,steel,-70+i*2.2,y1(-70)-10-i*.3,2,0,Math.PI/2,18);
  box(st,4,42,14,rail,68,161,0);                  // 緩衝壁
  // 3 光學感測器
  const th=TH1, along=(x,h,z)=>[x+Math.sin(th)*h, y1(x)+Math.cos(th)*h, z];
  const beams=[]; for(const [x,l] of [[SENS.a,'A'],[SENS.b,'B']]){ const [px,py]=along(x,SENS.h,0); cyl(st,2.6,7,blk,px,py,-8,Math.PI/2); cyl(st,2.6,6,blk,px,py,15.5,Math.PI/2); cyl(st,1.5,.6,mat(0xff5a48,{e:0xff3a28,ei:1.6}),px,py,12.3,Math.PI/2); box(st,4,16,3,blk,px,py+10,17.5);
    const b=mesh(root,new THREE.CylinderGeometry(.55,.55,15,10),new THREE.MeshBasicMaterial({color:0xff4a35,transparent:true,opacity:.8}),px,py,4,Math.PI/2); b.castShadow=false; beams.push(b); }
  // 4 線圈：背板側與前蓋側各一半
  const coils=[]; for(const [x,rr,n] of [[SENS.lf,10,6],[SENS.hf,7.6,4]]){ const [px,py]=along(x,12,0); const g=group(root,px,py,0);
    for(let i=0;i<n;i++) torus(g,rr-i*.95,.5,copper,0,0,-8.2,0,0,36); cyl(g,rr+1.6,2,dark,0,0,-9.6,Math.PI/2); torus(g,rr,.8,copper,0,0,10.5); torus(g,rr-1.9,.5,copper,0,0,10.5); torus(g,rr+1.3,.5,dark,0,0,10.5);
    const field=group(g); const fm=new THREE.MeshBasicMaterial({color:x===SENS.lf?0x57c8ff:0xb58cff,transparent:true,opacity:.25,depthWrite:false});
    for(let i=0;i<8;i++){ const a=i*Math.PI/4, c=new THREE.CatmullRomCurve3([[0,0,-11],[rr*.55,0,-6],[rr*.7,0,1],[rr*.55,0,9],[rr*1.1,0,15],[rr*2,0,8],[rr*2.15,0,1],[rr*2,0,-6],[rr*1.1,0,-13]].map(q=>new THREE.Vector3(q[0]*Math.cos(a),q[0]*Math.sin(a),q[2])),true); const m=new THREE.Mesh(new THREE.TubeGeometry(c,40,.22,5,true),fm); field.add(m); }
    coils.push({g,field,fm,px,py}); }
  // 5 電路板
  const pcbTex=canvasTex(512,384,(x,w,h)=>{ x.fillStyle='#17603f'; x.fillRect(0,0,w,h); x.strokeStyle='#3f9a68'; x.lineWidth=4; for(let i=0;i<26;i++){ let a=(i*83)%w,b=(i*47)%h; x.beginPath(); x.moveTo(a,b); x.lineTo(a+40,b); x.lineTo(a+80,b+(i%2?40:-40)); x.lineTo(a+160,b+(i%2?40:-40)); x.stroke(); x.fillStyle='#d8c27a'; x.beginPath(); x.arc(a,b,6,0,7); x.fill(); } x.fillStyle='#e9f3e4'; x.font=`700 24px ${FONT}`; x.fillText('COIN VALIDATOR 20:1',20,366); });
  box(st,56,44,2.4,mat(0x17603f),74,210,-9); const pcb=plane(st,56,44,new THREE.MeshStandardMaterial({map:pcbTex,roughness:.6}),74,210,-7.7); 
  box(st,17,17,3,blk,74,212,-6); for(let i=0;i<7;i++){ box(st,1,20.5,1,steel,67+i*2.3,212,-7); box(st,20.5,1,1,steel,74,205+i*2.3,-7); }
  const chip=plane(root,15,15,new THREE.MeshStandardMaterial({map:canvasTex(128,128,(x)=>{x.fillStyle='#1c2224';x.fillRect(0,0,128,128);x.fillStyle='#dfe7e4';x.font=`700 34px ${FONT}`;x.textAlign='center';x.fillText('MCU',64,74);}),roughness:.5}),74,212,-4.3);
  for(const [x,y,h] of [[94,224,8],[94,214,8],[52,222,6]]) cyl(st,3,h,mat(0x2a4c86,{r:.35,m:.3}),x,y,-4,Math.PI/2); box(st,14,6,6,mat(0xefe9d8),60,193,-5); box(st,14,6,6,mat(0xefe9d8),84,193,-5);
  const led=(x,y,c)=>{ const m=new THREE.MeshStandardMaterial({color:c,emissive:c,emissiveIntensity:.1}); const o=mesh(root,new THREE.SphereGeometry(1.8,12,8),m,x,y,-6); o.castShadow=false; return m; };
  const leds={ok:led(56,204,0x3ddc7a),no:led(56,211,0xff4433),pw:led(92,200,0xffc33d)}; leds.pw.emissiveIntensity=2;
  // 線束
  const wr=(c,p)=>tube(st,p,.55,mat(c,{r:.5}),30);
  wr(0xd8473a,[[60,193,-4],[50,190,-11],[10,188,-11],[-20,182,-11],coils[0].px?[coils[0].px,coils[0].py+10,-11]:[0,0,0]]); wr(0x3e7ec1,[[56,193,-4],[48,186,-11],[30,180,-11],[coils[1].px,coils[1].py+8,-11]]); wr(0xe5b93c,[[84,193,-4],[84,184,-11],[44,184,-11],[-26,196,-11],[-34,186,-11]]); wr(0x4aa86a,[[88,193,-4],[92,170,-11],[88,140,-11],[70,128,-11],[24,136,-11]]); wr(0xe8e4d6,[[64,193,-4],[60,170,-11],[44,150,-11],[40,108,-11]]);
  // 6 電磁閥與閘門
  const sol=group(root,14,124,-2); cyl(sol,8,20,copper,-4,0,0,0,Math.PI/2); cyl(sol,9,2.5,dark,-15,0,0,0,Math.PI/2); cyl(sol,9,2.5,dark,7,0,0,0,Math.PI/2); box(sol,30,3,16,steel,-4,-10.5,-1);
  const plunger=group(root,20,124,-2); cyl(plunger,2.6,16,steel,4,0,0,0,Math.PI/2); 
  const flap=group(root,FLAP.x,FLAP.y,0); box(flap,FLAP.len,3,15,red,FLAP.len/2,-1.5,0); cyl(flap,2.8,20,steel,0,-1,0,Math.PI/2);
  // 收幣／退幣隔板、退幣通道
  box(st,3,98,14,rail,67.5,51,0); box(st,3,136,14,rail,99,70,0); 
  // 7 入帳感測器
  const crM=new THREE.MeshStandardMaterial({color:0x2fb0a0,emissive:0x2fe0c0,emissiveIntensity:.15,roughness:.4}); box(st,5,9,16,blk,37,103,0); mesh(root,new THREE.BoxGeometry(27,1,1),crM,52,103,-8); mesh(root,new THREE.BoxGeometry(27,1,1),crM,52,103,8.5);
  // 8 分幣軌與活動門
  const edges=[66]; const doors={}; for(const id of ['c1','c5','c10']){ const x=TUBE[id]; edges.push(x+16,x-16); const g=group(root,x+16,y2(x+16),0); const L=32/Math.cos(TH2); const m=box(g,L,2.6,14,brass,-L/2*Math.cos(TH2)+Math.sin(TH2)*1.3,-L/2*Math.sin(TH2)-1.3,0,0,0,TH2); doors[id]=g; }
  edges.push(-66); for(let i=0;i<edges.length;i+=2) railBar(edges[i+1],y2(edges[i+1]),edges[i],y2(edges[i]),rail,3);
  // 9 幣管
  const stacks={}; for(const id of ['c1','c5','c10']){ const c=COINS[id], x=TUBE[id], r=c.d/2+1.2; const tb=mesh(root,new THREE.CylinderGeometry(r+.7,r+.7,45,32,1,true),mat(0xcfeef0,{r:.05,m:.1,op:.24,ds:true}),x,25,0); torus(st,r+.7,.9,steel,x,47.5,0,Math.PI/2); torus(st,r+.7,.9,steel,x,3.5,0,Math.PI/2);
    const {geo,mats}=coinParts(id); const im=new THREE.InstancedMesh(geo,mats,CAP); im.castShadow=true; root.add(im); im.frustumCulled=false; stacks[id]=im; im.userData.dyn=true;
    const g=group(root,x,0,0); g.userData.y=0; const push=box(g,r*1.7,2,12,brass,0,1.6,-15); cyl(g,5,3,steel,0,-3,-14); doors[id+'p']=push; 
    cyl(st,1.3,8,blk,x+r+2,14,2,0,Math.PI/2); cyl(st,1.3,8,blk,x+r+2,38,2,0,Math.PI/2);
    const l=label(c.name,{bg:'#fff6df',fg:'#123b3a',s:.62}); l.position.set(x,54,14); root.add(l); }
  mech.placeStacks=()=>{ const m=new THREE.Matrix4(), q=new THREE.Quaternion().setFromEuler(new THREE.Euler(Math.PI/2,0,0)); for(const id in stacks){ const c=COINS[id], im=stacks[id]; im.count=mech.stock[id]; for(let i=0;i<im.count;i++){ q.setFromEuler(new THREE.Euler(Math.PI/2,(i*37%11-5)*.004,i*1.3)); m.compose(new THREE.Vector3(TUBE[id]+((i*17%5)-2)*.16,4.5+c.t*(i+.5),((i*13%5)-2)*.16),q,new THREE.Vector3(c.d/2,c.d/2,c.t)); im.setMatrixAt(i,m); } im.instanceMatrix.needsUpdate=true; } };
  mech.placeStacks(); mech.stackY=id=>4.5+COINS[id].t*(mech.stock[id]+.5);
  // 前蓋
  const cover=box(root,206,236,1.4,clear,0,120,20); mech.cover=cover; cover.renderOrder=3;
  // 底座、錢箱框、托盤（實體碰撞由 physics.js 建立）
  const base=mat(0xe9e1cd,{r:.8}), box2=glass(0xd8f0f2,.2);
  box(st,150,50,30,base,28,-32,-8); box(st,250,5,70,mat(0x8a5a36,{r:.6}),-14,-55,6);
  mech.cashBox={x:-105,y:-32,z:0,w:66,h:40,d:52}; const cb=mech.cashBox;
  box(st,cb.w,3,cb.d,steel,cb.x,cb.y-20,cb.z); box(root,cb.w,cb.h,1.5,box2,cb.x,cb.y,cb.z+cb.d/2); box(root,1.5,cb.h,cb.d,box2,cb.x-cb.w/2,cb.y,cb.z); box(st,cb.w,cb.h,2,steel,cb.x,cb.y,cb.z-cb.d/2); box(st,2,cb.h,cb.d,steel,cb.x+cb.w/2,cb.y,cb.z); 
  box(st,30,3,20,rail,-88,-9,-2,0,0,.5).visible=false;
  mech.tray={x:28,y:-40,z:40,w:148,d:60}; const tr=mech.tray; box(st,tr.w,3,tr.d,steel,tr.x,tr.y-11,tr.z); box(st,tr.w,14,2.5,steel,tr.x,tr.y-5,tr.z+tr.d/2); box(st,2.5,14,tr.d,steel,tr.x-tr.w/2,tr.y-5,tr.z); box(st,2.5,14,tr.d,steel,tr.x+tr.w/2,tr.y-5,tr.z); 
  box(st,30,3,28,steel,82,-8,8,0,.5);
  bake(st);
  // 渦電流環
  const eddy=group(root); const em=new THREE.MeshBasicMaterial({color:0xffd34d,transparent:true,opacity:0,depthWrite:false}); const rings=[]; for(let i=0;i<4;i++){ const t=new THREE.Mesh(new THREE.TorusGeometry(1.7+i*1.75,.26,6,40,Math.PI*1.72),em); eddy.add(t); rings.push(t); const a=new THREE.Mesh(new THREE.ConeGeometry(.75,1.7,8),em); a.position.set(1.7+i*1.75,0,0); a.rotation.z=Math.PI; t.add(a); }
  // 標籤與點選
  mech.labels=group(root); for(const p of PARTS){ const l=label(p.n); const off=p.id==='cash'?30:p.id==='pay'?24:23; l.position.set(p.p[0],p.p[1],off); mech.labels.add(l); const o=pick(root,l.scale.x,l.scale.y*1.15,2,p.p[0],p.p[1],off,{type:'part',id:p.id,name:p.n}); }
  const HIT={ anvil:[24,20,-62,170],rail:[70,12,0,152],optic:[24,30,-36,182],lf:[24,24,-5,176],hf:[20,20,18,170],mcu:[56,44,74,210],sol:[30,22,10,124],flap:[34,24,50,114],credit:[30,8,52,103],reject:[28,86,82,50],sort:[120,14,-4,75],tube:[110,42,-8,26],cash:[66,44,-105,-32],slot:[40,34,-62,226],pay:[100,14,-8,-4] };
  for(const id in HIT){ const [w,h,x,y]=HIT[id]; pick(root,w,h,id==='cash'?50:20,x,y,0,{type:'part',id,name:PARTS.find(p=>p.id===id).n}); }

  // ── 狀態更新：全部由時間 t 決定 ──
  let coin=null; mech.setRun=(run)=>{ if(coin) root.remove(coin); mech.run=run; coin=null; if(run){ coin=makeCoin(run.id,1); root.add(coin); mech.coin=coin; } mech.t=0; mech.apply(0,0); };
  const eul=new THREE.Euler(), qa=new THREE.Quaternion(), qb=new THREE.Quaternion(), X=new THREE.Vector3(1,0,0), Zx=new THREE.Vector3(0,0,1);
  mech.apply=(t,time)=>{ const run=mech.run; let a=0,b=0,open=0,dr=null,do_=0,cr=0;
    if(run){ const p=run.at(t); coin.position.set(p.x,p.y,0); qa.setFromAxisAngle(X,p.tilt); qb.setFromAxisAngle(Zx,p.r); coin.quaternion.copy(qa).multiply(qb); mech.pos=p; coin.visible=!(t>=run.T&&mech.hideEnd);
      [a,b]=run.field(t); open=run.open(t); dr=run.res.id; do_=run.door(t); cr=run.res.ok&&Math.abs(t-run.mk.credit)<.03?1:0;
      const e=Math.max(a*Math.abs(run.m.lf)/80,b*Math.abs(run.m.hf)/63); em.opacity=Math.min(1,e*1.5); eddy.visible=e>.03; eddy.position.set(p.x,p.y,run.c.t/2+.8); const sc=run.r/9.5, near=b>a; rings.forEach((r,i)=>{ r.rotation.z=(near?-1:1)*time*(5-i*.6); r.scale.setScalar(sc*(near?1.12:1)); }); em.color.set(run.m.lf<0?0xff6a4d:near?0xd7a6ff:0xffd34d);
      leds.ok.emissiveIntensity=run.res.ok&&t>run.mk.decide?3:.1; leds.no.emissiveIntensity=!run.res.ok&&t>run.mk.decide?3:.1; beams[0].material.opacity=run.beamA(t)?.12:.85; beams[1].material.opacity=run.beamB(t)?.12:.85; }
    else { eddy.visible=false; }
    coils[0].fm.opacity=.2+.55*a; coils[1].fm.opacity=.2+.55*b; coils[0].field.scale.setScalar(1-.18*a+.03*Math.sin(time*7)); coils[1].field.scale.setScalar(1-.18*b+.03*Math.sin(time*19)); 
    flap.rotation.z=-FLAP.a-(Math.PI/2-FLAP.a)*open; plunger.position.x=20-9*open; crM.emissiveIntensity=.15+cr*4;
    for(const id of ['c1','c5','c10']) doors[id].rotation.z=id===dr?1.25*do_:0; };
  mech.push=id=>doors[id+'p'];
  mech.apply(0,0);
}
// 標籤大小隨鏡頭距離調整，近看時不會遮住零件
mech.scaleLabels=d=>{ const k=Math.max(.36,Math.min(1.05,d/7.2)); for(const l of mech.labels.children){ l.userData.s??=l.scale.clone(); l.scale.copy(l.userData.s).multiplyScalar(k); } };
export function label(text,{bg='#123b3a',fg='#fff6df',s=1}={}){
  const probe=document.createElement('canvas').getContext('2d'); probe.font=`800 52px ${FONT}`; const w=Math.ceil(probe.measureText(text).width)+56;
  const t=canvasTex(w,84,(x)=>{ x.fillStyle=bg; x.beginPath(); x.roundRect(2,2,w-4,80,18); x.fill(); x.strokeStyle='rgba(255,246,223,.55)'; x.lineWidth=3; x.stroke(); x.fillStyle=fg; x.font=`800 52px ${FONT}`; x.textBaseline='middle'; x.textAlign='center'; x.fillText(text,w/2,45); });
  const m=new THREE.MeshBasicMaterial({map:t,transparent:true,toneMapped:false}); const o=new THREE.Mesh(new THREE.PlaneGeometry(1,1),m); o.scale.set(w/84*9.5*s,9.5*s,1); o.userData.dyn=true; o.renderOrder=5; return o; }
