// Rapier 剛體物理：錢箱、退幣托盤與找零硬幣
import RAPIER from '@dimforge/rapier3d-compat';
import { THREE, scene, ticks } from './core.js';
import { COINS } from './data.js';
import { K, mech, toWorld } from './mech.js';
import { makeCoin } from './coin.js';
let W=null; const bodies=[]; let acc=0; export const phys={ ready:false, onHit:null };
const fixed=(x,y,z,w,h,d,rx=0)=>{ const p=toWorld(x,y,z), q=new THREE.Quaternion().setFromEuler(new THREE.Euler(rx,0,0)); W.createCollider(RAPIER.ColliderDesc.cuboid(w*K/2,h*K/2,d*K/2).setTranslation(p.x,p.y,p.z).setRotation(q).setFriction(.45).setRestitution(.25)); };
export async function initPhysics(){ await RAPIER.init(); W=new RAPIER.World({x:0,y:-9.81,z:0}); W.timestep=1/60;
  for(const [b,front] of [[mech.cashBox,true],[mech.tray,false]]){ const wall=8, h=front?b.h:70; const fl=front?b.y-20:b.y-11; 
    fixed(b.x,fl-2.5,b.z,b.w+16,8,b.d+16); fixed(b.x-b.w/2-wall/2,fl+h/2,b.z,wall,h+10,b.d+16); fixed(b.x+b.w/2+wall/2,fl+h/2,b.z,wall,h+10,b.d+16); fixed(b.x,fl+h/2,b.z-b.d/2-wall/2,b.w+16,h+10,wall); fixed(b.x,fl+h/2,b.z+b.d/2+wall/2,b.w+16,h+10,wall); }
  phys.ready=true;
  ticks.push(dt=>{ acc=Math.min(acc+dt,.1); let n=0; while(acc>=1/60&&n++<4){ W.step(); acc-=1/60; } for(const b of bodies){ if(b.rb.isSleeping()) continue; const p=b.rb.translation(), q=b.rb.rotation(); b.o.position.set(p.x,p.y,p.z); b.o.quaternion.set(q.x,q.y,q.z,q.w); 
      const v=b.rb.linvel(), sp=Math.hypot(v.x,v.y,v.z); if(b.sp-sp>1.1&&phys.onHit) phys.onHit(Math.min(1,(b.sp-sp)/3)); b.sp=sp; if(p.y<-3) b.dead=true; } for(let i=bodies.length-1;i>=0;i--) if(bodies[i].dead) drop(i); }); }
const drop=i=>{ const b=bodies[i]; W.removeRigidBody(b.rb); scene.remove(b.o); bodies.splice(i,1); };
export function spawn(id,where,x,y,z,v=[0,0,0],q){ if(!W) return; const c=COINS[id], p=toWorld(x,y,z); 
  const same=bodies.filter(b=>b.where===where); if(same.length>=(where==='cash'?46:22)) drop(bodies.indexOf(same[0]));
  const o=makeCoin(id,K); scene.add(o); const e=q||new THREE.Quaternion().setFromEuler(new THREE.Euler(Math.random()*.5,Math.random()*.5,0));
  const rb=W.createRigidBody(RAPIER.RigidBodyDesc.dynamic().setTranslation(p.x,p.y,p.z).setRotation(e).setLinvel(...v).setAngvel({x:Math.random()*4-2,y:Math.random()*3-1.5,z:Math.random()*4-2}).setCcdEnabled(true).setLinearDamping(.08).setAngularDamping(.35));
  // Rapier 圓柱軸向為 y，轉 90° 對齊硬幣的 z 軸
  W.createCollider(RAPIER.ColliderDesc.cylinder(Math.max(c.t*K/2,.014),c.d/2*K).setRotation({x:Math.SQRT1_2,y:0,z:0,w:Math.SQRT1_2}).setDensity(c.plastic?1:7).setFriction(.35).setRestitution(.3),rb);
  o.position.copy(p); o.quaternion.copy(e); bodies.push({rb,o,where,sp:0}); }
export const clearCoins=where=>{ for(let i=bodies.length-1;i>=0;i--) if(!where||bodies[i].where===where) drop(i); };
export const countCoins=()=>bodies.length;
export const bodyInfo=()=>bodies.map(b=>[b.where,b.o.position.toArray().map(v=>+v.toFixed(2)),b.rb.isSleeping()]);
