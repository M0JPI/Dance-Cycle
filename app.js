// The two tabs, full screen, and starting up.
const VERSION='1.14.1';
const App=(()=>{const $=i=>document.getElementById(i);
function tab(k){if(k==='moves')Library.follow();document.body.dataset.tab=k;$('dance').hidden=k!=='dance';$('moves').hidden=k!=='moves';for(const b of document.querySelectorAll('[data-tab]'))if(b!==document.body)b.setAttribute('aria-pressed',b.dataset.tab===k);k==='dance'?Dance.redraw():Library.redraw()}
// the tab buttons: in a guided session, Movements opens on the movement being danced
function go(k){const was=document.body.dataset.tab;tab(k);if(k==='moves'&&was!=='moves')Library.session(true)}
const FS=()=>document.fullscreenElement||document.webkitFullscreenElement;
async function full(){const e=document.documentElement;try{if(FS())await(document.exitFullscreen||document.webkitExitFullscreen).call(document);else await(e.requestFullscreen?e.requestFullscreen({navigationUI:'hide'}):e.webkitRequestFullscreen())}catch{const t=$('toast');t.textContent='Full screen isn’t allowed here. Try opening the page in your browser.';t.classList.add('on');setTimeout(()=>t.classList.remove('on'),4000)}}
const icon=()=>{$('fullicon').setAttribute('d',FS()?'M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5':'M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5');$('full').setAttribute('aria-label',FS()?'Leave full screen':'Full screen')};
function init(){for(const b of document.querySelectorAll('header [data-tab]'))b.onclick=()=>go(b.dataset.tab);$('full').onclick=full;$('full').hidden=!(document.documentElement.requestFullscreen||document.documentElement.webkitRequestFullscreen);for(const k of['fullscreenchange','webkitfullscreenchange'])document.addEventListener(k,icon);icon();
  addEventListener('keydown',e=>{if((e.key==='f'||e.key==='F')&&!e.ctrlKey&&!e.metaKey&&!$('sheet').open&&e.target.tagName!=='SELECT')full()});Dance.init();Library.init();tab(location.hash==='#movements'?'moves':'dance')}
return{tab,go,init}})();
App.init();
