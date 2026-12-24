// Boot, frame loop, automatic quality
import {loadAll,initRenderer,R} from './core.js';
import {initFX} from './fx.js';
import {G,tick,title} from './game.js';
import {initUI,frameUI,save} from './ui.js';
const $=i=>document.getElementById(i);
(async()=>{try{
 await loadAll(p=>{$('lbar').style.width=Math.round(p*92)+'%'});
 initRenderer($('gl'));initFX();initUI();title(save.hero);$('lbar').style.width='100%';
 await R.r.compileAsync(R.scene,R.cam).catch(()=>{});
 let last=performance.now(),acc=0,n=0,fa=0,fn=0;
 const loop=t=>{requestAnimationFrame(loop);if(window.__hold)return;const raw=(t-last)/1000;last=t;if(raw>.5)return;
  if(G.mode!=='pause'){tick(raw)}R.composer.render();frameUI(raw);
  fa+=raw;if(++fn>=30){if(save.set.fps)$('fps').textContent=Math.round(fn/fa)+' fps';fa=fn=0}
  if(save.set.q==='auto'&&G.mode==='play'){acc+=raw;if(++n>=100){const a=acc/n;if(a>1/40&&R.q!=='low')R.setQuality(R.q==='high'?'medium':'low');acc=n=0}}};
 requestAnimationFrame(loop);setTimeout(()=>{$('load').style.opacity=0;setTimeout(()=>$('load').remove(),650)},250);window.__g=G;window.__R=R;
}catch(e){console.error(e);$('lmsg').textContent='This could not load: '+e.message+'. Reload to try again.'}})();
