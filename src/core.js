import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import gsap from 'gsap';
export { THREE, gsap };

export const mobile = matchMedia('(pointer:coarse)').matches || innerWidth < 760;
export const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
export let renderer, scene, camera, controls, sun, hemi, sky;
export const ticks = [];            // 每幀更新函式 (dt, time)
export const picks = [];            // 可點選的碰撞盒
export const glow = [];             // 夜間發光材質
export const FONT = '"Noto Sans TC","PingFang TC","Microsoft JhengHei","Noto Sans CJK TC",sans-serif';

export function initCore(canvas){
  renderer = new THREE.WebGLRenderer({ canvas, antialias:true, powerPreference:'high-performance' });
  renderer.setPixelRatio(Math.min(devicePixelRatio, mobile?1.6:2));
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
  // 不透明物件由近到遠繪製，被擋住的像素不必計算
  renderer.setOpaqueSort((a,b)=>a.groupOrder-b.groupOrder||a.renderOrder-b.renderOrder||a.z-b.z||a.id-b.id);
  scene = new THREE.Scene(); scene.fog = new THREE.Fog(0xcfe3ea, 60, 175);
  camera = new THREE.PerspectiveCamera(42, 1, .08, 260); camera.position.set(16,14,30);
  controls = new OrbitControls(camera, canvas);
  Object.assign(controls, { enableDamping:true, dampingFactor:.07, minDistance:1.1, maxDistance:90, maxPolarAngle:1.53, zoomSpeed:.9, rotateSpeed:mobile?.75:.6, screenSpacePanning:true });
  controls.touches = { ONE:THREE.TOUCH.ROTATE, TWO:THREE.TOUCH.DOLLY_PAN };
  const pm = new THREE.PMREMGenerator(renderer); scene.environment = pm.fromScene(new RoomEnvironment(), .04).texture; scene.environmentIntensity = .42;
  hemi = new THREE.HemisphereLight(0xdcefff, 0x8a7a63, 1.0); scene.add(hemi);
  sun = new THREE.DirectionalLight(0xfff0d6, 2.9); sun.position.set(14,26,22); sun.target.position.set(1,0,1); scene.add(sun, sun.target);
  sun.castShadow = true; sun.shadow.mapSize.set(mobile?1536:3072, mobile?1536:3072);
  Object.assign(sun.shadow.camera, { left:-26,right:26,top:20,bottom:-24,near:4,far:80 }); sun.shadow.bias=-.0004; sun.shadow.normalBias=.03;
  const g = new THREE.SphereGeometry(150,32,16);
  sky = new THREE.Mesh(g, new THREE.ShaderMaterial({ side:THREE.BackSide, depthWrite:false, fog:false,
    uniforms:{ a:{value:new THREE.Color(0x6fb0d2)}, b:{value:new THREE.Color(0xe9f1ea)}, n:{value:0} },
    vertexShader:'varying vec3 p;void main(){p=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:`varying vec3 p;uniform vec3 a,b;uniform float n;float h(vec3 q){return fract(sin(dot(floor(q*420.),vec3(12.9,78.2,37.7)))*43758.5);}
      void main(){vec3 c=mix(b,a,smoothstep(-.02,.55,p.y));c+=n*step(.9992,h(p))*step(.05,p.y)*.7;gl_FragColor=vec4(c,1.);
      #include <colorspace_fragment>
      }` }));
  sky.renderOrder=-1; scene.add(sky);
}

// ───────── 材質與形狀工具 ─────────
const mc = new Map();
export function mat(color, o={}){
  const key = color+JSON.stringify(o); if(mc.has(key)) return mc.get(key);
  const { r=.75, m=0, e=0, ei=0, op=1, ds=false, flat=false } = o;
  const x = new THREE.MeshStandardMaterial({ color, roughness:r, metalness:m, emissive:e, emissiveIntensity:ei, transparent:op<1, opacity:op, side:ds?THREE.DoubleSide:THREE.FrontSide, flatShading:flat, depthWrite:op>=1 });
  mc.set(key,x); return x;
}
export const glass = (c=0xcfe8ee, op=.16) => mat(c,{ r:.06, m:.1, op });
export function glowMat(color, day=.35, night=2.2){ const x=new THREE.MeshStandardMaterial({ color, emissive:color, emissiveIntensity:day, roughness:.5 }); glow.push([x,day,night]); return x; }
export function mesh(p, geo, m, x=0,y=0,z=0, rx=0,ry=0,rz=0){
  const o=new THREE.Mesh(geo,m); o.position.set(x,y,z); o.rotation.set(rx,ry,rz);
  const tr=!Array.isArray(m)&&m.transparent; o.castShadow=!tr; o.receiveShadow=!tr; p.add(o); return o; }
const gc = new Map();
const G = (k,f)=>{ if(!gc.has(k)) gc.set(k,f()); return gc.get(k); };
export const box=(p,w,h,d,m,x,y,z,ry=0,rx=0,rz=0)=>mesh(p,G('b'+[w,h,d],()=>new THREE.BoxGeometry(w,h,d)),m,x,y,z,rx,ry,rz);
export const rbox=(p,w,h,d,r,m,x,y,z,ry=0)=>mesh(p,G('r'+[w,h,d,r],()=>new RoundedBoxGeometry(w,h,d,3,r)),m,x,y,z,0,ry,0);
export const cyl=(p,r,h,m,x,y,z,rx=0,rz=0,r2=r,n=24)=>mesh(p,G('c'+[r,h,r2,n],()=>new THREE.CylinderGeometry(r2,r,h,n)),m,x,y,z,rx,0,rz);
export const ball=(p,r,m,x,y,z,sx=1,sy=1,sz=1)=>{ const o=mesh(p,G('s'+r,()=>r<.05?new THREE.SphereGeometry(r,9,7):r<.2?new THREE.SphereGeometry(r,16,11):new THREE.SphereGeometry(r,24,16)),m,x,y,z); o.scale.set(sx,sy,sz); return o; };
export const torus=(p,r,t,m,x,y,z,rx=0,ry=0,n=40)=>mesh(p,G('t'+[r,t,n],()=>new THREE.TorusGeometry(r,t,10,n)),m,x,y,z,rx,ry);
export function plane(p,w,h,m,x,y,z,ry=0,rx=0){ const o=mesh(p,G('p'+[w,h],()=>new THREE.PlaneGeometry(w,h)),m,x,y,z,rx,ry); o.castShadow=false; return o; }
export function tube(p,pts,r,m,seg=24){ const c=new THREE.CatmullRomCurve3(pts.map(q=>new THREE.Vector3(...q))); return mesh(p,new THREE.TubeGeometry(c,seg,r,7),m); }
export function group(p,x=0,y=0,z=0,ry=0,dyn=false){ const g=new THREE.Group(); g.position.set(x,y,z); g.rotation.y=ry; g.userData.dyn=dyn; p.add(g); return g; }

export function canvasTex(w,h,draw){
  const c=document.createElement('canvas'); c.width=w; c.height=h; const x=c.getContext('2d'); draw&&draw(x,w,h);
  const t=new THREE.CanvasTexture(c); t.colorSpace=THREE.SRGBColorSpace; t.anisotropy=8; t.userData={x,w,h}; return t; }
export function signTex(text, {w=1024,h=200,bg='#123b3a',fg='#fff6df',size=120,sub='',line=''}={}){
  return canvasTex(w,h,(x)=>{ x.fillStyle=bg; x.fillRect(0,0,w,h); if(line){x.strokeStyle=line;x.lineWidth=10;x.strokeRect(12,12,w-24,h-24);}
    x.fillStyle=fg; x.textAlign='center'; x.textBaseline='middle'; let s=size; do{ x.font=`900 ${s}px ${FONT}`; s-=4; }while(x.measureText(text).width>w*.88);
    x.fillText(text,w/2,sub?h*.4:h*.53); if(sub){ x.font=`600 ${Math.round(size*.36)}px ${FONT}`; x.fillText(sub,w/2,h*.8); } }); }
export function sign(p,w,h,text,x,y,z,o={},ry=0){ const t=signTex(text,{w:Math.round(1024),h:Math.round(1024*h/w),...o});
  const m=new THREE.MeshStandardMaterial({ map:t, emissiveMap:t, emissive:0xffffff, emissiveIntensity:.12, roughness:.6 }); glow.push([m,.12,o.night??1.1]); return plane(p,w,h,m,x,y,z,ry); }
// 即時更新的螢幕
export function screen(p,w,h,px,x,y,z,ry=0,bright=.95){ const t=canvasTex(px,Math.round(px*h/w)); 
  const m=new THREE.MeshBasicMaterial({ map:t, toneMapped:false }); m.color.setScalar(bright); const o=plane(p,w,h,m,x,y,z,ry); o.receiveShadow=false; o.userData.dyn=true;
  return { mesh:o, ctx:t.userData.x, w:t.userData.w, h:t.userData.h, up(){ t.needsUpdate=true; } }; }

export function pick(parent,w,h,d,x,y,z,info){ const o=new THREE.Mesh(G('b'+[w,h,d],()=>new THREE.BoxGeometry(w,h,d)),new THREE.MeshBasicMaterial()); o.visible=false; o.position.set(x,y,z); o.userData={dyn:true,info}; parent.add(o); picks.push(o); return o; }

// 合併靜態網格，減少繪製次數。vc 為真時把純色材質也併成一個（顏色寫進頂點）
const vcMat=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.7});
export function bake(root,vc=false,cast=true){
  root.updateMatrixWorld(true); const inv=root.matrixWorld.clone().invert(), map=new Map(), kill=[];
  (function walk(o){ for(const c of o.children){ if(c.userData.dyn||!c.visible) continue;
    if(c.isMesh&&!c.isInstancedMesh&&!Array.isArray(c.material)&&!c.material.transparent){ const pure=vc&&!c.material.map; const k=pure?'vc':c.material.uuid+c.castShadow+c.receiveShadow; if(!map.has(k)) map.set(k,[]); map.get(k).push(c); }
    walk(c); } })(root);
  for(const list of map.values()){ const pure=vc&&!list[0].material.map; if(list.length<2&&!pure) continue;
    const gs=list.map(o=>{ let g=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone(); for(const a of Object.keys(g.attributes)) if(!['position','normal','uv',...(o.material.vertexColors?['color']:[])].includes(a)) g.deleteAttribute(a); g.applyMatrix4(new THREE.Matrix4().multiplyMatrices(inv,o.matrixWorld)); g.clearGroups(); if(pure&&!(o.material.vertexColors&&g.attributes.color)){ const n=g.attributes.position.count, a=new Float32Array(n*3), q=o.material.color; for(let i=0;i<n;i++) a.set([q.r,q.g,q.b],i*3); g.setAttribute('color',new THREE.BufferAttribute(a,3)); } return g; });
    const mg=mergeGeometries(gs); mg.computeBoundingSphere(); const ce=mg.boundingSphere.center.clone(); mg.translate(-ce.x,-ce.y,-ce.z); const m=new THREE.Mesh(mg,pure?vcMat:list[0].material); m.position.copy(ce); m.castShadow=pure?cast:list[0].castShadow; m.receiveShadow=list[0].receiveShadow; root.add(m); m.userData.dyn=true; kill.push(...list); }
  for(const o of kill){ if(o.children.length){ o.geometry=new THREE.BufferGeometry(); } else o.removeFromParent(); }
}

// 遠看時用一個合併網格取代一整組小物件，靠近或正在動作時換回真實物件
export function lod(root,items,dist,busy=()=>false){ const tmp=group(root); for(const o of items){ const c=o.clone(true); c.traverse(q=>{ q.userData={}; q.castShadow=false; if(Array.isArray(q.material)) q.material=q.material[0]; }); tmp.add(c); } bake(tmp,true,false); tmp.visible=false; tmp.userData.dyn=true; const w=new THREE.Vector3(); let far=null;
  ticks.push(()=>{ root.getWorldPosition(w); const f=camera.position.distanceTo(w)>dist&&!busy(); if(f===far) return; far=f; tmp.visible=f; for(const o of items) o.visible=!f; }); }

// ───────── 鏡頭 ─────────
export const view = { panel:{r:0,b:0,t:0}, busy:false, follow:null };
export const HOME = { p:[.5,1.6,4.6], az:12, el:24, d:37 };
export function fit(){ const w=innerWidth,h=innerHeight,{r,b,t}=view.panel; const vw=w-r, vh=h-b-t;
  renderer.setSize(w,h,false); camera.aspect=w/h; camera.setViewOffset(w,h,r/2,(b-t)/2,w,h); camera.updateProjectionMatrix();
  view.k=Math.min(3.4,Math.max(h/vh,1.28*h/vw)); view.kh=Math.max(h/vh,1.58*h/vw); }
export function fly(cam, dur=2.2){
  const c = cam==='home'?HOME:Array.isArray(cam)?{p:cam[0],az:cam[1],el:cam[2],d:cam[3]}:cam;
  const a=c.az*Math.PI/180,e=c.el*Math.PI/180; let d=c.d*((cam==='home'?view.kh:view.k)||1); d=Math.min(d,cam==='home'?84:c.d*3);
  const t=new THREE.Vector3(...c.p), q=t.clone().add(new THREE.Vector3(Math.sin(a)*Math.cos(e),Math.sin(e),Math.cos(a)*Math.cos(e)).multiplyScalar(d));
  view.follow=null; gsap.killTweensOf([camera.position,controls.target]); if(reduced) dur=.01;
  const far=camera.position.distanceTo(q); if(dur>.1) dur=Math.min(3.4,Math.max(1.2,far*.12+1));
  // 固定鏡頭與目標的插值，避免中途翻轉
  gsap.to(camera.position,{x:q.x,y:q.y,z:q.z,duration:dur,ease:'power2.inOut'}); gsap.to(controls.target,{x:t.x,y:t.y,z:t.z,duration:dur,ease:'power2.inOut'});
}
export function setNight(on){
  const c=(o,v)=>{const q=new THREE.Color(v);gsap.to(o,{r:q.r,g:q.g,b:q.b,duration:1.4});};
  c(sky.material.uniforms.a.value,on?0x0a1a33:0x6fb0d2); c(sky.material.uniforms.b.value,on?0x2c4157:0xe9f1ea); c(scene.fog.color,on?0x1b2c3e:0xcfe3ea); c(sun.color,on?0x8fb0dc:0xfff0d6);
  gsap.to(sky.material.uniforms.n,{value:on?1:0,duration:1.4}); gsap.to(sun,{intensity:on?.5:2.9,duration:1.4}); gsap.to(hemi,{intensity:on?.45:1,duration:1.4}); gsap.to(scene,{environmentIntensity:on?.26:.42,duration:1.4});
  for(const [m,d,n] of glow) gsap.to(m,{emissiveIntensity:on?n:d,duration:1.4});
  for(const l of nightLights) gsap.to(l,{intensity:on?l.userData.on:l.userData.off||0,duration:1.4});
}
export const nightLights=[];
export function lamp(p,color,on,dist,x,y,z,off=0){ const l=new THREE.PointLight(color,off,dist,1.8); l.position.set(x,y,z); l.userData={on,off,dyn:true}; p.add(l); nightLights.push(l); return l; }
