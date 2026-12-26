// 街角場景：研究所、夾娃娃店、自助洗衣、販賣機、道路與行人
import { THREE, gsap, scene, mat, glass, glowMat, box, rbox, cyl, ball, torus, plane, tube, mesh, group, canvasTex, sign, signTex, screen, pick, bake, lamp, ticks, FONT, glow, lod } from './core.js';
import { person, people } from './people.js';
import { PRODUCTS } from './data.js';
import { drawLed } from './screens.js';
import { makeCoin } from './coin.js';
import { sfx } from './audio.js';
export const S={ vend:{}, claws:[], washers:[], cars:[], hooks:{} };
const tex=(w,h,rx,ry,draw)=>{ const t=canvasTex(w,h,draw); t.wrapS=t.wrapT=THREE.RepeatWrapping; t.repeat.set(rx,ry); return t; };
const tmat=(t,o={})=>new THREE.MeshStandardMaterial({map:t,roughness:.8,...o});
const tiles=(a,b,rx,ry,line)=>tex(128,128,rx,ry,(x)=>{ x.fillStyle=a; x.fillRect(0,0,128,128); x.fillStyle=b; x.fillRect(0,0,64,64); x.fillRect(64,64,64,64); if(line){ x.strokeStyle=line; x.lineWidth=3; x.strokeRect(0,0,64,64); x.strokeRect(64,64,64,64); x.strokeRect(0,64,64,64); x.strokeRect(64,0,64,64); } });
const ZB=-6.2, ZF=2, FL=.12;

