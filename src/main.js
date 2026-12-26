import { THREE, gsap, renderer, scene, camera, controls, initCore, ticks, picks, view, fit, fly, setNight, mobile, sun } from './core.js';
import { COINS, CHAPTERS, PARTS, PEOPLE, PRODUCTS, QUIZ, WIN, KNOWN } from './data.js';
import { buildPlaza } from './plaza.js';
import { buildRun, CAP, TUBE, skin, measure } from './kinematics.js';
import { buildStreet, S } from './street.js';
import { buildLab } from './lab.js';
import { buildMech, mech, toWorld, K } from './mech.js';
import { initPhysics, phys, spawn, clearCoins, countCoins, bodyInfo } from './physics.js';
import { tickPeople, clearView } from './people.js';
import { drawScope, drawMCU, drawTubes } from './screens.js';
import { audio, startAudio, sfx, setMusic } from './audio.js';
import { speech, speak, stop as hush, prime, hasVoice } from './speech.js';
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const store={ get(k,d){ try{ return JSON.parse(localStorage.getItem('coin3d.'+k))??d; }catch{ return d; } }, set(k,v){ try{ localStorage.setItem('coin3d.'+k,JSON.stringify(v)); }catch{} } };
const step=(p,t)=>new Promise(r=>{ $('#load i').style.width=p+'%'; $('#loadt').textContent=t; setTimeout(r,30); });

const st={ credit:0, cashN:0, cashV:0, okN:0, noN:0, sold:0, stock:mech.stock };
const R={ playing:false, slow:12, a:0, b:0, loop:false, demo:false, hold:0, ei:0, queue:[] };
let tab='tour', sheet=true, ch=0, line=0, touring=false, started=false, followOn=false, night=false;

async function boot(){
  if(!window.WebGL2RenderingContext) { fail('這個瀏覽器不支援 WebGL 2，請更新瀏覽器後再試。'); return; }
  try{ await step(10,'準備光源與鏡頭'); initCore($('#c')); layout();
    await step(30,'搭建街角與店面'); buildStreet(); await step(55,'組裝投幣器模型'); buildMech(S.root); await step(70,'布置研究所'); buildLab(S.root,st); await step(77,'布置演化廣場與城市'); buildPlaza(S.root);
    await step(84,'啟動物理引擎'); await initPhysics(); phys.onHit=v=>sfx.clink(v); for(let i=0;i<12;i++) dropCash(i%4===0?'c10':'c50',i);
  }catch(e){ console.error(e); fail('3D 場景載入失敗。請重新整理，或確認瀏覽器已開啟硬體加速。'); return; }
  buildUI(); fly('home',.01); await step(100,'完成'); $('#load').hidden=true; $('#go').hidden=false; renderer.setAnimationLoop(frame);
  const q=new URLSearchParams(location.search).get('ch'); if(q!==null) begin(false,+q); }
function fail(m){ $('#load').hidden=true; $('#err').hidden=false; $('#err').textContent=m; }
const dropCash=(id,i=0)=>spawn(id,'cash',-105+(Math.random()*24-12),2+i*5,(Math.random()*16-8),[0,-.2,0]);

// ───────── 主迴圈 ─────────
let last=0;
function frame(ms){ const dt=Math.min(.06,(ms-last)/1000||.016); last=ms; const t=ms/1000; tick(dt,t); renderer.render(scene,camera); adapt(ms); }
// 解析度會依流暢度下降，也會在順暢時恢復。載入與切換分頁時的短暫卡頓不列入計算。
const Q={ k:1, base:0, t0:0, n:0, warm:0, good:0, bad:0, cap:1, last:0 };
function adapt(ms){ const gap=ms-Q.last; Q.last=ms; if(!Q.base){ Q.base=renderer.getPixelRatio(); Q.warm=ms+6000; } if(gap>400||document.hidden){ Q.warm=Math.max(Q.warm,ms+2500); } if(ms<Q.warm){ Q.t0=ms; Q.n=0; return; } Q.n++; if(ms-Q.t0<1600) return; const f=Q.n*1000/(ms-Q.t0); Q.t0=ms; Q.n=0;
  if(f<27){ Q.good=0; if(++Q.bad>=2&&Q.k>.56){ Q.bad=0; Q.cap=Math.max(.56,Q.k*.86); Q.k=Math.max(.56,Q.k*.8); setQ(); } } else { Q.bad=0; if(f>50&&Q.k<Q.cap){ if(++Q.good>=3){ Q.good=0; Q.k=Math.min(Q.cap,Q.k*1.18); setQ(); } } else Q.good=0; if(f>50&&++Q.up>8){ Q.up=0; Q.cap=1; } } }
Q.up=0; function setQ(){ if(Q.off) return; renderer.setPixelRatio(Math.max(.75,Q.base*Q.k)); fit(); }
function tick(dt,t){ for(const f of ticks) f(dt,t); tickPeople(dt,t); runTick(dt,t);
  if(followOn&&mech.run&&mech.pos&&R.playing){ const w=toWorld(mech.pos.x,mech.pos.y,0), k=1-Math.exp(-dt*4), d=w.sub(controls.target).multiplyScalar(k); controls.target.add(d); camera.position.add(d); }
  controls.update(); clearView(camera.position,controls.target); if(camera.position.y<.35) camera.position.y=.35; const L=mech.labels; if(L){ const d=camera.position.distanceTo(toWorld(0,120)); L.visible=showLabels&&d<13; if(L.visible) mech.scaleLabels(camera.position.distanceTo(controls.target)/Math.sqrt(view.k||1)); }
  sun.shadow.autoUpdate=false; const every=Q.k<.8?4:mobile?3:2; if((sh=(sh+1)%every)===0) sun.shadow.needsUpdate=true; placeMap(); }
