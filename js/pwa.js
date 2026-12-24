// Install prompt and offline play
const $=i=>document.getElementById(i),standalone=matchMedia('(display-mode:standalone)').matches||navigator.standalone;
const ios=/iPhone|iPad|iPod/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
let seen=false,ask=null;try{seen=!!localStorage.getItem('mdInstall')}catch{}
const done=()=>{$('inst').hidden=true;try{localStorage.setItem('mdInstall','1')}catch{}};
function offer(text,label,fn){$('instT').textContent=text;$('instB').textContent=label;$('instB').onclick=fn;$('inst').hidden=false}
const ready=new Promise(r=>{const t=setInterval(()=>{if(!$('load')){clearInterval(t);r()}},300)});
addEventListener('beforeinstallprompt',e=>{e.preventDefault();ask=e;ready.then(()=>{if(!seen&&!standalone)offer('Install Marrowdeep to play full screen and offline.','Install',()=>{done();ask.prompt()})})});
ready.then(()=>{if(ios&&!standalone&&!seen)offer('For full screen: tap Share, then Add to Home Screen.','Got it',done);
 $('play').addEventListener('click',()=>{$('inst').hidden=true});$('cont').addEventListener('click',()=>{$('inst').hidden=true});
 // register after the first load, so the offline copy reuses what was just downloaded
 if('serviceWorker' in navigator)navigator.serviceWorker.register('sw.js').catch(()=>{});navigator.storage?.persist?.().catch(()=>{})});