export function buildStreet(){
  const root=group(scene), st=group(root);
  // ── 地面 ──
  const curb=mat(0xb9b4a6,{r:.9}); box(st,54,1.2,37,mat(0x8a9a76,{r:1}),0,-.61,7.5); 
  const asphalt=tmat(tex(256,256,14,2,(x)=>{ x.fillStyle='#565c60'; x.fillRect(0,0,256,256); for(let i=0;i<2600;i++){ x.fillStyle=`rgba(${i%2?255:0},${i%2?255:0},${i%2?255:0},.05)`; x.fillRect((i*73)%256,(i*131)%256,2,2); } }),{roughness:.95}); 
  plane(st,54,7,asphalt,0,.005,9.5,0,-Math.PI/2); const pave=tmat(tex(128,128,27,2,(x)=>{ x.fillStyle='#d3c9b4'; x.fillRect(0,0,128,128); x.strokeStyle='#b5a98f'; x.lineWidth=3; x.strokeRect(0,0,128,64); x.strokeRect(-64,64,128,64); x.strokeRect(64,64,128,64); }));
  box(st,54,.12,4,curb,0,.06,4); plane(st,54,3.8,pave,0,.125,3.9,0,-Math.PI/2); box(st,54,.12,5,curb,0,.06,15.5); plane(st,54,4.8,pave,0,.125,15.6,0,-Math.PI/2); box(st,54,.12,12.6,curb,0,.058,-4.3);
  const white=mat(0xf2efe4,{r:.9}); for(let x=-25;x<27;x+=3) if(x<8.5||x>13.5) box(st,1.5,.01,.12,mat(0xf0c34a),x,.012,9.5); for(let i=0;i<7;i++) box(st,3.2,.012,.5,white,11,.012,6.5+i); for(const [x,z] of [[8.6,7.8],[13.4,11.2]]) box(st,.3,.012,3,white,x,.013,z);
  for(const x of [-20,-4,18]) { cyl(st,.32,.012,mat(0x3c4145,{r:.6,m:.5}),x,.014,8.2); }
  // ── 背景街屋 ──
  const winTex=(a,b)=>canvasTex(256,256,(x)=>{ x.fillStyle=a; x.fillRect(0,0,256,256); for(let r=0;r<4;r++) for(let c=0;c<4;c++){ x.fillStyle=b; x.fillRect(14+c*62,14+r*62,40,36); x.fillStyle='rgba(255,255,255,.25)'; x.fillRect(14+c*62,14+r*62,18,36); } });
  const litTex=canvasTex(256,256,(x)=>{ x.fillStyle='#000'; x.fillRect(0,0,256,256); for(let r=0;r<4;r++) for(let c=0;c<4;c++) if((r*7+c*5)%3){ x.fillStyle='#ffcf86'; x.fillRect(14+c*62,14+r*62,40,36); } });
  [[-22,9.5,6,'#c9b79c','#587782'],[-15,12,7,'#a9bcb6','#46636b'],[-8.2,10,5.6,'#d8c6ad','#5d7d86'],[8,11.5,6,'#b8a58e','#4e6d77'],[14.6,9.2,6.2,'#c4cfc6','#55757e'],[21.6,12.4,6.4,'#cdb39a','#567680']].forEach(([x,h,w,a,b])=>{ const t=winTex(a,b), e=litTex.clone(); for(const q of [t,e]){ q.wrapS=q.wrapT=THREE.RepeatWrapping; q.repeat.set(w/4.4,h/4.4); } e.needsUpdate=true; const m=new THREE.MeshStandardMaterial({map:t,emissiveMap:e,emissive:0xffffff,emissiveIntensity:0,roughness:.85}); glow.push([m,0,.9]); box(st,w,h,3,m,x,h/2,-8.9); box(st,w+.2,.3,3.2,mat(0x8d857a),x,h+.1,-8.9); });
  for(const [x,h] of [[-15,12],[8,11.5],[21.6,12.4]]){ cyl(st,.7,1.3,mat(0xc8d0d3,{r:.25,m:.8}),x,h+1.5,-8.9); for(const a of [-.45,.45]) box(st,.08,.8,.9,mat(0x6b7276),x+a,h+.6,-8.9); }

  // ── 房間外殼 ──
  const room=(x0,x1,h,wall,floor,ceil)=>{ const w=x1-x0,c=(x0+x1)/2,d=ZF-ZB,zc=(ZB+ZF)/2; plane(st,w,d,floor,c,FL+.012,zc,0,-Math.PI/2); plane(st,w,h,wall,c,FL+h/2,ZB,0); plane(st,d,h,wall,x0,FL+h/2,zc,Math.PI/2); plane(st,d,h,wall,x1,FL+h/2,zc,-Math.PI/2); if(ceil) plane(st,w,d,ceil,c,FL+h,zc,0,Math.PI/2); };
  const pillar=mat(0xe9e0cc,{r:.85}), trim=mat(0x173f41,{r:.5});
  const wood=tmat(tex(256,256,5,4,(x)=>{ for(let i=0;i<8;i++){ x.fillStyle=['#c29a68','#b88f5e','#c7a071','#bd9563'][i%4]; x.fillRect(0,i*32,256,31); x.fillStyle='rgba(80,50,20,.25)'; x.fillRect((i*97)%256,i*32,2,31); } }),{roughness:.55});
  room(-6.5,6.5,6.5,mat(0xefe7d6,{r:.95}),wood,null);
  room(-16.5,-6.8,4.1,mat(0xf3d9c4,{r:.95}),tmat(tiles('#f6ead8','#d9674f',8,7)),mat(0xf6f1e6));
  room(9.7,18.7,4.1,mat(0xe3eff0,{r:.95}),tmat(tiles('#eef3f2','#cfe0e0',8,7,'#b8cccc'),{roughness:.35}),mat(0xf8f8f4));
  for(const x of [-16.65,-6.65,6.6,9.6,18.85]) box(st,.36,x===-6.65||x===6.6?6.7:4.4,.4,pillar,x,(x===-6.65||x===6.6?6.7:4.4)/2+.1,ZF);
  // 研究所玻璃屋頂與招牌
  for(let i=0;i<=6;i++) box(st,.1,.16,ZF-ZB,trim,-6.5+i*13/6,6.72,(ZB+ZF)/2); for(const z of [ZB,ZB/2,ZF]) box(st,13.2,.2,.14,trim,0,6.7,z); plane(root,13,8.2,glass(0xcfe8ee,.12),0,6.82,-2.1,0,-Math.PI/2);
  box(st,9.6,1.25,.22,trim,0,7.35,ZF+.05); sign(st,9.4,1.1,'投幣機原理研究所',0,7.35,ZF+.17,{bg:'#173f41',size:86,line:'#d9a441'});
  // 左右樓房二樓
  const facade=(x0,x1,col,line)=>{ const w=x1-x0,c=(x0+x1)/2; const t=tex(128,128,w/1.2,3.4/1.2,(x)=>{ x.fillStyle=col; x.fillRect(0,0,128,128); x.strokeStyle=line; x.lineWidth=2; for(let i=0;i<4;i++) for(let k=0;k<2;k++) x.strokeRect(k*64+(i%2?32:0),i*32,64,32); }); box(st,w,3.4,ZF-ZB,tmat(t),c,5.95,(ZB+ZF)/2); box(st,w+.2,.28,8.5,mat(0xd8cfba),c,7.78,-2.1); box(st,w+.1,.16,.7,mat(0xd8cfba),c,4.3,2.2);
    const n=Math.floor(w/2.4); for(let i=0;i<n;i++){ const x=x0+w*(i+.5)/n, gm=new THREE.MeshStandardMaterial({color:0x5b8790,roughness:.15,metalness:.4,emissive:0xffc777,emissiveIntensity:0}); if(i%3!==1) glow.push([gm,0,.85]); box(st,1.35,1.5,.1,mat(0xf4efe2),x,5.95,2.02); box(st,1.15,1.3,.12,gm,x,5.95,2.04); box(st,.05,1.3,.14,mat(0xf4efe2),x,5.95,2.05);
      if(i%2){ box(st,.8,.55,.4,mat(0xe6e8e6,{r:.5}),x,4.75,2.3); torus(st,.2,.02,mat(0x80888a),x-.1,4.75,2.51,0,0,20); } else { for(let k=0;k<7;k++) box(st,.03,.5,.03,mat(0x3f5b58,{r:.4,m:.5}),x-.6+k*.2,5.3,2.42); box(st,1.3,.04,.04,mat(0x3f5b58,{r:.4,m:.5}),x,5.55,2.42); box(st,1.3,.12,.35,mat(0xa9603f),x,5.1,2.25); for(let k=0;k<4;k++) ball(st,.15,mat(k%2?0x5d9150:0x79a85d,{r:.9,flat:true}),x-.45+k*.3,5.26,2.25); } } };
  facade(-16.8,-6.75,'#c98567','#b8745a'); facade(6.7,19,'#8fb0a6','#7fa197');
  sign(st,8.6,.85,'好運夾娃娃',-11.65,4.78-.42,2.72,{bg:'#c8372d',size:74,line:'#ffe2a6'}); box(st,8.7,.95,.3,mat(0x8f241d),-11.65,4.36,2.55);
  sign(st,7.8,.85,'泡泡自助洗衣',14.2,4.36,2.72,{bg:'#1f6f8f',size:80,line:'#d7f1f5'}); box(st,7.9,.95,.3,mat(0x174f66),14.2,4.36,2.55);
  cyl(st,.8,1.5,mat(0xc8d0d3,{r:.25,m:.8}),-13.5,8.7,-3); cyl(st,.8,1.5,mat(0xc8d0d3,{r:.25,m:.8}),15.5,8.7,-3); 
  // 研究所與洗衣店之間的牆面
  box(st,3.1,4.2,.3,mat(0xd9cdb4,{r:.9}),8.15,2.1,1.86); 
  const poster=plane(st,.72,1.0,tmat(canvasTex(360,500,(x)=>{ x.fillStyle='#f4e7c8'; x.fillRect(0,0,360,500); x.fillStyle='#c8372d'; x.fillRect(0,0,360,110); x.fillStyle='#fff6df'; x.textAlign='center'; x.font=`900 48px ${FONT}`; x.fillText('請自備零錢',180,72); x.fillStyle='#123b3a'; x.font=`800 38px ${FONT}`; ['1','5','10','50'].forEach((s,i)=>{ const a=95+(i%2)*170,b=205+Math.floor(i/2)*150; x.fillStyle=i===0||i===3?'#d0a050':'#b9c0c3'; x.beginPath(); x.arc(a,b,[42,46,54,58][i],0,7); x.fill(); x.fillStyle='#123b3a'; x.fillText(s,a,b+14); }); })),9.05,2.75,2.02);

  lamp(root,0xfff0d8,42,13,0,5.9,-1.0,14); lamp(root,0xffe0c0,26,11,-11.6,3.7,-.8,16); lamp(root,0xe8f6ff,26,11,14.2,3.7,-.8,16); lamp(root,0xffd49a,20,11,3.2,3.9,5.2); lamp(root,0xffd49a,20,11,-9,3.9,5.2);

  vending(root); arcade(root,st); laundry(root,st); streetProps(root,st); traffic(root); folk(root); bake(st); S.root=root; }

