// Sound effects from one packed file, plus three music layers that fade in and out in sync
import {A,rand,clamp} from './core.js';
export const S={ctx:null,sfx:.8,music:.6,ready:false};
let mg,sg,bufs={},layers={},want={calm:1,fight:0,boss:0},last={};
export function initAudio(){if(S.ctx){if(S.ctx.state!=='running')S.ctx.resume();return}const C=window.AudioContext||window.webkitAudioContext;if(!C)return;const c=S.ctx=new C();const cp=c.createDynamicsCompressor();cp.threshold.value=-14;cp.ratio.value=5;cp.connect(c.destination);mg=c.createGain();sg=c.createGain();mg.connect(cp);sg.connect(cp);vol();c.resume();
 const dec=b=>new Promise((o,n)=>{const p=c.decodeAudioData(b,o,n);p&&p.catch&&p.catch(n)});
 for(const k in A.sfxMap){const [o,n]=A.sfxMap[k];dec(A.sfx.slice(o,o+n)).then(b=>bufs[k]=b).catch(()=>{})}
 Promise.all(['calm','fight','boss'].map(k=>fetch('a/m_'+k+'.mp3').then(r=>r.arrayBuffer()).then(dec).then(b=>[k,b]))).then(l=>{const t=c.currentTime+.1;for(const [k,b] of l){const s=c.createBufferSource(),g=c.createGain();s.buffer=b;s.loop=true;s.loopStart=.15;s.loopEnd=.15+38.4;g.gain.value=0;s.connect(g).connect(mg);s.start(t,.15);layers[k]=g}mood()}).catch(()=>{})}
export function vol(){if(!S.ctx)return;mg.gain.value=S.music*.75;sg.gain.value=S.sfx}
export function mood(m){if(m)want={title:{calm:1,fight:0,boss:0},calm:{calm:1,fight:0,boss:0},fight:{calm:.35,fight:.95,boss:0},boss:{calm:.1,fight:1,boss:.95},dead:{calm:.5,fight:0,boss:0}}[m];if(!S.ctx)return;for(const k in layers)layers[k].gain.setTargetAtTime(want[k],S.ctx.currentTime,want[k]?.35:.9)}
export function duck(v){if(S.ctx)mg.gain.setTargetAtTime(S.music*.75*v,S.ctx.currentTime,.12)}
export function sfx(k,{v=1,p=1,j=.07,gap=.035}={}){if(!S.ctx||S.sfx<=0)return;if(Array.isArray(k))k=k[Math.random()*k.length|0];const b=bufs[k];if(!b)return;const t=S.ctx.currentTime;if(last[k]&&t-last[k]<gap)return;last[k]=t;const s=S.ctx.createBufferSource(),g=S.ctx.createGain();s.buffer=b;s.playbackRate.value=clamp(p*(1+rand(-j,j)),.3,3);g.gain.value=v;s.connect(g).connect(sg);s.start()}
addEventListener('visibilitychange',()=>{if(!S.ctx)return;document.hidden?S.ctx.suspend():S.ctx.resume()});
