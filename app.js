'use strict';
const config=window.GUEST_GUIDE;
const $=id=>document.getElementById(id);
const url=path=>new URL(path,document.baseURI).href;
const pdf=url(config.pdf), video=url(config.video);
$('hero').style.backgroundImage=`linear-gradient(0deg,rgba(12,40,42,.55),rgba(12,40,42,.18)),url("${url(config.hero)}")`;
const logo=$('logo');logo.addEventListener('load',()=>{logo.hidden=false;$('brandText').hidden=true});logo.src=url(config.logo);
$('videoLink').href=video;$('video').addEventListener('error',()=>{$('videoError').hidden=false});
$('pdfLink').href=pdf;$('downloadLink').href=pdf;

// V1.4.1: configure muted inline playback before assigning source.
(function setupScrollPlayback(){
 const player=$('video');
 player.defaultMuted=true; player.muted=true; player.playsInline=true;
 player.setAttribute('muted',''); player.setAttribute('playsinline','');
 player.setAttribute('webkit-playsinline','');
 let active=false, pending=false, scheduled=false;
 function sync(){
   const r=player.getBoundingClientRect();
   const w=document.documentElement.clientWidth, h=document.documentElement.clientHeight;
   const overlap=Math.max(0,Math.min(r.bottom,h)-Math.max(r.top,0))*Math.max(0,Math.min(r.right,w)-Math.max(r.left,0));
   const possible=Math.min(r.height,h)*Math.min(r.width,w);
   const ratio=possible>0?overlap/possible:0;
   active=!document.hidden && ratio >= (active ? .15 : .35);
   if(!active){if(!player.paused)player.pause();return;}
   if(player.ended||!player.paused||pending)return;
   pending=true;
   Promise.resolve(player.play()).then(()=>{if(!active||document.hidden)player.pause();}).catch(err=>{console.debug('Video autoplay:',err.name);}).finally(()=>{pending=false;});
 }
 function schedule(){if(!scheduled){scheduled=true;requestAnimationFrame(()=>{scheduled=false;sync();});}}
 if('IntersectionObserver' in window){const observer=new IntersectionObserver(schedule,{threshold:[0,.1,.15,.25,.35,.5,.75,1]});observer.observe(player);}
 window.addEventListener('scroll',schedule,{passive:true});
 window.addEventListener('resize',schedule,{passive:true});
 window.addEventListener('pageshow',schedule);
 document.addEventListener('visibilitychange',sync);
 player.addEventListener('loadedmetadata',schedule);
 player.addEventListener('canplay',schedule);
 player.src=video; schedule();
})();

(async()=>{
 const status=$('readerStatus'), canvas=$('pdfCanvas'), viewport=$('pdfViewport');
 const prev=$('prevPage'),next=$('nextPage'),out=$('zoomOut'),inn=$('zoomIn');
 let doc,page=1,zoom=1,busy=false,pending=false;
 function buttons(){viewport.classList.toggle("swipe-ready",zoom===1);prev.disabled=busy||page<=1;next.disabled=busy||page>=doc.numPages;out.disabled=busy||zoom<=1;inn.disabled=busy||zoom>=3;}
 function fail(){status.hidden=false;status.textContent='Preview unavailable. Open the full PDF below.'; $('pdfError').hidden=false;canvas.hidden=true;[prev,next,out,inn].forEach(b=>b.disabled=true);}
 async function render(){if(busy){pending=true;return;}busy=true;buttons();try{
 const current=await doc.getPage(page);const base=current.getViewport({scale:1});const width=Math.max(100,viewport.clientWidth-16);const scale=width/base.width*zoom;const view=current.getViewport({scale});const ratio=Math.min(window.devicePixelRatio||1,2,Math.sqrt(12000000/(view.width*view.height)));canvas.width=Math.ceil(view.width*ratio);canvas.height=Math.ceil(view.height*ratio);canvas.style.width=`${view.width}px`;canvas.style.height=`${view.height}px`;await current.render({canvasContext:canvas.getContext('2d'),viewport:view,transform:[ratio,0,0,ratio,0,0]}).promise;canvas.hidden=false;status.hidden=true;$('pageCount').textContent=`${page} / ${doc.numPages}`;canvas.setAttribute('aria-label',`PDF page ${page} of ${doc.numPages}`);
 }catch(e){fail();return;}finally{busy=false;}buttons();if(pending){pending=false;render();}}
 try{const lib=await import('https://cdn.jsdelivr.net/npm/pdfjs-dist@4.10.38/build/pdf.mjs');lib.GlobalWorkerOptions.workerSrc='https://cdn.jsdelivr.net/npm/pdfjs-dist@4.10.38/build/pdf.worker.mjs';doc=await lib.getDocument({url:pdf,cMapUrl:'https://cdn.jsdelivr.net/npm/pdfjs-dist@4.10.38/cmaps/',cMapPacked:true,standardFontDataUrl:'https://cdn.jsdelivr.net/npm/pdfjs-dist@4.10.38/standard_fonts/'}).promise;
 prev.onclick=()=>{if(!busy&&page>1){page--;viewport.scrollTop=0;viewport.scrollLeft=0;render();}};next.onclick=()=>{if(!busy&&page<doc.numPages){page++;viewport.scrollTop=0;viewport.scrollLeft=0;render();}};out.onclick=()=>{if(!busy){zoom=Math.max(1,zoom-.25);render();}};inn.onclick=()=>{if(!busy){zoom=Math.min(3,zoom+.25);render();}};
 // Horizontal touch gestures change page only at fit-to-width zoom.
 let gesture=null;
 viewport.addEventListener('touchstart',e=>{
   gesture=null;
   if(e.touches.length!==1||zoom!==1||busy||canvas.hidden)return;
   const t=e.touches[0];gesture={id:t.identifier,x:t.clientX,y:t.clientY};
 },{passive:true});
 viewport.addEventListener('touchmove',e=>{
   if(!gesture)return;
   if(e.touches.length!==1){gesture=null;return;}
   const t=e.touches[0],dx=Math.abs(t.clientX-gesture.x),dy=Math.abs(t.clientY-gesture.y);
   if(dy>18&&dy>dx){gesture=null;}
 },{passive:true});
 viewport.addEventListener('touchcancel',()=>{gesture=null;},{passive:true});
 viewport.addEventListener('touchend',e=>{
   const start=gesture;gesture=null;
   if(!start||e.touches.length||busy||zoom!==1||canvas.hidden)return;
   const t=Array.from(e.changedTouches).find(t=>t.identifier===start.id);if(!t)return;
   const dx=t.clientX-start.x,dy=t.clientY-start.y;
   if(Math.abs(dx)<45||Math.abs(dx)<Math.abs(dy)*1.5)return;
   const button=dx<0?next:prev;if(!button.disabled)button.click();
 },{passive:true});
 await render();let timer;window.addEventListener('resize',()=>{clearTimeout(timer);timer=setTimeout(render,200);});
 }catch(e){fail();}
})();