// ───────── 販賣機 ─────────
const can=(p,c,x,y,z,i)=>{ const g=group(p,x,y,z,0,true); const al=mat(0xd5dadc,{r:.25,m:.8}), b=mat(c,{r:.35,m:.25}); if(i%2){ cyl(g,.033,.115,b,0,.06,0,0,0,.033,18); cyl(g,.0335,.03,mat(0xfaf5e6),0,.065,0,0,0,.0335,18); cyl(g,.03,.008,al,0,.121,0,0,0,.028,18); } else { cyl(g,.032,.13,b,0,.065,0,0,0,.032,18); cyl(g,.0325,.045,mat(0xfaf5e6),0,.075,0,0,0,.0325,18); cyl(g,.031,.035,b,0,.147,0,0,0,.014,18); cyl(g,.015,.022,mat(0xf4f1e8),0,.175,0,0,0,.015,14); } bake(g,true,false); return g; };
function vending(root){
  const make=(x,main)=>{ const g=group(root,x,FL,2.55,0,true), b=group(g); const shell=mat(main?0xf3ead6:0x2a6f8f,{r:.35,m:.1}), teal=mat(main?0x1b6a68:0xf3ead6,{r:.4,m:.1}), blk=mat(0x1b2224,{r:.6}), steel=mat(0xc3cbd0,{r:.3,m:.8});
    box(b,1.06,1.9,.04,shell,0,.97,-.4); box(b,.04,1.9,.8,shell,-.51,.97,-.02); box(b,.04,1.9,.8,shell,.51,.97,-.02); box(b,1.06,.05,.8,shell,0,1.9,-.02); box(b,1.06,.12,.8,blk,0,.06,-.02); box(b,.98,1.74,.02,mat(0xf7fafa),0,1,-.36); box(b,.03,1.76,.2,shell,.21,1,-.28);
    const strip=glowMat(0xf4fbff,1.1,2.4); box(b,.03,1.4,.03,strip,-.47,1.1,.3); box(b,.03,1.4,.03,strip,.17,1.1,.3);
    const rows=[]; for(let r=0;r<4;r++){ const y=1.5-r*.31; box(b,.68,.02,.6,steel,-.15,y,-.04); const pr=PRODUCTS[r], items=[]; for(let c=0;c<4;c++){ const cx=-.41+c*.172; const sp=group(g,cx,y+.055,-.3,0,true); const pts=[]; for(let i=0;i<=72;i++){ const a=i/72*Math.PI*2*5; pts.push([Math.cos(a)*.042,Math.sin(a)*.042,i/72*.52]); } tube(sp,pts,.0032,steel,120); const list=[]; for(let k=0;k<(main?4:1);k++) list.push(can(g,pr.c,cx,y+.012,.17-k*.125,r+1)); sp.traverse(m=>m.castShadow=false); if(!main) for(const q of [sp,...list]) q.traverse(m=>m.userData.dyn=false); items.push({sp,list,x:cx,y}); } rows.push(items); 
      sign(b,.66,.045,`${pr.n}　${pr.p} 元`,-.15,y-.012,.268,{bg:'#fff6df',fg:'#123b3a',size:52,night:.8}); }
    // 右側機電艙
    const e=group(b,.36,0,.3); box(e,.26,1.7,.02,mat(0xdfe5e4),0,1.02,-.32); box(e,.22,.2,.015,mat(0x17603f),0,1.62,-.3); for(let i=0;i<5;i++) box(e,.03,.03,.02,blk,-.07+i*.035,1.62+(i%2)*.05,-.285); cyl(e,.012,.04,mat(0x2a4c86),.07,1.56,-.28,Math.PI/2);
    box(e,.19,.36,.13,mat(0x1f4a4d,{r:.5}),0,1.16,-.2); box(e,.11,.012,.02,mat(0xe8e4d6),-.015,1.27,-.128,0,0,-.28); torus(e,.016,.004,mat(0xc8703a,{r:.3,m:.8}),-.01,1.292,-.13); torus(e,.012,.003,mat(0xc8703a,{r:.3,m:.8}),.025,1.282,-.13); box(e,.04,.007,.03,mat(0xcf3f30),.05,1.22,-.125,0,0,-.5); for(let i=0;i<3;i++){ cyl(e,.018,.1,mat([0xc08a55,0x9fa7ad,0xa3abb0][i],{r:.3,m:.8}),-.055+i*.05,1.06,-.13); } box(e,.03,.12,.05,mat(0xe8e4d6),-.02,1.4,-.17);
    box(e,.2,.24,.3,mat(0x8f979a,{r:.4,m:.6}),0,.62,-.16); box(e,.05,.04,.01,mat(0xd9a441,{m:.7,r:.3}),0,.66,-.005); tube(e,[[.06,1.5,-.28],[.09,1.4,-.2],[.06,1.34,-.2]],.004,mat(0xd8473a)); tube(e,[[-.06,1.52,-.28],[-.1,1.42,-.2],[-.05,1.34,-.2]],.004,mat(0x3e7ec1)); tube(e,[[0,.98,-.15],[.02,.85,-.12],[0,.74,-.14]],.018,mat(0xe8e4d6));
    // 機門（鉸鏈在左側）
    const door=group(g,-.53,0,.38,0,true), d=group(door,.53,0,0); box(d,1.06,.1,.05,teal,0,1.87,.02); box(d,1.06,.36,.05,teal,0,.23,.02); box(d,.05,1.45,.05,teal,-.505,1.13,.02); box(d,.33,1.45,.05,teal,.365,1.13,.02); 
    sign(d,.9,.085,main?'沁涼飲料　COLD DRINKS':'沁涼飲料',0,1.87,.05,{bg:main?'#1b6a68':'#f3ead6',fg:main?'#fff6df':'#174f66',size:62}); const gl=plane(door,.68,1.42,glass(0xe6f5f7,.1),.39,1.12,.03); 
    const led=screen(d,.24,.1,240,.365,1.7,.05); led.mesh.userData.dyn=true;
    const btns=[]; PRODUCTS.forEach((p,i)=>{ const m=glowMat(p.c,.35,1.2); rbox(d,.24,.055,.02,.008,m,.365,1.58-i*.07,.052); sign(d,.2,.034,`${p.n} ${p.p}`,.365,1.58-i*.07,.0635,{bg:'#fffaf0',fg:'#123b3a',size:110,night:.6}); btns.push(m); });
    rbox(d,.12,.13,.03,.01,steel,.365,1.18,.05); box(d,.006,.06,.01,blk,.365,1.18,.067); box(d,.05,.02,.008,mat(0xcf3f30),.365,1.13,.067); rbox(d,.05,.09,.03,.01,steel,.365,1.03,.05); cyl(d,.012,.05,blk,.365,1.04,.08,Math.PI/2); rbox(d,.14,.1,.03,.012,blk,.365,.88,.05); box(d,.1,.05,.005,glowMat(0x3f8fc4,.5,1.2),.365,.88,.067); rbox(d,.16,.13,.03,.015,steel,.365,.62,.05); box(d,.12,.085,.01,blk,.365,.62,.064);
    box(d,.62,.17,.01,blk,-.13,.24,.048); const flap=group(door,.4,.325,.055,0,true); box(flap,.6,.16,.008,mat(0x3a4a4c,{r:.3,m:.4}),0,-.08,0);
    bake(d); bake(b); const o={g,door,flap,rows,led,open:false,busy:false};
    if(main){ pick(door,.7,1.4,.1,.39,1.12,.05,{type:'vend',name:'販賣機：點一下開關機門'}); PRODUCTS.forEach((p,i)=>pick(door,.25,.066,.06,.895,1.58-i*.07,.07,{type:'buy',i,name:`購買${p.n}（${p.p} 元）`})); pick(door,.16,.17,.08,.895,1.17,.07,{type:'insert',name:'投幣口：投入 10 元'}); pick(door,.1,.13,.08,.895,1.03,.08,{type:'refund',name:'退幣桿'}); pick(door,1,.36,.08,.53,.23,.05,{type:'vend',name:'取物口'}); }
    else bake(g), pick(g,1.1,1.9,.85,0,.95,0,{type:'talk',name:'另一台販賣機',title:'第二台販賣機',text:'同一條街上的機台，常會使用相同規格的投幣器。壞掉時整組抽換，維修人員不必在現場慢慢調整。'}); return o; };
  Object.assign(S.vend,make(7.45,true)); lod(S.vend.g,S.vend.rows.flat().flatMap(i=>[i.sp,...i.list]),13,()=>S.vend.busy); const v2=make(8.72,false); drawLed(v2.led.ctx,v2.led.w,v2.led.h,'25','請投幣'); v2.led.up(); S.vend.show=(a,b)=>{ const l=S.vend.led; drawLed(l.ctx,l.w,l.h,a,b); l.up(); }; S.vend.show('0 元','請投幣');
  S.vend.setOpen=v=>{ if(S.vend.open===v) return; S.vend.open=v; sfx.thud(); gsap.to(S.vend.door.rotation,{y:v?-1.95:0,duration:1.5,ease:'power2.inOut'}); };
  S.vend.drop=(r,cb)=>{ const V=S.vend; if(V.busy) return false; V.busy=true; const it=V.rows[r][V.n=((V.n??-1)+1)%4], first=it.list[0], z0=first.position.z, y0=first.position.y; sfx.motor(1.5); gsap.to(it.sp.rotation,{z:'-='+Math.PI*2,duration:1.5,ease:'none'});
    it.list.forEach((c,k)=>gsap.to(c.position,{z:'+=.125',duration:1.5,ease:'none'})); gsap.to(first.position,{y:.17,duration:.42,delay:1.42,ease:'power2.in',onComplete:()=>sfx.thud()}); gsap.to(first.rotation,{x:1.57,duration:.4,delay:1.42});
    gsap.to(V.flap.rotation,{x:-1.1,duration:.35,delay:2.3}); gsap.to(first.position,{z:.62,duration:.5,delay:2.45,onComplete:()=>cb&&cb()}); gsap.to(first.position,{y:1.0,duration:.7,delay:3}); gsap.to(first.rotation,{x:0,y:3,duration:.7,delay:3}); gsap.to(V.flap.rotation,{x:0,duration:.35,delay:3.1});
    gsap.to(first.scale,{x:.001,y:.001,z:.001,duration:.3,delay:4.6,onComplete:()=>{ it.list.push(it.list.shift()); first.position.set(it.x,y0,z0-.375); gsap.to(first.scale,{x:1,y:1,z:1,duration:.3}); V.busy=false; }}); return true; };
}

