'use strict';
// Only previously public Suno entries on the artist's account; don’t put private WAVs here.
const tracks=[
 {zh:'又读红楼（女声戏腔版）',en:'Reading Dream of the Red Chamber Again (Opera Vocal)',length:'4:09',url:'https://suno.com/song/dca35c5a-e8d4-481e-8027-f585215f24c7'},
 {zh:'华岩寺晨行',en:'Morning Walk at Huayan Temple',length:'1:43',url:'https://suno.com/song/7c5e83a2-8256-4202-a601-04afe6b7d4b9'},
 {zh:'Mixtape Earth (Instrumental Odyssey)',en:'Mixtape Earth (Instrumental Odyssey)',length:'3:54',url:'https://suno.com/song/8bc86860-9c67-4618-b891-39f90721c50c'}
];
const albums=[['起源','Origins'],['人间','The Human World'],['回声','Echoes'],['错代','Out of Time'],['观山河','Mountains and Rivers'],['Olivia’s Magic','Olivia’s Magic'],['手稿','Manuscripts']];
const el=(tag,value,cl)=>{const e=document.createElement(tag);e.textContent=value;if(cl)e.className=cl;return e};
let lang='zh';const button=document.querySelector('#lang');
function render(){
 document.documentElement.lang=lang==='zh'?'zh-CN':'en';
 document.title=lang==='zh'?'昀赫 YUN H · 音乐官网':'YUN H · Official Music Site';
 for(const n of document.querySelectorAll('[data-zh][data-en]'))n.textContent=n.dataset[lang];
 button.textContent=lang==='zh'?'EN':'中';button.setAttribute('aria-label',lang==='zh'?'Switch to English':'切换至中文');button.setAttribute('aria-pressed',String(lang==='en'));
 document.querySelector('#tracklist').replaceChildren(...tracks.map((s,i)=>{
  const row=el('article','','track');const h=el('h3',s[lang]);h.append(el('span',s.length,'duration'));
  const a=el('a',lang==='zh'?'试听 ↗':'Listen ↗');a.href=s.url;a.target='_blank';a.rel='noopener noreferrer';a.setAttribute('aria-label',(lang==='zh'?'在 Suno 试听：':'Listen on Suno: ')+s[lang]);row.append(el('span',String(i+1).padStart(2,'0'),'num'),h,a);return row;
 }));
 document.querySelector('#albumlist').replaceChildren(...albums.map(([zh,en],i)=>{
  const c=el('article','','album');c.append(el('span','ALBUM / '+String(i+1).padStart(2,'0'),'num'),el('h3',lang==='zh'?zh:en));return c;
 }));
}
try{if(localStorage.getItem('yunh-site-lang')==='en')lang='en'}catch{}
render();button.addEventListener('click',()=>{lang=lang==='zh'?'en':'zh';try{localStorage.setItem('yunh-site-lang',lang)}catch{}render()});
const cv=document.querySelector('#stars'),ctx=cv.getContext('2d'),reduce=matchMedia('(prefers-reduced-motion: reduce)');
if(ctx){
 let seed=1937;const rand=()=>{seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296};
 const points=Array.from({length:150},()=>[rand(),rand(),rand(),rand()]);
 let w=0,h=0;
 function resize(){const d=Math.min(devicePixelRatio||1,1.8);w=innerWidth;h=innerHeight;cv.width=w*d;cv.height=h*d;ctx.setTransform(d,0,0,d,0,0);draw(0);}
 function draw(t){ctx.clearRect(0,0,w,h);for(const [x,y,z,p] of points){const a=0.16+0.42*z+0.08*Math.sin(t*.001+p*6);ctx.fillStyle='rgba(227,220,241,'+a+')';ctx.beginPath();ctx.arc(x*w,(y*h+(t*.004*z)%h)%h,.35+.9*p,0,Math.PI*2);ctx.fill();}}
 let timer=0;function animate(t){draw(t);timer=requestAnimationFrame(animate);}
 function motion(){cancelAnimationFrame(timer);if(reduce.matches||document.hidden)draw(0);else timer=requestAnimationFrame(animate);}
 addEventListener('resize',resize,{passive:true});document.addEventListener('visibilitychange',motion);reduce.addEventListener?.('change',motion);resize();motion();
}