let showLabels=true, uiAcc=0, sh=0;
function runTick(dt,t){ const run=mech.run; let ph=null;
  if(run&&R.playing){ if(R.hold>0){ R.hold-=dt; if(R.hold<=0){ if(R.loop){ mech.t=R.a; R.ei=run.ev.findIndex(e=>e[0]>=R.a); if(R.ei<0) R.ei=run.ev.length; } else { R.playing=false; nextQueued(); } } }
    else { mech.t+=dt/R.slow; while(R.ei<run.ev.length&&run.ev[R.ei][0]<=mech.t&&run.ev[R.ei][0]<=R.b+1e-4) fire(run.ev[R.ei++],run); if(mech.t>=R.b){ mech.t=R.b; R.hold=R.loop?1.5:.5; } ph=run.at(mech.t); } }
  mech.apply(mech.t,t); if(run){ const [a,b]=run.field(mech.t); sfx.roll(ph?ph.v:0,ph?a:0,ph?b:0); }
  uiAcc+=dt; if(uiAcc>.07&&sheet){ uiAcc=0; refresh(); } }
function fire([,n],run){ const real=!R.demo; if(n==='clink') sfx.clink(.7); else if(n==='slot') sfx.slot(); else if(n==='beam') sfx.beam(); else if(n==='accept') sfx.accept(); else if(n==='deny') sfx.deny();
  else if(n==='credit'){ sfx.credit(); if(real){ st.credit+=run.c.val; st.okN++; showCredit('收到 '+run.c.name); } }
  else if(n==='stack'){ sfx.clink(1); if(real){ st.stock[run.id]=Math.min(CAP,st.stock[run.id]+1); mech.placeStacks(); mech.hideEnd=true; } }
  else if(n==='cash'){ mech.hideEnd=true; spawn(run.id,'cash',-88,-8,0,[-.7,-1.8,0]); if(real){ st.cashN++; st.cashV+=run.c.val; } }
  else if(n==='return'){ mech.hideEnd=true; spawn(run.id,'tray',82,-6,18,[0,-1.2,1.1]); if(real){ st.noN++; showCredit('已退回'); } } 
  if(real&&(n==='accept'||n==='deny')) result(run); }
const showCredit=m=>S.vend.show(st.credit+' 元',m||'請投幣');
export function start(id,{demo=false,from='start',to='end',loop=false}={}){ const inTube=id in TUBE; const run=buildRun(id,{full:inTube&&st.stock[id]>=CAP,stackY:inTube?mech.stackY(id):20}); mech.hideEnd=false; mech.setRun(run); R.a=run.mk[from]??0; R.b=run.mk[to]??run.T; if(to==='sort') R.b+=.06; R.demo=demo; R.loop=loop; R.hold=0; mech.t=R.a; R.ei=run.ev.findIndex(e=>e[0]>=R.a); if(R.ei<0) R.ei=run.ev.length; R.playing=true; return run; }
function insert(id){ if(touring) pauseTour(); if(mech.run&&R.playing&&!R.demo){ if(R.queue.length<6){ R.queue.push(id); toast(`${COINS[id].name}排隊中，前面還有 ${R.queue.length} 枚`); } return; } $('#res').innerHTML='量測中…'; R.slow=+$('#spd [aria-pressed=true]').dataset.s; start(id); }
function nextQueued(){ if(R.queue.length) insert(R.queue.shift()); }
function result(run){ const ok=run.res.ok; $('#res').innerHTML=`<b class="${ok?'ok':'no'}">${ok?'接受':'退幣'}</b>　${run.res.why}`; }

// ───────── 找零與購買 ─────────
let payTL=null;
function payCoins(list,{restore=false}={}){ if(payTL&&payTL.isActive()) payTL.progress(1); payTL=gsap.timeline(); for(const id of ['c1','c5','c10']) mech.push(id).position.z=-15; list.forEach((id,i)=>{ const p=mech.push(id), at=i*.85; payTL.to(p.position,{z:3,duration:.32,ease:'power1.in',onStart:()=>sfx.motor(.6),onComplete:()=>{ if(st.stock[id]>0&&!restore) st.stock[id]--; mech.placeStacks(); sfx.clink(.8); const q=new THREE.Quaternion().setFromEuler(new THREE.Euler(Math.PI/2,0,0)); spawn(id,'tray',Math.max(-28,TUBE[id]),-3,20,[(Math.random()-.5)*.3,.1,1.1],q); }},at).to(p.position,{z:-15,duration:.35},at+.36); }); return payTL; }
function makeChange(v){ const s={...st.stock}, out=[]; for(const id of ['c10','c5','c1']) while(v>=COINS[id].val&&s[id]>0){ s[id]--; v-=COINS[id].val; out.push(id); } return v===0?out:null; }
function refund(){ if(!st.credit){ toast('目前沒有可以退的金額'); return; } const l=makeChange(st.credit); if(!l){ toast('幣管零錢不足，請再投入小額硬幣'); return; } toast(`退回 ${st.credit} 元，共 ${l.length} 枚硬幣`); st.credit=0; showCredit('退幣中'); payCoins(l); }
function buy(i){ const p=PRODUCTS[i]; if(touring) pauseTour(); if(S.vend.busy){ toast('正在出貨，請稍等'); return; } if(st.credit<p.p){ toast(`${p.n}要 ${p.p} 元，還差 ${p.p-st.credit} 元。請先投幣`); sfx.deny(); return; } const l=makeChange(st.credit-p.p); if(!l){ toast('找零不足，請改投剛好的金額'); return; }
  S.vend.setOpen(false); fly(CHAPTERS[2].cam); const c=st.credit-p.p; st.credit=0; st.sold++; S.vend.show(p.n,'出貨中'); S.vend.drop(i,()=>{ showCredit('謝謝惠顧'); if(c){ payCoins(l); info(`找零 ${c} 元`,`研究所裡的放大模型正在推出 ${l.length} 枚硬幣：${['c10','c5','c1'].map(k=>[k,l.filter(x=>x===k).length]).filter(x=>x[1]).map(([k,n])=>`${COINS[k].name} ${n} 枚`).join('、')}。`,[['看找零機構',()=>{ fly(CHAPTERS[15].cam); payCoins(l,{restore:true}); }]]); } else toast(`${p.n}出貨完成，金額剛好，不用找零`); }); }