// ───────── 夾娃娃店 ─────────
function toy(p,c,x,y,z,s=1,kind=0){ const g=group(p,x,y,z,x*7,true); g.scale.setScalar(s); const m=mat(c,{r:.95}), k=mat(0x1d1713,{r:.3}), w=mat(0xfff6ea,{r:.95}); ball(g,.075,m,0,.07,0,1,.95,.9); ball(g,.062,m,0,.175,0); ball(g,.03,w,0,.16,.045,1,.75,.8); ball(g,.008,k,-.022,.19,.055); ball(g,.008,k,.022,.19,.055); ball(g,.007,k,0,.17,.069);
  for(const e of [-1,1]){ if(kind===0) ball(g,.022,m,e*.045,.228,0); else if(kind===1) ball(g,.02,m,e*.028,.27,0,.75,2.4,.6); else ball(g,.03,m,e*.066,.17,0,.5,1.2,.8); ball(g,.026,m,e*.07,.09,.02); ball(g,.03,m,e*.04,.012,.04); } bake(g,true,false); return g; }
function arcade(root,st){ const cols=[0xe4574b,0x2f8f8b,0xe9a93a]; const steel=mat(0xc3cbd0,{r:.3,m:.8}), blk=mat(0x1b2224);
  [-13.6,-11,-8.4].forEach((x,i)=>{ const g=group(root,x,FL,.3,0,true), b=group(g), c=mat(cols[i],{r:.4}); box(b,1.1,.78,1.1,c,0,.39,0); box(b,1.1,.3,1.1,c,0,2.1,0); for(const a of [-.52,.52]) for(const z of [-.52,.52]) box(b,.06,1.2,.06,steel,a,1.36,z); box(b,1.0,.02,1.0,mat(0xfaf3e4),0,.79,0); box(b,.3,.012,.3,blk,-.34,.803,.34); box(b,.02,.16,.32,glass(0xffffff,.35),-.18,.88,.34); box(b,.32,.16,.02,glass(0xffffff,.35),-.34,.88,.18);
    plane(g,1.04,1.18,glass(0xe6f5f7,.1),0,1.37,.54); plane(g,1.04,1.18,glass(0xe6f5f7,.1),-.54,1.37,0,-Math.PI/2); plane(g,1.04,1.18,glass(0xe6f5f7,.1),.54,1.37,0,Math.PI/2); plane(b,1.04,1.18,mat(0xfff1d8),0,1.37,-.5);
    sign(b,1.0,.22,['軟綿綿樂園','毛茸茸星球','抱抱森林'][i],0,2.1,.56,{bg:'#fff6df',fg:'#'+cols[i].toString(16),size:130}); box(b,1,.03,.03,glowMat(0xfff2cf,.9,2.6),0,1.93,.5);
    rbox(b,1.1,.1,.3,.03,steel,0,.82,.68); cyl(b,.014,.14,blk,-.2,.93,.7); ball(b,.032,mat(0xcf3f30,{r:.3}),-.2,1.01,.7); cyl(b,.045,.03,glowMat(0xf2c14e,.5,1.6),.05,.885,.7); rbox(b,.16,.24,.05,.015,steel,.32,.56,.56); box(b,.008,.06,.01,blk,.32,.61,.59); box(b,.3,.22,.02,blk,-.32,.28,.555);
    const led=screen(b,.2,.09,200,.32,.75,.565); drawLed(led.ctx,led.w,led.h,'10 元','一次'); led.up();
    const gan=group(g,0,1.88,0,0,true); box(gan,1.0,.03,.04,steel,0,0,0); const car=group(gan,0,0,0,0,true); box(car,.12,.06,.12,blk,0,0,0); const rope=box(car,.012,1,.012,steel,0,-.1,0); rope.scale.y=.2; rope.userData.dyn=true; const claw=group(car,0,-.22,0,0,true); cyl(claw,.04,.07,steel,0,0,0); const fs=[]; for(let k=0;k<3;k++){ const f=group(claw,0,-.03,0,k*2.094,true), q=group(f,0,0,.03,0,true); box(q,.014,.12,.01,steel,0,-.05,.03,0,-.5); box(q,.014,.09,.01,steel,0,-.13,.035,0,.5); fs.push(q); }
    const toys=[]; const tc=[0xe9a0a8,0xf1cf6a,0x9cc6d8,0xb79bd6,0xa9cf8f,0xe8b58a]; for(let k=0;k<13;k++){ const a=[(k%4)*.24-.24+(k%3)*.03,Math.floor(k/4)*.25-.38]; if(a[0]<-.1&&a[1]>.05) continue; toys.push(toy(g,tc[(k+i)%6],a[0],.8,a[1],1.05,(k+i)%3)); }
    bake(b); const M={g,car,gan,rope,claw,fs,toys,busy:false}; S.claws.push(M); lod(g,toys,13,()=>M.busy); pick(g,1.15,2.25,1.35,0,1.12,.1,{type:'claw',i,name:'夾娃娃機：點一下開始玩'}); });
  S.playClaw=(i,cb)=>{ const M=S.claws[i]; if(M.busy) return; M.busy=true; sfx.credit(); const t=M.toys[Math.floor(Math.random()*M.toys.length)], home=t.position.clone(), win=Math.random()<.55, tl=gsap.timeline({onComplete:()=>{M.busy=false;}}); const down=1.88-(home.y+.34);
    const setD=d=>{ M.claw.position.y=-d; M.rope.scale.y=d; M.rope.position.y=-d/2; }, o={d:.22}; const up=()=>setD(o.d); sfx.motor(2);
    tl.to(M.car.position,{x:home.x,duration:1.1}).to(M.gan.position,{z:home.z,duration:.9},'<.3').to(M.fs.map(f=>f.rotation),{x:-.55,duration:.3}).to(o,{d:down,duration:1.1,onUpdate:up}).to(M.fs.map(f=>f.rotation),{x:.12,duration:.35,onComplete:()=>sfx.clink(.4)}).to(o,{d:.22,duration:1.1,onUpdate:up}); tl.to(t.position,{y:'+='+(down-.22),duration:1.1},'<');
    if(win) tl.to(M.car.position,{x:-.34,duration:.9}).to(M.gan.position,{z:.34,duration:.9},'<').to(t.position,{x:-.34,z:.34,duration:.9},'<').to(M.fs.map(f=>f.rotation),{x:-.55,duration:.2}).to(t.position,{y:.45,duration:.45,ease:'power2.in',onComplete:()=>{sfx.win();cb&&cb(true);}}).to(t.scale,{x:.001,y:.001,z:.001,duration:.2}).call(()=>{t.position.copy(home);}).to(t.scale,{x:1.05,y:1.05,z:1.05,duration:.3,delay:1});
    else tl.to(M.fs.map(f=>f.rotation),{x:-.3,duration:.12}).to(t.position,{y:home.y,duration:.42,ease:'bounce.out',onComplete:()=>{sfx.thud();cb&&cb(false);}}); 
    tl.to(M.car.position,{x:0,duration:.7}).to(M.gan.position,{z:0,duration:.7},'<').to(M.fs.map(f=>f.rotation),{x:0,duration:.2}); };
  // 後排機台與兌幣機、比較式投幣器展示
  for(let i=0;i<4;i++){ const x=-15.2+i*2.0; const b=group(st,x,FL,-4.6); box(b,1.05,2.1,.95,mat(cols[(i+1)%3],{r:.4}),0,1.05,0); box(b,.86,.95,.02,mat(0xfff1d8),0,1.35,.478); for(let k=0;k<5;k++) ball(b,.12,mat([0xe9a0a8,0xf1cf6a,0x9cc6d8,0xb79bd6,0xa9cf8f][k],{r:.95}),-.32+k*.16,1.0+(k%2)*.1,.43); box(b,.9,.04,.02,glowMat(0xfff2cf,.9,2.4),0,1.88,.49); }
  const ex=group(root,-7.35,FL,-2.4,-.25,true), eb=group(ex); box(eb,.6,1.9,.6,mat(0x31566f,{r:.4}),0,.95,0); sign(eb,.5,.14,'兌幣機',0,1.72,.31,{size:150,bg:'#fff6df',fg:'#31566f'}); box(eb,.2,.05,.02,blk,0,1.35,.31); box(eb,.3,.18,.04,steel,0,.7,.31); const xl=screen(eb,.36,.15,240,0,1.52,.306); drawLed(xl.ctx,xl.w,xl.h,'100 元','換 10 枚 10 元'); xl.up(); bake(eb); pick(ex,.7,1.95,.7,0,.97,0,{type:'talk',name:'兌幣機',title:'兌幣機',text:'吃進紙鈔後，由紙鈔辨識器確認真偽，再從大型的旋轉式退幣器（hopper）一枚一枚推出硬幣，出口的光學感測器負責計數。'});
  // 扭蛋機
  const G=group(root,-15.6,FL,2.9,.2,true); S.caps=[]; for(let r=0;r<2;r++) for(let c=0;c<3;c++){ const b=group(G,c*.52,r*.78,0), col=[0xe4574b,0x2f8f8b,0xe9a93a][(r+c)%3]; box(b,.5,.76,.46,mat(col,{r:.4}),0,.38,0); box(b,.42,.34,.02,mat(0xfaf3e4),0,.53,.232); for(let k=0;k<9;k++) ball(b,.05,mat([0xf1cf6a,0x9cc6d8,0xe9a0a8,0xa9cf8f][(k+r)%4],{r:.3}),-.15+(k%4)*.1,.42+Math.floor(k/4)*.09,.235); cyl(b,.07,.03,steel,.08,.22,.24,Math.PI/2); box(b,.12,.12,.02,blk,-.13,.14,.235); const kn=group(b,.08,.22,.265,0,true); rbox(kn,.11,.03,.03,.01,mat(0xfff6df),0,0,0); S.caps.push(kn); }
  const capB=group(G,0,0,0,0,true); ball(capB,.055,mat(0xe4574b,{r:.25}),0,0,0); capB.visible=false; bake(G); pick(G,1.6,1.6,.6,.52,.78,0,{type:'gacha',name:'扭蛋機：點一下轉動旋鈕'});
  S.gacha=()=>{ const i=Math.floor(Math.random()*6), k=S.caps[i], c=i%3,r=Math.floor(i/3); sfx.clink(); gsap.to(k.rotation,{z:'-='+Math.PI*2,duration:1.1,ease:'power1.inOut',onComplete:()=>{ sfx.thud(); capB.visible=true; capB.position.set(c*.52-.13,r*.78+.14,.25); gsap.to(capB.position,{z:.75,duration:.6}); gsap.to(capB.position,{y:.06,duration:.6,ease:'bounce.out'}); gsap.delayedCall(3,()=>capB.visible=false); }}); };
  // 鯨魚搖搖車
  const R=group(root,-7.7,FL,3.7,-.35,true); rbox(R,.9,.26,.6,.05,mat(0xe9a93a,{r:.4}),0,.13,0); const wh=group(R,0,.42,0,0,true), wb=mat(0x3f86b8,{r:.35}); ball(wh,.42,wb,0,.16,0,.72,.62,1.25); ball(wh,.4,mat(0xf6f2e6,{r:.4}),0,.08,.02,.66,.45,1.2); for(const e of [-1,1]){ ball(wh,.045,mat(0xffffff),e*.24,.26,.32); ball(wh,.025,mat(0x1d1713),e*.265,.27,.345); ball(wh,.15,wb,e*.36,.05,.05,1.1,.3,.6); ball(wh,.14,wb,e*.12,.36,-.62,.9,.3,.7); } ball(wh,.12,wb,0,.28,-.52,.8,1,1.3); cyl(wh,.012,.34,steel,0,.55,.22,0,Math.PI/2); box(wh,.3,.05,.3,mat(0xcf3f30),0,.39,-.08); bake(wh); S.whale=wh; S.whaleOn=0; pick(R,.95,1,1.3,0,.5,0,{type:'whale',name:'鯨魚搖搖車：點一下投幣'});
}

