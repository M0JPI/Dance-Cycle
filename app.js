// The two tabs, full screen, and starting up.
const VERSION='1.23.2';
const App=(()=>{const $=i=>document.getElementById(i);
function tab(k){if(k==='moves')Library.follow();document.body.dataset.tab=k;$('dance').hidden=k!=='dance';$('moves').hidden=k!=='moves';for(const b of document.querySelectorAll('[data-tab]'))if(b!==document.body)b.setAttribute('aria-pressed',b.dataset.tab===k);k==='dance'?Dance.redraw():Library.redraw()}
// the tab buttons: in a guided session, Movements opens on the movement being danced
function go(k){const was=document.body.dataset.tab;tab(k);if(k==='moves'&&was!=='moves')Library.session(true)}
const FS=()=>document.fullscreenElement||document.webkitFullscreenElement;
// full screen, as in Dance Wave: the top buttons go and the wheel is large, until you leave. Where a page can't go full screen (an iPhone), the buttons go all the same
let hid=false;
// the installed app fills the screen already, so its full screen button is in ☰ and not at the top
const own=matchMedia('(display-mode: standalone),(display-mode: minimal-ui)');let inst=own.matches||navigator.standalone===true;
function fs(){const real=!!FS(),on=real||hid;document.body.classList.toggle('fs',on);document.body.classList.toggle('hid',hid&&!real);$('fsExit').hidden=!hid||real;Dance.full(on);if(document.body.dataset.tab==='moves')Library.redraw()}
function full(){const e=document.documentElement;if(FS()||hid){hid=false;if(FS())(document.exitFullscreen||document.webkitExitFullscreen).call(document)?.catch?.(()=>{});return fs()}
  const no=()=>{hid=true;fs();const t=$('toast');t.textContent='Full screen isn’t allowed here, so the top buttons are hidden instead';t.classList.add('on');setTimeout(()=>t.classList.remove('on'),4000)};
  try{const go=e.requestFullscreen||e.webkitRequestFullscreen;if(!go)return no();go.call(e,{navigationUI:'hide'})?.catch?.(no)}catch{no()}}
function init(){for(const b of document.querySelectorAll('header [data-tab]'))b.onclick=()=>go(b.dataset.tab);$('full').onclick=$('fsExit').onclick=full;$('fsMenu').onclick=$('mvMenu').onclick=()=>$('menu').click();$('full').hidden=inst;own.addEventListener?.('change',()=>{if(own.matches)$('full').hidden=inst=true});for(const k of['fullscreenchange','webkitfullscreenchange'])document.addEventListener(k,()=>{if(!FS())hid=false;fs()});
  addEventListener('keydown',e=>{if((e.key==='f'||e.key==='F')&&!e.ctrlKey&&!e.metaKey&&!$('sheet').open&&e.target.tagName!=='SELECT')full()});Dance.init();Library.init();tab(location.hash==='#movements'?'moves':'dance')}
return{tab,go,init,full,installed:()=>inst,fs:()=>!!FS()||hid}})();
App.init();
