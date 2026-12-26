import { THREE, canvasTex, FONT } from './core.js';
import { COINS } from './data.js';
const cache={};
// 幣面為原創示意圖案，只標出面額，不仿製真實幣面
function face(id){ const c=COINS[id], hex=v=>'#'+v.toString(16).padStart(6,'0');
  const paint=(x,w,bump)=>{ const R=w/2, base=bump?'#777':hex(c.col), lo=bump?'#444':'rgba(0,0,0,.28)', hi=bump?'#ccc':'rgba(255,255,255,.35)';
    x.fillStyle=base; x.fillRect(0,0,w,w); x.translate(R,R);
    if(c.ring!==undefined&&!bump){ x.fillStyle=hex(c.ring); x.beginPath(); x.arc(0,0,R,0,7); x.arc(0,0,R*.68,0,7,true); x.fill(); }
    x.lineWidth=w*.045; x.strokeStyle=hi; x.beginPath(); x.arc(0,0,R*.94,0,7); x.stroke(); x.lineWidth=w*.012; x.strokeStyle=lo; x.beginPath(); x.arc(0,0,R*.88,0,7); x.stroke();
    if(id==='iron'){ x.strokeStyle=lo; for(let i=0;i<60;i++){ x.lineWidth=1+i%3; x.beginPath(); x.arc(0,0,R*(.5+.45*((i*37%60)/60)),i,i+1.2); x.stroke(); } }
    else { x.strokeStyle=lo; x.lineWidth=w*.01; for(let i=0;i<48;i++){ x.rotate(Math.PI/24); x.beginPath(); x.moveTo(0,-R*.8); x.lineTo(0,-R*.72); x.stroke(); }
      x.textAlign='center'; x.textBaseline='middle'; x.font=`900 ${w*(c.face.length>2?.34:.5)}px ${FONT}`; x.fillStyle=lo; x.fillText(c.face,w*.012,w*.04); x.fillStyle=bump?'#eee':'rgba(255,255,255,.72)'; x.fillText(c.face,0,w*.025); } };
  const map=canvasTex(256,256,(x,w)=>paint(x,w,false)), bump=canvasTex(256,256,(x,w)=>paint(x,w,true)); bump.colorSpace=THREE.NoColorSpace; return {map,bump}; }
export function coinParts(id){ if(cache[id]) return cache[id]; const c=COINS[id], f=face(id), metal=c.plastic?0:.88, rough=c.plastic?.45:.38;
  const M=o=>new THREE.MeshStandardMaterial({metalness:metal,roughness:rough,...o}); const side=M({color:c.ring??c.col}), top=M({map:f.map,bumpMap:f.bump,bumpScale:2.2});
  let geo; if(c.hole){ const s=new THREE.Shape(); s.absarc(0,0,1,0,Math.PI*2); const h=new THREE.Path(); h.absarc(0,0,c.hole/(c.d/2),0,Math.PI*2,true); s.holes.push(h);
    geo=new THREE.ExtrudeGeometry(s,{depth:1,bevelEnabled:false,curveSegments:40}); geo.translate(0,0,-.5); const uv=geo.attributes.uv, p=geo.attributes.position; for(let i=0;i<uv.count;i++) uv.setXY(i,p.getX(i)/2+.5,p.getY(i)/2+.5); return cache[id]={geo,mats:[top,side]}; }
  geo=new THREE.CylinderGeometry(1,1,1,48); geo.rotateX(Math.PI/2); return cache[id]={geo,mats:[side,top,top]}; }
// 軸向為 z 的硬幣，k 為每毫米對應的場景單位
export function makeCoin(id,k){ const {geo,mats}=coinParts(id), c=COINS[id], o=new THREE.Mesh(geo,mats); o.scale.set(c.d/2*k,c.d/2*k,c.t*k); o.castShadow=true; o.receiveShadow=true; o.userData.dyn=true; return o; }