// ───────── 自助洗衣 ─────────
function laundry(root,st){ const steel=mat(0xc3cbd0,{r:.25,m:.85}), blk=mat(0x1b2224);
  for(let i=0;i<4;i++) for(let r=0;r<2;r++){ const x=10.9+i*1.55, y=FL+r*1.62, g=group(root,x,y,-5.3,0,true), b=group(g); rbox(b,1.42,1.58,1.3,.04,mat(r?0xf2f4f3:0xdfe8ea,{r:.35,m:.15}),0,.79,0); torus(b,.43,.055,steel,0,.72,.67,0,0,40); cyl(b,.42,.04,mat(0x2a3437),0,.72,.645,Math.PI/2); box(b,1.3,.2,.02,blk,0,1.42,.655); const dr=group(g,0,.72,.64,0,true); for(let k=0;k<3;k++) box(dr,.05,.36,.03,steel,Math.sin(k*2.09)*.2,Math.cos(k*2.09)*.2,.03,0,0,-k*2.09); const cl=[0xe4574b,0xf1cf6a,0x5f9fc4,0xf6f2e6,0xa9cf8f]; for(let k=0;k<5;k++) ball(dr,.13,mat(cl[(k+i)%5],{r:.95}),Math.cos(k*1.26)*.2,Math.sin(k*1.26)*.2,.05,1,.7,.4); bake(dr); const gl=mesh(g,new THREE.SphereGeometry(.41,28,10,0,Math.PI*2,0,.62),glass(0xbfe0ea,.25),0,.72,.36,Math.PI/2); gl.scale.set(1.65,1,1.65);
    const led=screen(b,.42,.15,240,-.36,1.42,.668); rbox(b,.13,.16,.04,.012,steel,.5,1.42,.67); box(b,.008,.07,.01,blk,.5,1.43,.692); for(let k=0;k<3;k++) cyl(b,.025,.02,glowMat([0x59e08d,0xf2c14e,0xff7a62][k],.5,1.4),.08+k*.09,1.42,.668,Math.PI/2); bake(b); const w={dr,led,time:[1520,0,844,0,0,2110,0,365][i*2+r],v:0,last:-1}; S.washers.push(w); pick(g,1.42,1.6,1.4,0,.79,0,{type:'wash',i:i*2+r,name:r?'烘衣機：投幣加時間':'洗衣機：投幣加時間'}); }
  box(st,2.6,.45,.7,mat(0xb98f5e,{r:.6}),13.4,.45,-1.2); box(st,.1,.35,.6,steel,12.3,.28,-1.2); box(st,.1,.35,.6,steel,14.5,.28,-1.2); const bk=group(st,14,FL,-1.2); cyl(bk,.24,.34,mat(0x7fb3c4,{r:.6}),0,.73,0,0,0,.29); for(let k=0;k<4;k++) ball(bk,.13,mat([0xf6f2e6,0xe9a0a8,0xf1cf6a,0x9cc6d8][k],{r:.95}),Math.cos(k*1.6)*.12,.93,Math.sin(k*1.6)*.12,1.1,.7,1);
  sign(st,2.1,1.15,'10 元 = 6 分鐘',17.5,2.6,-6.15,{bg:'#fff6df',fg:'#174f66',size:112,sub:'投幣後時間自動累加'}); box(st,.9,1.6,.6,mat(0xe9a93a,{r:.4}),17.6,.92,-5.7); sign(st,.76,.2,'洗劑販賣',17.6,1.5,-5.39,{size:140,bg:'#fff6df',fg:'#8a5a16'}); for(let k=0;k<4;k++) box(st,.15,.22,.05,mat([0x3f8fc4,0x59a868,0xe4574b,0xb79bd6][k]),17.3+k*.2,1.12,-5.39);
}

