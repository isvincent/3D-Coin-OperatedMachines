// Tone.js 即時合成音效，不需要任何音檔
import * as Tone from 'tone';
let S=null, lastC=0; export const audio={ on:true, music:false };
export async function startAudio(){ if(S) return; try{ await Tone.start(); }catch{ return; }
  const out=new Tone.Limiter(-3).toDestination(); const rev=new Tone.Reverb({decay:1.4,wet:.18}).connect(out);
  S={ out,
    clink:new Tone.PolySynth(Tone.FMSynth,{maxPolyphony:24,harmonicity:5.1,modulationIndex:9,envelope:{attack:.001,decay:.22,sustain:0,release:.12},modulationEnvelope:{attack:.001,decay:.12,sustain:0,release:.1},volume:-20}).connect(rev),
    beep:new Tone.PolySynth(Tone.Synth,{maxPolyphony:8,oscillator:{type:'triangle'},envelope:{attack:.004,decay:.12,sustain:.15,release:.15},volume:-15}).connect(rev),
    thud:new Tone.MembraneSynth({octaves:3,pitchDecay:.03,envelope:{attack:.001,decay:.18,sustain:0},volume:-14}).connect(out),
    roll:new Tone.Noise('brown'), hum:new Tone.Oscillator(220,'sine'), motor:new Tone.Oscillator(92,'sawtooth') };
  S.rollG=new Tone.Gain(0).connect(out); S.rollF=new Tone.Filter(900,'bandpass').connect(S.rollG); S.roll.connect(S.rollF).start();
  S.humG=new Tone.Gain(0).connect(out); S.hum.connect(S.humG).start(); S.motG=new Tone.Gain(0).connect(out); const mf=new Tone.Filter(520,'lowpass').connect(S.motG); S.motor.connect(mf).start();
  // 輕背景音樂
  const pad=new Tone.PolySynth(Tone.Synth,{maxPolyphony:12,oscillator:{type:'sine'},envelope:{attack:.02,decay:.5,sustain:.1,release:.8},volume:-27}).connect(rev); const seq=['C5','E5','G5','A5','G5','E5','D5','G4','A4','C5','E5','D5','C5','A4','G4',null]; let i=0;
  S.loop=new Tone.Loop(t=>{ const n=seq[i++%16]; if(n) pad.triggerAttackRelease(n,'8n',t); if(i%8===1) pad.triggerAttackRelease(i%16===1?['C3','G3']:['F3','C4'],'2n',t); },'4n'); Tone.getTransport().bpm.value=96; }
const ok=()=>S&&audio.on; const safe=f=>{ try{ f(); }catch{} };
export const sfx={
  clink:(v=1)=>ok()&&performance.now()-lastC>55&&safe(()=>(lastC=performance.now(),S.clink.triggerAttackRelease([2100+Math.random()*500,3300+Math.random()*700],.06,undefined,.35+.6*v))),
  slot:()=>ok()&&safe(()=>S.thud.triggerAttackRelease('G3',.05)), beam:()=>ok()&&safe(()=>S.beep.triggerAttackRelease('C6',.03,undefined,.3)),
  accept:()=>ok()&&safe(()=>{ const t=Tone.now(); S.beep.triggerAttackRelease('E5',.08,t); S.beep.triggerAttackRelease('B5',.14,t+.1); S.thud.triggerAttackRelease('C2',.05,t+.02); }),
  deny:()=>ok()&&safe(()=>{ const t=Tone.now(); S.beep.triggerAttackRelease('E4',.12,t); S.beep.triggerAttackRelease('C4',.2,t+.15); }),
  credit:()=>ok()&&safe(()=>S.beep.triggerAttackRelease(['G5','C6'],.12)), thud:()=>ok()&&safe(()=>S.thud.triggerAttackRelease('A1',.12)), tap:()=>ok()&&safe(()=>S.beep.triggerAttackRelease('A5',.03,undefined,.25)),
  win:()=>ok()&&safe(()=>{ const t=Tone.now(); ['C5','E5','G5','C6'].forEach((n,i)=>S.beep.triggerAttackRelease(n,.12,t+i*.11)); }),
  motor:(d=1)=>ok()&&safe(()=>{ S.motG.gain.cancelScheduledValues(Tone.now()); S.motG.gain.rampTo(.05,.05); S.motG.gain.rampTo(0,.1,Tone.now()+d); }),
  roll:(v,lf,hf)=>{ if(!S) return; const a=audio.on; S.rollG.gain.rampTo(a?Math.min(.16,v*.00035):0,.05); S.rollF.frequency.rampTo(500+v*2.2,.05); S.humG.gain.rampTo(a?Math.min(.05,(lf+hf)*.05):0,.05); S.hum.frequency.rampTo(200+lf*160+hf*520,.05); } };
export function setMusic(on){ audio.music=on; if(!S) return; safe(()=>{ if(on){ S.loop.start(0); Tone.getTransport().start(); } else { Tone.getTransport().stop(); S.loop.stop(); } }); }
