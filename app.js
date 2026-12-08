'use strict';
const cfg=window.GUEST_GUIDE||{};
const $=id=>document.getElementById(id);
async function available(path){if(!path)return false;try{const u=new URL(path,location.href);if(u.origin!==location.origin)return true;if(location.protocol==='file:')return true;const r=await fetch(u,{method:'HEAD'});return r.ok&&!((r.headers.get('content-type')||'').includes('text/html'));}catch{return false;}}
async function init(){
 if(cfg.logo){const img=$('logo');img.onload=()=>{img.hidden=false;$('wordmark').hidden=true;};img.src=cfg.logo;}
 if(await available(cfg.video)){const v=$('video');v.addEventListener('error',()=>{v.hidden=true;$('video-empty').hidden=false;});v.src=cfg.video;v.hidden=false;$('video-empty').hidden=true;$('video-link').href=cfg.video;$('video-link').hidden=false;}
 if(await available(cfg.pdf)){ $('pdf-empty').hidden=true;$('pdf-actions').hidden=false;$('pdf-open').href=cfg.pdf;$('pdf-download').href=cfg.pdf;$('preview-toggle').addEventListener('click',()=>{const frame=$('pdf-preview');const show=frame.hidden;if(show&&!frame.getAttribute('src'))frame.src=cfg.pdf;frame.hidden=!show;$('pdf-note').hidden=!show;$('preview-toggle').textContent=show?'Hide preview':'Show preview';$('preview-toggle').setAttribute('aria-expanded',String(show));}); }
}
init();