// ───────── 街道物件 ─────────
function streetProps(root,st){ const pole=mat(0x2f4a4a,{r:.5,m:.4}), steel=mat(0xc3cbd0,{r:.3,m:.8}), blk=mat(0x1b2224);
  const tree=(x,z,s)=>{ const g=group(st,x,FL,z); g.scale.setScalar(s); cyl(g,.16,1.9,mat(0x7a5a3d,{r:.95}),0,.95,0,0,0,.1,10); box(g,1.1,.14,1.1,mat(0x9c8f78),0,.05,0); [[0,2.6,0,.95],[.6,2.3,.2,.7],[-.6,2.35,-.1,.72],[.1,2.3,-.6,.68],[-.1,2.25,.6,.68],[.2,3.2,.1,.62]].forEach(([a,b,c,r],i)=>mesh(g,new THREE.IcosahedronGeometry(r,1),mat([0x4f8a4a,0x66a052,0x5a944c][i%3],{r:.95,flat:true}),a,b,c)); };
  tree(-18.5,5,1.1); tree(-4.6,5.1,.8); tree(20.8,4.4,1.1); for(const x of [-21,-12,-3,17,24]) tree(x,15.8,1);
  const lampPost=(x,z,f)=>{ const g=group(st,x,FL,z); cyl(g,.06,4.2,pole,0,2.1,0,0,0,.045,12); cyl(g,.13,.3,pole,0,.15,0); box(g,.06,.06,1,pole,0,4.15,f*.45); rbox(g,.24,.09,.5,.03,pole,0,4.14,f*.95); box(g,.18,.02,.42,glowMat(0xffe3ae,.3,4),0,4.085,f*.95); }; lampPost(3.2,5.6,1); lampPost(-9,5.6,1); lampPost(-18,13.6,-1); lampPost(5,13.6,-1); lampPost(19.6,5.6,1);
  // 長椅
  const bn=group(st,1.0,FL,4.6); for(let i=0;i<4;i++) box(bn,1.7,.04,.1,mat(0xb27c46,{r:.6}),0,.46,-.18+i*.12); for(let i=0;i<3;i++) box(bn,1.7,.1,.03,mat(0xb27c46,{r:.6}),0,.62+i*.13,-.27); for(const e of [-.7,.7]){ box(bn,.06,.46,.45,pole,e,.23,0); box(bn,.06,.5,.05,pole,e,.7,-.3); }
  // 公用電話
  const ph=group(root,-5.6,FL,3.2,.1,true), pb=group(ph); box(pb,.12,2.1,.12,pole,0,1.05,-.2); box(pb,.7,.05,.6,mat(0x2f8f5b),0,2.12,0); box(pb,.03,.9,.5,glass(0xcfe8ee,.3),-.34,1.6,0); box(pb,.03,.9,.5,glass(0xcfe8ee,.3),.34,1.6,0); rbox(pb,.36,.56,.2,.03,mat(0x2f8f5b,{r:.4}),0,1.4,-.05); for(let i=0;i<12;i++) box(pb,.045,.035,.01,steel,.0+(i%3)*.06,1.42-Math.floor(i/3)*.05,.055); box(pb,.16,.05,.01,glowMat(0x9fe0b0,.5,1.3),.06,1.55,.055); box(pb,.006,.05,.01,blk,.13,1.63,.055); const hs=rbox(pb,.06,.28,.07,.025,blk,-.13,1.42,.09); tube(pb,[[-.13,1.28,.09],[-.16,1.1,.12],[-.06,1.0,.1],[0,1.14,.05]],.008,blk); sign(pb,.6,.16,'公用電話',0,2.24,.28,{size:170,bg:'#2f8f5b'}); bake(pb); pick(ph,.75,2.3,.7,0,1.15,0,{type:'talk',name:'公用電話',title:'投幣式公用電話',text:'公用電話把投入的硬幣先暫存在軌道裡，通話時依時間一枚一枚收進錢箱；沒有接通就掛斷，暫存的硬幣會退回。這種暫存設計也用在許多販賣機上。',snd:1});
  // 停車收費器
  const pk=group(root,5.6,FL,5.55,Math.PI,true); cyl(pk,.05,1.1,pole,0,.55,0); rbox(pk,.24,.42,.17,.05,mat(0x31566f,{r:.4}),0,1.3,0); box(pk,.15,.08,.01,glowMat(0x9fe0b0,.5,1.3),0,1.4,.088); box(pk,.006,.05,.01,blk,.05,1.27,.088); torus(pk,.03,.007,steel,-.04,1.26,.09); pick(pk,.45,1.6,.45,0,.8,0,{type:'talk',name:'停車收費器',title:'停車收費器',text:'早期的停車收費器是純機械式：投幣後轉動旋鈕，硬幣的直徑決定齒輪能轉多少格，也就決定了可以停多久。',snd:1});
  // 花盆、招牌、垃圾桶、貓
  for(const x of [-6.2,6.1]) { cyl(st,.26,.42,mat(0xa9603f),x,.33,2.5,0,0,.32); for(let k=0;k<6;k++) ball(st,.16,mat(k%2?0x5d9150:0xe07a8a,{r:.95,flat:true}),x+Math.cos(k)*.16,.65+(k%3)*.07,2.5+Math.sin(k)*.16); }
  const ab=group(st,-2.9,FL,2.95,.3); box(ab,.7,1.05,.04,mat(0x6b4a2d),0,.55,0,0,-.16); const bd=sign(ab,.62,.9,'今日導覽',0,.58,.035,{bg:'#25453f',size:150,sub:'一枚硬幣的旅程'}); bd.rotation.x=-.16; const cr=group(st,9.75,FL,3.1); cyl(cr,.2,.75,mat(0x2f8f8b),0,.37,0); cyl(cr,.21,.05,blk,0,.76,0);
  const cat=group(root,1.45,FL+.48,4.55,.3,true), cm=mat(0xe39a4b,{r:.95}), cw=mat(0xfff6ea,{r:.95}); ball(cat,.12,cm,0,.13,0,.9,1.1,1.15); ball(cat,.08,cm,0,.3,.07); ball(cat,.035,cw,0,.28,.13); for(const e of [-1,1]){ mesh(cat,new THREE.ConeGeometry(.03,.06,8),cm,e*.045,.38,.06); ball(cat,.01,blk,e*.03,.31,.14); ball(cat,.03,cw,e*.05,.03,.1); } const tail=group(cat,0,.05,-.12,0,true); tube(tail,[[0,0,0],[.08,.02,-.1],[.18,.12,-.1],[.2,.24,-.06]],.022,cm); bake(cat); S.cat={cat,tail,j:0}; pick(cat,.4,.5,.45,0,.2,0,{type:'cat',name:'店貓「銅板」'});
  // 機車
  const sc=(x,z,c)=>{ const g=group(st,x,FL-.12,z,Math.PI/2+.15); for(const e of [-.55,.55]){ torus(g,.2,.065,blk,e,.25,0,0,0,20); cyl(g,.12,.06,steel,e,.25,0,Math.PI/2); } const m=mat(c,{r:.3,m:.2}); rbox(g,.62,.3,.28,.1,m,-.36,.55,0); rbox(g,.7,.1,.26,.04,blk,-.32,.76,0); box(g,.46,.06,.26,blk,.12,.32,0); rbox(g,.12,.62,.3,.05,m,.42,.62,0); cyl(g,.02,.6,blk,.4,1.0,0,Math.PI/2); ball(g,.07,glowMat(0xfff2cf,.3,1.6),.49,.82,0); for(const e of [-.24,.24]){ cyl(g,.008,.16,steel,.38,1.08,e); ball(g,.05,steel,.38,1.18,e,.4,1,1); } }; sc(-1.2,5.45,0xcf3f30); sc(-.2,5.45,0x3b7a78); sc(16,5.3,0xe9a93a);
}

