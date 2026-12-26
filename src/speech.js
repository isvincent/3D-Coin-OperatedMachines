// 語音旁白：使用瀏覽器內建的中文語音。沒有語音時改用計時方式推進字幕。
const syn=window.speechSynthesis; let token=0, voice=null, timer=null, keep=null;
export const speech={ on:true, rate:1, active:false };
const load=()=>{ if(!syn) return; const v=syn.getVoices(); const s=l=>v.filter(x=>x.lang.replace('_','-').toLowerCase().startsWith(l)); const tw=s('zh-tw'); voice=tw.find(x=>/google|natural|online|premium|enhanced/i.test(x.name))||tw[0]||s('zh-hant')[0]||s('cmn-hant')[0]||s('zh')[0]||s('cmn')[0]||null; };
load(); if(syn&&syn.addEventListener) syn.addEventListener('voiceschanged',load);
export const hasVoice=()=>!!voice;
export function prime(){ if(syn){ try{ const u=new SpeechSynthesisUtterance(' '); u.volume=0; syn.speak(u); }catch{} } }
export function stop(){ token++; clearTimeout(timer); clearInterval(keep); speech.active=false; if(syn) syn.cancel(); }
const SAY=[[/θ/g,'西塔'],[/MDB/g,'M D B'],[/m\/s/g,'公尺每秒'],[/16°/g,'十六度'],[/14 mm/g,'十四毫米'],[/g·sin西塔÷1\.5/g,'重力加速度乘上正弦值，再除以一點五'],[/kHz/g,'千赫']];
export function speak(list,from,onLine,onEnd){ stop(); const me=token; speech.active=true; let i=from;
  const next=()=>{ if(me!==token) return; if(i>=list.length){ speech.active=false; clearInterval(keep); onEnd&&onEnd(); return; }
    onLine&&onLine(i); const est=Math.max(1700,list[i].length*225/speech.rate+500); let done=false; const adv=()=>{ if(done||me!==token) return; done=true; clearTimeout(timer); i++; timer=setTimeout(next,260); };
    if(speech.on&&syn&&voice){ const u=new SpeechSynthesisUtterance(SAY.reduce((s,[a,b])=>s.replace(a,b),list[i])); u.lang='zh-TW'; u.voice=voice; u.rate=speech.rate; let started=false; u.onstart=()=>{started=true;}; u.onend=adv; u.onerror=e=>{ if(me!==token||done) return; clearTimeout(timer); timer=setTimeout(adv,est); }; speech.u=u; syn.speak(u);
      timer=setTimeout(()=>{ if(me!==token||done) return; if(!started){ syn.cancel(); timer=setTimeout(adv,Math.max(200,est-2500)); } else timer=setTimeout(()=>{ syn.cancel(); adv(); },est*2.5); },2500); }
    else timer=setTimeout(adv,est); };
  if(from===list.length) next(); else timer=setTimeout(next,80); }