const demoT=[]; const later=(f,s)=>demoT.push(gsap.delayedCall(s,f)); const clearDemo=()=>{ demoT.splice(0).forEach(d=>d.kill()); };

// ───────── 導覽 ─────────
function go(i,{play=touring,ln=0}={}){ ch=(i+CHAPTERS.length)%CHAPTERS.length; line=ln; const c=CHAPTERS[ch]; clearDemo(); followOn=false; $('#follow').setAttribute('aria-pressed','false'); $('#info').hidden=true; R.queue.length=0;
  if(c.act!=='vendOpen'&&S.vend.open) S.vend.setOpen(false); fly(c.cam); if(c.run){ start(c.run[0],{demo:true,from:c.run[1],to:c.run[2],loop:true}); R.slow=c.run[1]==='start'&&c.run[2]==='end'?12:(c.run[2]==='lf1'||c.run[2]==='hf1')?40:c.run[1]==='gateA0'?34:26; } else if(R.demo){ R.playing=false; mech.setRun(null); }
  ({ vendOpen:()=>later(()=>S.vend.setOpen(true),1.2), change:()=>{ const f=()=>{ payCoins(['c10','c5','c1'],{restore:true}); later(f,6); }; later(f,2.2); }, cash:()=>{ let n=0; const f=()=>{ dropCash(n%3?'c50':'c10',3); if(n++<14) later(f,.9); }; later(f,1.6); }, buy:()=>{ S.vend.show('25 元','請選擇'); later(()=>{ S.vend.show('綠茶','出貨中'); S.vend.drop(1,()=>S.vend.show('0 元','謝謝惠顧')); },11); }, claw:()=>later(()=>S.playClaw(2),2), wash:()=>later(()=>{ [2,4,6].forEach((i,k)=>later(()=>{ S.washers[i].time+=360; sfx.credit(); },k*1.6)); },1.5) })[c.act]?.();
  renderTour(); store.set('ch',ch); try{ history.replaceState(null,'',ch?`?ch=${ch}`:location.pathname); }catch{} if(play) say(); else hush(); }
function say(){ touring=true; playBtn(); const c=CHAPTERS[ch]; speak(c.s,line,i=>{ line=i; mark(); if(ch===19&&i===1) fly([[-4.75,1.45,-1.5],10,8,3.7]); if(ch===19&&i===3) fly(c.cam); },()=>{ if(ch<CHAPTERS.length-1) go(ch+1,{play:true}); else { touring=false; playBtn(); line=0; toast('導覽結束，換你動手試試看'); setTab('lab'); } }); }
function pauseTour(){ touring=false; hush(); playBtn(); }
const toggleTour=()=>{ startAudio(); if(touring) pauseTour(); else { if(R.queue.length||!R.demo&&CHAPTERS[ch].run) go(ch,{play:true,ln:line}); else say(); } };
function playBtn(){ const b=$('#play'); b.innerHTML=touring?ic.pause+'<span>暫停</span>':ic.play+'<span>播放</span>'; b.setAttribute('aria-label',touring?'暫停導覽':'播放導覽'); caption(); }
function renderTour(){ const c=CHAPTERS[ch]; $('#cn').textContent=`導覽進度 ${ch+1} / ${CHAPTERS.length}`; $('#ct').textContent=c.t; $('#cs').innerHTML=c.s.map((s,i)=>`<p data-i="${i}" tabindex="0" role="button">${s}</p>`).join(''); $('#cp').innerHTML=c.pts.map(p=>`<li>${p}</li>`).join(''); $('#bar i').style.width=(ch+1)/CHAPTERS.length*100+'%'; $('#sel').value=ch; $('#tour').scrollTop=0; mark(); }
function mark(){ $$('#cs p').forEach((p,i)=>p.classList.toggle('on',i===line&&touring)); const p=$('#cs p.on'); if(p&&tab==='tour'){ const b=$('#tour'); const y=p.offsetTop-b.offsetTop-b.clientHeight*.3; b.scrollTo({top:Math.max(0,y),behavior:'smooth'}); } caption(); }
function caption(){ const e=$('#cap'); const show=started&&touring&&(!sheet||tab!=='tour'); e.hidden=!show; if(show) e.textContent=CHAPTERS[ch].s[line]||''; }