// ───────── 交通 ─────────
function traffic(root){ const blk=mat(0x1b2224), pole=mat(0x2f4a4a,{r:.5,m:.4}); const lights=[]; for(const [x,z,ry] of [[14.0,5.7,Math.PI/2],[8.0,13.3,-Math.PI/2]]){ const g=group(root,x,FL,z,0,true), b=group(g); cyl(b,.06,3.4,pole,0,1.7,0); rbox(b,.95,.34,.2,.05,blk,0,3.35,0,ry); const ms=[0xff4433,0xffc33d,0x3ddc7a].map((c,i)=>{ const m=new THREE.MeshStandardMaterial({color:c,emissive:c,emissiveIntensity:.1}); const o=group(g,0,3.35,0,ry,true); cyl(o,.11,.03,m,-.28+i*.28,0,.11,Math.PI/2); return m; }); bake(b); lights.push(ms); }
  S.light={t:0,red:false}; 
  const car=(c,kind)=>{ const g=group(root,0,0,0,0,true), b=group(g), m=mat(c,{r:.25,m:.35}), gl=mat(0x2b3f47,{r:.1,m:.6}), wheels=[]; let L=3.7;
    if(kind==='bus'){ L=7.2; rbox(b,L,2.2,2,.16,m,0,1.6,0); box(b,L-.5,.75,2.02,gl,0,1.95,0); box(b,.04,.9,1.7,gl,L/2-.01,1.9,0); box(b,L,.12,2.02,mat(0xfff6df),0,1.2,0); sign(b,1.4,.26,'零錢公車 10',1.4,2.55,1.02,{size:140,bg:'#14100c',fg:'#ffb648'}); }
    else if(kind==='truck'){ L=4.6; rbox(b,3,1.7,1.8,.06,mat(0xf3ead6),-.75,1.45,0); rbox(b,1.4,1.35,1.75,.14,m,1.5,1.2,0); box(b,.5,.5,1.77,gl,1.7,1.5,0); sign(b,2.5,.7,'收款保全',-.75,1.5,.91,{size:200,bg:'#31566f'}); const s=sign(b,2.5,.7,'收款保全',-.75,1.5,-.91,{size:200,bg:'#31566f'},Math.PI); }
    else { rbox(b,L,.62,1.6,.18,m,0,.62,0); rbox(b,2.0,.58,1.42,.2,gl,-.15,1.12,0); rbox(b,1.7,.08,1.36,.03,m,-.15,1.4,0); }
    for(const e of [-.55,.55]){ box(b,.05,.14,.3,glowMat(0xfff2cf,.5,3),L/2,.72,e); box(b,.05,.12,.28,glowMat(0xd8362a,.4,2),-L/2,.75,e); } const r=kind?.42:.32; for(const x of [-L*.32,L*.32]) for(const z of [-.72,.72]){ const w=group(g,x,r,z*(kind?1.18:1),0,true); cyl(w,r,.2,blk,0,0,0,Math.PI/2); cyl(w,r*.5,.21,mat(0xc3cbd0,{r:.3,m:.8}),0,0,0,Math.PI/2,0,r*.5,6); wheels.push(w); } bake(b); const o={g,L,wheels,r,v:0,max:kind==='bus'?4.4:5.6}; pick(g,L,1.8,1.9,0,1,0,{type:'car',name:kind==='truck'?'收款保全車':kind==='bus'?'零錢公車':'汽車',car:o}); return o; };
  const put=(o,lane,x)=>{ o.dir=lane?1:-1; o.g.position.set(x,0,lane?11.2:7.8); o.g.rotation.y=lane?0:Math.PI; S.cars.push(o); }; put(car(0xc8372d),1,-20); put(car(0x2f7f9f,'bus'),1,-6); put(car(0xf0ead8),0,20); put(car(0x31566f,'truck'),0,2); put(car(0x4f7f5a),1,-44); put(car(0xe9a93a),0,46);
  ticks.push((dt)=>{ const Lg=S.light; Lg.t=(Lg.t+dt)%22; const s=Lg.t<11?2:Lg.t<13?1:0; Lg.red=s===0; Lg.walk=s===0&&Lg.t<18.5; for(const ms of lights) ms.forEach((m,i)=>m.emissiveIntensity=i===s?2.4:.06);
    for(const c of S.cars){ const x=c.g.position.x*c.dir, stop=(c.dir>0?8.2:-13.8); let lim=1e9; if(s<2&&x+c.L/2<stop+.2) lim=stop-c.L/2; for(const o of S.cars) if(o!==c&&o.dir===c.dir){ const ox=o.g.position.x*o.dir; if(ox>x) lim=Math.min(lim,ox-o.L/2-c.L/2-1.6); } const gap=lim-x, tv=Math.max(0,Math.min(c.max,gap*1.1)); c.v+=(tv-c.v)*Math.min(1,dt*(tv<c.v?4:1.1)); if(gap<.05) c.v=0; const dx=c.v*dt; c.g.position.x+=dx*c.dir; for(const w of c.wheels) w.rotation.z-=dx/c.r; if(x>64) c.g.position.x=-64*c.dir; } });
}

// ───────── 人物 ─────────
function folk(root){ const p=group(root,0,FL,0,0,true);
  S.eng=person(p,3.25,-1.1,-.5,{id:'eng',name:'工程師阿哲',coat:0xf7f8f6,top:0x3b6f9f,bottom:0x3a4450,glasses:true,mode:'tap'});
  S.stu=person(p,6.62,3.55,2.55,{id:'stu',name:'學生小安',top:0xf4f1e6,bottom:0x2f3f63,skirt:true,long:true,bag:0xc8502e,s:.95,mode:'insert',short:true});
  person(p,-9.75,1.2,.3,{id:'boss',name:'店長阿美',top:0xe9a93a,apron:0x2f5f5c,long:true,hair:0x5a3422,mode:'hold',s:.96});
  person(p,16.7,-2.6,-2.5,{id:'wash',name:'陳伯伯',top:0x7c9a7a,bottom:0x6b6250,hair:0xc9c9c4,old:true,mode:'idle',s:.97});
  const kid=person(p,-7.72,3.62,-.35,{id:'kid',name:'小朋友樂樂',top:0xf1cf6a,bottom:0x3f86b8,s:.62,mode:'sit',short:true,hat:0xcf3f30}); kid.g.position.y=.3; S.kid=kid; person(p,-6.75,4.35,-1.9,{id:'walk',name:'樂樂的媽媽',top:0xb9788a,bottom:0x4a5568,long:true,s:.96,mode:'hold'});
  person(p,-1.6,-1.6,.75,{id:'stu',name:'參觀的學生',top:0x5f9fc4,bottom:0x2f3f63,s:.96,short:true,bag:0x3a4450,mode:'hold'}).g.position.set(-3.35,0,-1.35);
  const w=(path,o)=>{ const q=person(p,path[0][0],path[0][1],0,o); q.path=path; q.i=1; return q; };
  w([[-22,4.7],[23,4.7],[23,4.2],[-22,4.2]],{id:'walk',name:'行人',top:0xc8502e,bottom:0x34414f,v:1.1}); w([[18,3.9],[-19,3.9],[-19,4.4],[18,4.4]],{id:'walk',name:'行人',top:0x5b6fa8,bottom:0x2b2f38,long:true,skirt:true,s:.95,v:.95}); w([[-20,14.6],[22,14.6],[22,15.2],[-20,15.2]],{id:'walk',name:'行人',top:0x7a9a5a,bottom:0x4a3f36,hat:0xe8dcc0,v:1});
  const gate=(P,q)=>{ const z=P.g.position.z, x=P.g.position.x; if(Math.abs(x-11)<.6&&((z<5.75&&z>5.2&&q[1]>10)||(z>13.3&&z<13.8&&q[1]<8))) return S.light.walk; return true; };
  const c1=w([[11,5.4],[11,13.7],[16,14.3],[11,13.6],[11,5.3],[9.5,4.9]],{id:'walk',name:'過馬路的行人',top:0xe4b04a,bottom:0x3b4a57,bag:0x2f8f8b,v:1.9}); c1.gate=gate; S.col=w([[8.2,4.2],[-10,3.2],[-10,3.6],[8.2,4.2]],{id:'col',name:'收款員小林',top:0x31566f,bottom:0x26323c,hat:0x26323c,bag:0x8a5a36,v:.8});
  ticks.push(()=>{ const z=c1.g.position.z; c1.g.position.y=z>6.05&&z<12.95?-.12:0; });
}

// 其他動態
ticks.push((dt,t)=>{ for(const [i,w] of S.washers.entries()){ const on=w.time>0; if(on) w.time=Math.max(0,w.time-dt); w.v+=((on?(i%2?3.2:4.6):0)-w.v)*Math.min(1,dt*1.2); w.dr.rotation.z-=w.v*dt; const s=Math.ceil(w.time); if(s!==w.last){ w.last=s; const l=w.led; drawLed(l.ctx,l.w,l.h,on?`${Math.floor(s/60)}:${String(s%60).padStart(2,'0')}`:'10 元',on?'運轉中':'請投幣',on?'#7fe0ff':'#ffb648'); l.up(); } }
  if(S.whale){ S.whaleOn=Math.max(0,S.whaleOn-dt); const k=Math.min(1,S.whaleOn), a=Math.sin(t*3.4)*.16*k; S.whale.rotation.x=a; S.whale.position.y=.42+Math.abs(Math.sin(t*3.4))*.05*k; if(S.kid) S.kid.g.rotation.x=a; }
  if(S.cat){ S.cat.tail.rotation.y=Math.sin(t*1.6)*.5; S.cat.j=Math.max(0,S.cat.j-dt); S.cat.cat.position.y=FL+.48+Math.sin(Math.min(1,S.cat.j)*Math.PI)*.3; } });