// ───────── 介面 ─────────
const I=d=>`<svg viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
const ic={ play:I('<path d="M7 4.5v15l12.5-7.5z" fill="currentColor"/>'), pause:I('<path d="M7 5h3.6v14H7zM13.4 5H17v14h-3.6z" fill="currentColor"/>') };
function setTab(t){ tab=t; $$('#tabs button').forEach(b=>b.setAttribute('aria-selected',b.dataset.t===t)); $$('.page').forEach(p=>p.hidden=p.id!==t); if(!sheet) setSheet(true); refresh(true); caption(); }
function setSheet(v){ sheet=v; document.body.classList.toggle('mini',!v); $('#fold').setAttribute('aria-label',v?'收合面板':'展開面板'); $('#fold').setAttribute('aria-expanded',v); layout(); caption(); }
function layout(){ const w=innerWidth,h=innerHeight,land=w>=640&&w>h*1.02; document.body.classList.toggle('side',land); const p=$('#panel').getBoundingClientRect(), hd=$('header').offsetHeight; view.panel=!started?{r:0,b:0,t:0}:land?{r:sheet?w-p.left:0,b:0,t:hd}:{r:0,b:h-p.top,t:hd}; if(renderer) fit(); }
let toastT; function toast(m){ const e=$('#toast'); e.textContent=m; e.hidden=false; clearTimeout(toastT); toastT=setTimeout(()=>e.hidden=true,3400); }
function info(t,m,btns=[]){ $('#it').textContent=t; $('#im').textContent=m; const b=$('#ib'); b.innerHTML=''; for(const [n,f] of [...btns,['朗讀',()=>{ pauseTour(); speak(m.match(/[^。！？]+[。！？]?/g),0); }]]){ const x=document.createElement('button'); x.textContent=n; x.onclick=f; b.append(x); } $('#info').hidden=false; }
function talk(id,P){ const p=PEOPLE[id]; if(P){ P.wave=2.2; const w=new THREE.Vector3(); P.g.getWorldPosition(w); if(P.path){ P.hold=true; } if(P.mode!=='sit') P.face=Math.atan2(camera.position.x-w.x,camera.position.z-w.z); clearTimeout(P.tm); P.tm=setTimeout(()=>{ P.hold=false; P.face=P.path?undefined:P.ry0; },9000); }
  const ask=i=>{ pauseTour(); info(p.n,p.q[i][1],p.q.map((q,j)=>[q[0],()=>ask(j)]).filter((_,j)=>j!==i)); speak(p.q[i][1].match(/[^。！？]+[。！？]?/g),0); if(P) P.wave=1; }; info(p.n,p.q.length>1?'你好！想問我什麼呢？':'你好！',p.q.map((q,i)=>[q[0],()=>ask(i)])); }
function part(id){ const p=PARTS.find(p=>p.id===id); if(touring) pauseTour(); fly({p:toWorld(id==='mcu'?74:id==='sol'?16:id==='optic'?-37:id==='lf'?-8:id==='hf'?16:id==='anvil'?-62:id==='flap'?52:p.p[0],({optic:190,lf:184,hf:176,mcu:210,anvil:184,sol:124,flap:118,credit:104,sort:76})[id]??p.p[1]).toArray(),az:id==='cash'?-18:-12,el:10,d:id==='sort'||id==='rail'||id==='tube'?3.2:2.4}); info(p.n,p.d); }
const ACT={ part:i=>part(i.id), person:i=>talk(i.id,i.P), talk:i=>{ if(i.cam) fly(i.cam); if(i.snd) sfx.clink(); info(i.title,i.text); }, vend:()=>{ pauseTour(); S.vend.setOpen(!S.vend.open); }, buy:i=>buy(i.i), insert:()=>{ insert('c10'); toast('投入 10 元，放大模型同步量測中'); }, refund, claw:i=>{ toast('投入 10 元，開始夾娃娃'); S.playClaw(i.i,w=>toast(w?'夾到了！':'差一點，再試一次')); }, gacha:()=>{ S.gacha(); toast('旋鈕內的凸輪轉一圈，剛好放出一顆扭蛋'); }, whale:()=>{ S.whaleOn=9; sfx.win(); toast('投一枚硬幣，搖動 9 秒'); }, wash:i=>{ S.washers[i.i].time+=360; sfx.credit(); toast('投入 10 元，時間增加 6 分鐘'); }, cat:()=>{ S.cat.j=1; sfx.tap(); info('店貓「銅板」','喵。硬幣再閃亮，也不能吃。'); }, car:i=>{ sfx.deny(); toast(i.name); } };
const ray=new THREE.Raycaster(), v2=new THREE.Vector2(); let hov=null;
function hit(e){ v2.set(e.clientX/innerWidth*2-1,1-e.clientY/innerHeight*2); ray.setFromCamera(v2,camera); const h=ray.intersectObjects(picks,false).filter(h=>{ const i=h.object.userData.info; return !(i.type==='part'&&h.distance>16)&&!(h.object.parent===mech.labels); }); if(!h.length) return null;
  // 人物優先於後方大型物件；零件取離鏡頭最近者
  const f=h[0]; const s=h.find(x=>x.object.userData.info.type==='person'); return s&&s.distance-f.distance<.6?s.object:f.object; }
function bindCanvas(){ const c=$('#c'); let sx,sy,st0,multi=false; c.addEventListener('pointerdown',e=>{ if(!e.isPrimary){ multi=true; return; } multi=false; sx=e.clientX; sy=e.clientY; st0=performance.now(); gsap.killTweensOf([camera.position,controls.target]); });
  c.addEventListener('pointerup',e=>{ if(!e.isPrimary||multi||Math.hypot(e.clientX-sx,e.clientY-sy)>8||performance.now()-st0>600) return; const o=hit(e); if(o){ const i=o.userData.info; ACT[i.type]?.(i); } });
  c.addEventListener('wheel',()=>gsap.killTweensOf([camera.position,controls.target]),{passive:true});
  if(!mobile){ let lt=0; c.addEventListener('pointermove',e=>{ const n=performance.now(); if(n-lt<60||e.buttons) return; lt=n; const o=hit(e), t=$('#tip'); c.style.cursor=o?'pointer':'grab'; t.hidden=!o; if(o){ t.textContent=o.userData.info.name; t.style.transform=`translate(${Math.min(e.clientX+16,innerWidth-t.offsetWidth-10)}px,${e.clientY+18}px)`; } }); c.addEventListener('pointerleave',()=>$('#tip').hidden=true); } }
const cv={}; function refresh(force){ if(tab==='dash'||force){ for(const [k,f] of [['scope',x=>drawScope(...x,mech.run,mech.t)],['mcuc',x=>drawMCU(...x,mech.run,mech.t)],['tubes',x=>drawTubes(...x,st)]]){ const c=cv[k]??=$('#'+k), w=Math.round(c.clientWidth*Math.min(2,devicePixelRatio)); if(!w) continue; if(c.width!==w){ c.width=w; c.height=Math.round(w*.645); } f([c.getContext('2d'),c.width,c.height]); } }
  if(tab==='lab'){ const r=mech.run; $('#cr').textContent=st.credit+' 元'; if(r&&document.activeElement!==$('#scrub')) $('#scrub').value=mech.t/r.T*1000; $('#rt').textContent=r?`${(mech.t*1000).toFixed(0)} / ${(r.T*1000).toFixed(0)} 毫秒`:'尚未投幣'; $('#pp').textContent=R.playing?'暫停':'繼續'; } }
function skinUI(){ const f=+$('#freq').value*1000, r=+$('#alloy').value, d=skin(r,f); $('#fv').textContent=(f/1000)+' kHz'; $('#dv').textContent=d.toFixed(2)+' mm'; const c=$('#sk'), w=c.width=c.clientWidth*2, h=c.height=132, x=c.getContext('2d'), T=1.6; for(let i=0;i<w;i++){ const z=i/w*T, a=Math.min(1,Math.exp(-z/d)+Math.exp(-(T-z)/d)); x.fillStyle=`rgb(${Math.round(18+224*a)},${Math.round(59+134*a)},${Math.round(58+20*a)})`; x.fillRect(i,0,1,h); } }
const shuffle=a=>{ a=[...a]; for(let i=a.length-1;i>0;i--){ const j=Math.floor(Math.random()*(i+1)); [a[i],a[j]]=[a[j],a[i]]; } return a; };
function quizUI(){ let i=0,score=0,QZ; const N=8, deal=()=>{ i=score=0; QZ=shuffle(QUIZ).slice(0,N).map(q=>{ const o=shuffle(q.a.map((_,k)=>k)); return {q:q.q,e:q.e,a:o.map(k=>q.a[k]),c:o.indexOf(q.c)}; }); }; deal(); const box=$('#qz'); const show=()=>{ if(i>=N){ const best=Math.max(score,store.get('best',0)); store.set('best',best); box.innerHTML=`<h3>答對 ${score} 題，共 ${N} 題</h3><p>${score===N?'全部答對！你已經是投幣器專家了。':score>=5?'很不錯，再看一次答錯的站點就更完整了。':'建議回到導覽，重看量測與判定的部分。'}</p><p class="mut">最佳紀錄：${best} 題。題庫共 ${QUIZ.length} 題，每次隨機抽 ${N} 題。</p><button class="pri">換一組題目</button>`; if(score>=5) sfx.win(); box.querySelector('button').onclick=()=>{ deal(); show(); }; return; }
    const q=QZ[i]; box.innerHTML=`<p class="mut">第 ${i+1} 題，共 ${N} 題</p><h3>${q.q}</h3><div class="ans">${q.a.map((a,j)=>`<button data-j="${j}">${a}</button>`).join('')}</div><div id="qe" aria-live="polite"></div>`; box.querySelectorAll('.ans button').forEach(b=>b.onclick=()=>{ const ok=+b.dataset.j===q.c; box.querySelectorAll('.ans button').forEach((x,j)=>{ x.disabled=true; if(j===q.c) x.classList.add('ok'); }); if(ok){ score++; sfx.accept(); } else { b.classList.add('no'); sfx.deny(); } $('#qe').innerHTML=`<p><b class="${ok?'ok':'no'}">${ok?'答對了':'答錯了'}</b>　${q.e}</p><button class="pri">${i<N-1?'下一題':'看成績'}</button>`; $('#qe button').onclick=()=>{ i++; show(); }; $('#qe').scrollIntoView({block:'nearest'}); }); }; show(); }
// ───────── 接受窗口實驗 ─────────
const gs=(()=>{ let s=20261; const r=()=>(s=(s*16807)%2147483647)/2147483647; return ()=>Math.sqrt(-2*Math.log(r()))*Math.cos(6.28318*r()); })();
const POP=Array.from({length:300},()=>({ g:[gs(),gs(),gs()], f:[gs(),gs(),gs()] })); let worn=false;
const real=p=>worn?[25.9+p.g[0]*.17,46.2+p.g[1]*2.1,37.2+p.g[2]*2.1]:[26+p.g[0]*.09,47+p.g[1]*1.3,38+p.g[2]*1.3], fakeC=p=>[26.05+p.f[0]*.2,40.5+p.f[1]*2.4,35.5+p.f[2]*2.2];
const inWin=(m,k)=>Math.abs(m[0]-26)<=WIN.d*k&&Math.abs(m[1]-47)<=WIN.lf*k&&Math.abs(m[2]-38)<=WIN.hf*k;
const rates=k=>[POP.filter(p=>!inWin(real(p),k)).length/3, POP.filter(p=>inWin(fakeC(p),k)).length/3];
function winDraw(){ const c=$('#win'), k=+$('#wr').value/100, w=Math.round(c.clientWidth*Math.min(2,devicePixelRatio)); if(!w) return; const h=c.height=Math.round(w*.62); c.width=w; const x=c.getContext('2d'), u=w/360, X=v=>(v-31)/25*(w-46*u)+36*u, Y=v=>h-26*u-(v-25.2)/1.6*(h-44*u); x.fillStyle='#0e2226'; x.fillRect(0,0,w,h);
  x.fillStyle='rgba(89,224,141,.16)'; x.strokeStyle='#59e08d'; x.lineWidth=2*u; const a=X(47-WIN.lf*k), b=Y(26+WIN.d*k), cw=X(47+WIN.lf*k)-a, chh=Y(26-WIN.d*k)-b; x.fillRect(a,b,cw,chh); x.strokeRect(a,b,cw,chh);
  for(const [f,col,sq] of [[fakeC,'#ff8a6a',true],[real,'#8fd6ff',false]]) for(const p of POP){ const m=f(p), ok=inWin(m,k); x.globalAlpha=ok?.95:.42; x.fillStyle=col; const px=X(m[1]), py=Y(m[0]), r=2.1*u; if(sq) x.fillRect(px-r,py-r,r*2,r*2); else { x.beginPath(); x.arc(px,py,r,0,7); x.fill(); } } x.globalAlpha=1;
  x.font=`700 ${12.5*u}px "Noto Sans TC","Microsoft JhengHei",sans-serif`; x.fillStyle='#a9c6c2'; x.fillText('低頻訊號 →',w-78*u,h-8*u); x.fillText('直徑',5*u,16*u); x.fillStyle='#8fd6ff'; x.fillText('● 真幣',52*u,16*u); x.fillStyle='#ff8a6a'; x.fillText('■ 仿製幣',106*u,16*u); x.fillStyle='#59e08d'; x.fillText('□ 接受窗口',174*u,16*u);
  const [fr,fa]=rates(k); $('#wv').textContent=Math.round(k*100)+'%'; $('#fr1').textContent=fr.toFixed(1)+'%'; $('#fa1').textContent=fa.toFixed(1)+'%'; $('#fr1').className=fr>5?'no':'ok'; $('#fa1').className=fa>5?'no':'ok'; }
function winUI(){ $('#wr').oninput=winDraw; tog('#worn',()=>worn,v=>{ worn=v; winDraw(); }); $('#best').onclick=()=>{ let b=[1e9,1]; for(let k=20;k<=300;k+=5){ const [x,y]=rates(k/100); if(x+y<b[0]) b=[x+y,k]; } $('#wr').value=b[1]; winDraw(); toast(`寬度 ${b[1]}% 時，兩種錯誤合計最少，但仍有 ${b[0].toFixed(1)}%`); }; }
// ───────── 換你當微控制器 ─────────
function gameUI(){ const box=$('#gm'), N=8; let i=0, sc=0, id, m; const row=(k)=>`<tr><th>${COINS[k].name}</th>${['d','lf','hf'].map(p=>`<td>${(COINS[k][p]-WIN[p]).toFixed(p==='d'?2:0)}–${(COINS[k][p]+WIN[p]).toFixed(p==='d'?2:0)}</td>`).join('')}</tr>`;
  const intro=()=>{ box.innerHTML=`<p class="mut">最佳紀錄：${store.get('game',0)} / ${N}</p><button class="pri">開始判定</button>`; box.querySelector('button').onclick=()=>{ i=sc=0; next(); }; };
  const next=()=>{ if(i>=N){ store.set('game',Math.max(sc,store.get('game',0))); if(sc>=6) sfx.win(); box.innerHTML=`<p><b>判定正確 ${sc} 枚，共 ${N} 枚。</b>${sc===N?'零失誤，可以上線服務了。':'微控制器完成一次比對，只要不到千分之一秒。'}</p><button class="pri">再玩一次</button>`; box.querySelector('button').onclick=()=>{ i=sc=0; next(); }; return; }
    id=Math.random()<.55?KNOWN[Math.floor(Math.random()*4)]:['jpy','iron','toy','c20'][Math.floor(Math.random()*4)]; m=measure(id); box.innerHTML=`<p class="mut">第 ${i+1} 枚，已答對 ${sc} 枚</p><table><thead><tr><th>窗口</th><th>直徑</th><th>低頻</th><th>高頻</th></tr></thead><tbody>${KNOWN.map(row).join('')}<tr class="now"><th>這一枚</th><td>${m.d.toFixed(2)}</td><td>${m.lf.toFixed(0)}</td><td>${m.hf.toFixed(0)}</td></tr></tbody></table><div class="pick">${[...KNOWN,'no'].map(k=>`<button data-k="${k}">${k==='no'?'退幣':COINS[k].name}</button>`).join('')}</div><div class="ge" aria-live="polite"></div>`;
    box.querySelectorAll('.pick button').forEach(b=>b.onclick=()=>{ const want=KNOWN.includes(id)?id:'no', ok=b.dataset.k===want; box.querySelectorAll('.pick button').forEach(x=>x.disabled=true); if(ok){ sc++; sfx.accept(); } else sfx.deny(); i++; const e=box.querySelector('.ge'); e.innerHTML=`<p><b class="${ok?'ok':'no'}">${ok?'正確':'判錯了'}</b>　這是${COINS[id].name}，${want==='no'?`應該退幣。${({jpy:'直徑比 5 元大一點，剛好超出窗口。',iron:'低頻訊號是負的，代表有磁性。',toy:'線圈讀數接近零，代表不導電。',c20:'直徑或高頻訊號超出範圍。'})[id]}`:'三項都在窗口內。'}</p><button class="pri">${i<N?'下一枚':'看結果'}</button>`; e.querySelector('button').onclick=next; e.scrollIntoView({block:'nearest'}); }); }; intro(); }
// ───────── 全景上的展區捷徑 ─────────
const SPOT=[['投幣機研究所',[0,8.6,2],4],['夾娃娃店',[-11.6,5.6,2.6],19],['自助洗衣',[14.6,5.6,2.6],20],['販賣機',[8.1,3.0,3],2],['古代聖水機',[-8.4,3.6,19.6],21],['紙鈔辨識器',[-2.8,3.1,19.6],22],['旋轉退幣器',[2.8,3.3,19.6],23],['感應支付',[8.4,3.1,19.6],24]]; let mapOn=false; const mv=new THREE.Vector3();
function buildMap(){ $('#map').innerHTML=SPOT.map(([n],i)=>`<button data-i="${i}">${n}</button>`).join(''); $('#map').onclick=e=>{ const b=e.target.closest('button'); if(!b) return; const wasTour=touring; setTab('tour'); go(SPOT[+b.dataset.i][2],{play:wasTour}); }; SPOT.forEach((s,i)=>s.push($('#map').children[i])); }
function placeMap(){ const on=started&&camera.position.distanceTo(controls.target)>21; if(on!==mapOn){ mapOn=on; $('#map').hidden=!on; } if(!on) return; const W=innerWidth,H=innerHeight, done=[]; for(const s of SPOT){ mv.set(...s[1]).project(camera); const b=s[3], w=s.w??=b.offsetWidth, x=(mv.x+1)/2*W-w/2; let y=(1-mv.y)/2*H-44; for(const d of done) if(Math.abs(d[0]+d[2]/2-x-w/2)<(d[2]+w)/2+4&&Math.abs(d[1]-y)<46) y=d[1]+(y<d[1]?-48:48); const ok=mv.z<1&&x>4&&x+w<W-view.panel.r-6&&y>view.panel.t&&y<H-view.panel.b-48; b.style.visibility=ok?'visible':'hidden'; if(ok){ done.push([x,y,w]); b.style.transform=`translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`; } } }
function tog(id,get,set){ const b=$(id), f=()=>b.setAttribute('aria-pressed',!!get()); b.onclick=()=>{ set(!get()); f(); }; f(); }
function buildUI(){ $('#sel').innerHTML=CHAPTERS.map((c,i)=>`<option value="${i}">${i+1}. ${c.t}</option>`).join(''); $('#sel').onchange=e=>go(+e.target.value); $('#prev').onclick=()=>go(Math.max(0,ch-1)); $('#next').onclick=()=>go(Math.min(CHAPTERS.length-1,ch+1)); $('#play').onclick=toggleTour;
  $('#cs').onclick=e=>{ const p=e.target.closest('p'); if(p){ line=+p.dataset.i; say(); } }; $('#cs').onkeydown=e=>{ if(e.key==='Enter'){ e.target.click(); } };
  $$('#tabs button').forEach(b=>b.onclick=()=>setTab(b.dataset.t)); $('#fold').onclick=()=>setSheet(!sheet);
  const hex=v=>'#'+v.toString(16).padStart(6,'0'); $('#coins').innerHTML=Object.entries(COINS).map(([k,c])=>`<button data-c="${k}"><i style="width:${c.d*1.35}px;height:${c.d*1.35}px;background:${c.ring?`radial-gradient(circle,${hex(c.col)} 62%,${hex(c.ring)} 64%)`:c.hole?`radial-gradient(circle,transparent 45%,${hex(c.col)} 47%)`:hex(c.col)}">${c.hole?'':c.face}</i><span>${c.name}</span></button>`).join('');
  $('#coins').onclick=e=>{ const b=e.target.closest('button'); if(!b) return; const id=b.dataset.c, c=COINS[id]; $$('#coins button').forEach(x=>x.classList.toggle('on',x===b)); $('#ci').textContent=`直徑 ${c.d} mm，重量 ${c.w} g，${c.alloy}`; if(!followOn&&(camera.position.distanceTo(toWorld(0,110))>12||R.demo)) fly(CHAPTERS[4].cam); if(followOn) fly({p:toWorld(-62,225).toArray(),az:-10,el:8,d:3.2},1.2); insert(id); };
  $$('#spd button').forEach(b=>b.onclick=()=>{ R.slow=+b.dataset.s; $$('#spd button').forEach(x=>x.setAttribute('aria-pressed',x===b)); });
  $('#pp').onclick=()=>{ if(!mech.run) return toast('請先選一枚硬幣投入'); if(!R.playing&&mech.t>=mech.run.T-1e-6) return insert(mech.run.id); R.playing=!R.playing; };
  $('#scrub').oninput=e=>{ if(!mech.run) return; R.playing=false; mech.hideEnd=false; mech.t=e.target.value/1000*mech.run.T; R.a=0; R.b=mech.run.T; const real=!R.demo; if(real){ settle(); } R.demo=true; R.loop=false; R.ei=Math.max(0,mech.run.ev.findIndex(v=>v[0]>=mech.t)); }; $('#scrub').onchange=e=>e.target.blur();
  $('#prods').innerHTML=PRODUCTS.map((p,i)=>`<button data-i="${i}"><i style="background:${hex(p.c)}"></i>${p.n}<b>${p.p} 元</b></button>`).join(''); $('#prods').onclick=e=>{ const b=e.target.closest('button'); if(b) buy(+b.dataset.i); }; $('#ref').onclick=()=>{ refund(); fly(CHAPTERS[15].cam); };
  $('#pour').onclick=()=>{ if(touring) pauseTour(); fly(CHAPTERS[16].cam); for(let i=0;i<18;i++) gsap.delayedCall(.6+i*.13,()=>dropCash(['c50','c10','c5','c1'][i%4],2)); }; $('#clr').onclick=()=>{ clearCoins(); st.cashN=st.cashV=0; toast('錢箱與托盤已清空'); };
  tog('#follow',()=>followOn,v=>{ followOn=v; if(v){ if(!mech.run) toast('投入硬幣後，鏡頭會跟著硬幣走'); else { const p=mech.pos; fly({p:toWorld(p.x,p.y).toArray(),az:-10,el:8,d:3.0},1); } } }); tog('#cover',()=>mech.cover.visible,v=>mech.cover.visible=v);
  $('#plist').innerHTML=PARTS.map(p=>`<button data-p="${p.id}"><b>${p.n}</b><span>${p.d}</span></button>`).join(''); $('#plist').onclick=e=>{ const b=e.target.closest('button'); if(b) part(b.dataset.p); };
  $('#freq').oninput=$('#alloy').onchange=skinUI; new ResizeObserver(()=>{ if(tab==='dash'){ skinUI(); winDraw(); } }).observe($('#dash')); quizUI();
  $('#home').onclick=()=>{ if(touring) pauseTour(); followOn=false; $('#follow').setAttribute('aria-pressed','false'); fly('home'); }; $('#zin').onclick=()=>zoom(.72); $('#zout').onclick=()=>zoom(1.38);
  $('#share').onclick=async()=>{ const u=location.origin+location.pathname+(ch?`?ch=${ch}`:''); try{ await navigator.clipboard.writeText(u); toast(`已複製第 ${ch+1} 站的連結`); }catch{ toast(u); } }; buildMap(); winUI(); gameUI();
  tog('#lab-t',()=>showLabels,v=>showLabels=v); tog('#night',()=>night,v=>{ night=v; setNight(v); }); audio.on=store.get('sfx',true); tog('#snd',()=>audio.on,v=>{ audio.on=v; store.set('sfx',v); startAudio(); }); tog('#mus',()=>audio.music,async v=>{ audio.music=v; await startAudio(); setMusic(v); });
  speech.on=store.get('voice',true); tog('#voi',()=>speech.on,v=>{ speech.on=v; store.set('voice',v); if(touring) say(); }); $('#rate').value=speech.rate=store.get('rate',1); $('#rate').onchange=e=>{ speech.rate=+e.target.value; store.set('rate',speech.rate); if(touring) say(); };
  $('#full').onclick=()=>{ document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen?.(); }; if(!document.documentElement.requestFullscreen) $('#full').hidden=true;
  $('#more').onclick=e=>{ e.stopPropagation(); const o=document.body.classList.toggle('menu'); $('#more').setAttribute('aria-expanded',o); }; document.addEventListener('click',e=>{ if(!e.target.closest('#tools')) document.body.classList.remove('menu'); });
  $('#ix').onclick=()=>{ $('#info').hidden=true; if(!touring) hush(); }; $('#s1').onclick=()=>begin(true,0); $('#s2').onclick=()=>begin(false,-1); const pv=store.get('ch',0); if(pv>0&&pv<CHAPTERS.length-1){ $('#s3').hidden=false; $('#s3').textContent=`從第 ${pv+1} 站繼續`; $('#s3').onclick=()=>begin(true,pv); }
  addEventListener('resize',()=>{ layout(); clearTimeout(rz); rz=setTimeout(layout,250); }); new ResizeObserver(layout).observe($('#panel'));
  addEventListener('keydown',e=>{ if(!started||/INPUT|SELECT/.test(e.target.tagName)) return; if(e.key==='ArrowRight') $('#next').click(); else if(e.key==='ArrowLeft') $('#prev').click(); else if(e.key===' '&&e.target.tagName!=='BUTTON'&&!e.target.closest('#cs')){ e.preventDefault(); toggleTour(); } else if(e.key==='h'||e.key==='H') $('#home').click(); });
  document.addEventListener('visibilitychange',()=>{ if(document.hidden&&touring) pauseTour(); }); bindCanvas(); renderTour(); playBtn(); }
let rz; function settle(){ const r=mech.run; /* 拖動時間軸時，先把尚未完成的帳務結清 */ while(R.ei<r.ev.length){ const [,n]=r.ev[R.ei++]; if(n==='credit'){ st.credit+=r.c.val; st.okN++; } else if(n==='stack'){ st.stock[r.id]++; mech.placeStacks(); } else if(n==='cash'){ st.cashN++; st.cashV+=r.c.val; } else if(n==='return') st.noN++; } showCredit(); }
const zoom=k=>{ const d=camera.position.clone().sub(controls.target), l=Math.max(controls.minDistance,Math.min(controls.maxDistance,d.length()*k)); const p=controls.target.clone().add(d.setLength(l)); gsap.to(camera.position,{x:p.x,y:p.y,z:p.z,duration:.4}); };
function begin(tour,i){ started=true; prime(); startAudio(); document.body.classList.add('on'); $('#start').hidden=true; setSheet(true); layout(); if(i>=0) go(i,{play:tour}); else { setTab('lab'); fly('home',1); } if(tour&&speech.on&&!hasVoice()) setTimeout(()=>{ if(!hasVoice()) toast('這台裝置沒有中文語音，導覽會以字幕播放'); },1500); }

// ───────── PWA ─────────
let dip=null; addEventListener('beforeinstallprompt',e=>{ e.preventDefault(); dip=e; $('#inst').hidden=false; }); addEventListener('appinstalled',()=>$('#inst').hidden=true); $('#inst').onclick=async()=>{ if(dip){ dip.prompt(); await dip.userChoice; dip=null; $('#inst').hidden=true; } };
if('serviceWorker' in navigator&&location.protocol.startsWith('http')) navigator.serviceWorker.register('./sw.js').then(r=>{ r.addEventListener('updatefound',()=>{ const w=r.installing; w&&w.addEventListener('statechange',()=>{ if(w.state==='installed'&&navigator.serviceWorker.controller) toast('已下載新版本，重新開啟網站後生效'); }); }); }).catch(()=>{});
window.__app={ st,R,mech,S,go,insert,tick,start,setTab,setSheet,fly,get camera(){return camera},get controls(){return controls},get renderer(){return renderer},get scene(){return scene},buy,refund,part,countCoins,bodyInfo,night:v=>setNight(v),get ch(){return ch},get touring(){return touring},gsap,picks,Q,get sun(){return sun},render:()=>renderer.render(scene,camera) };
boot();
