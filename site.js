'use strict';
const C=window.YUNH_CATALOG||{albums:[],tracks:[],bio:{zh:[],en:[]}};
const $=id=>document.getElementById(id), E=(tag,text='',cl='')=>{const e=document.createElement(tag);e.textContent=text;if(cl)e.className=cl;return e;};
let lang='zh',shown=24,selected=null,trigger=null,openingFromURL=false;
try{if(localStorage.getItem('yunh-site-lang')==='en')lang='en'}catch{}
const S=(zh,en)=>lang==='zh'?zh:en;
const safeUrl=u=>{if(!u)return null;try{const x=new URL(u);if(x.protocol==='https:'&&['suno.com','www.douyin.com','v.douyin.com','music.163.com','y.qq.com','channels.weixin.qq.com','www.qishui.com','open.spotify.com','music.apple.com','www.youtube.com','youtu.be','astralnotes.art'].includes(x.hostname))return x.href;}catch{}return null;};
const normalize=v=>String(v||'').normalize('NFKC').toLocaleLowerCase().trim();
const fmt=t=>Number.isFinite(t)?Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0'):(t||'');
const catalogue=()=>[...C.albums.flatMap(a=>(a.tracks||[]).map((t,i)=>({...t,album:a,pos:t.position||i+1}))),...(C.tracks||[]).map(t=>({...t,album:null}))];
function row(t,i,within){
 const cell=E('article','','track'), h=E('h3',lang==='en'&&t.en?t.en:t.title), meta=[];
 if(!within&&t.album)meta.push(lang==='en'?(t.album.en||t.album.zh):t.album.zh);
 if(fmt(t.duration))meta.push(fmt(t.duration));
 const note=lang==='en'?t.noteEn:t.note;if(note)meta.push(note);
 if(meta.length)h.append(E('span',meta.join(' · '),'track-note'));
 const url=safeUrl(t.url), right=url?E('a',S('试听 ↗','Listen ↗')):E('span',S('暂无公开试听','No public link'),'no-listen');
 if(url){right.href=url;right.target='_blank';right.rel='noopener noreferrer';right.setAttribute('aria-label',S('试听：','Listen: ')+t.title);}
 cell.append(E('span',String(within?(t.pos??i+1):i+1).padStart(2,'0'),'num'),h,right);
 return cell;
}
function cover(a){
 const box=E('div','','cover');box.style.setProperty('--tint',/^#[0-9a-f]{6}$/i.test(a.tint||'')?a.tint:'#56465c');
 if(a.cover&&/^cover-[a-z0-9-]+\.(webp|jpg|png|svg)$/.test(a.cover)){
  const img=E('img');img.src='./'+a.cover;img.alt='';img.width=600;img.height=600;img.loading='lazy';img.decoding='async';img.addEventListener('error',()=>{img.remove();box.append(E('span','✦','sigil'));},{once:true});box.append(img);
 }else box.append(E('span','✦','sigil'));
 return box;
}
function albumBlocks(){
 $('albumlist').replaceChildren(...C.albums.map((a,i)=>{
  const b=E('button','','album');b.type='button';
  const caption=E('div','','album-caption'), name=lang==='en'?(a.en||a.zh):a.zh;
  caption.append(E('span','NO. '+String(i+1).padStart(2,'0')+(a.releaseYear?' / '+a.releaseYear:''),'num'),E('h3',name),E('small',((a.tracks||[]).length?S(a.tracks.length+' 首公开曲目',a.tracks.length+' tracks listed'):S('曲目暂未公开','Tracks not yet listed'))));
  b.append(cover(a),caption);b.setAttribute('aria-haspopup','dialog');b.addEventListener('click',()=>{trigger=b;openAlbum(a.id);});return b;
 }));
 const ct=catalogue();$('catalog-summary').textContent=S(C.albums.length+' 张专辑 · '+ct.length+' 条公开曲目记录',C.albums.length+' albums · '+ct.length+' track entries');
}
function renderTracks(){
 const q=normalize($('track-query').value), all=catalogue(), playable=$('playable-only').checked;
 const filtered=all.filter(t=>(!playable||safeUrl(t.url))&&(!q||normalize([t.title,t.en,t.album?.zh,t.album?.en].filter(Boolean).join(' ')).includes(q)));
 $('results-summary').textContent=filtered.length?S('显示 '+Math.min(shown,filtered.length)+' / '+filtered.length+' 条',Math.min(shown,filtered.length)+' of '+filtered.length+' tracks'):S('没找到。可以试试歌名的一部分，或取消「只看可试听」。','No matches. Try part of a title, or show tracks without links.');
 $('tracklist').replaceChildren(...filtered.slice(0,shown).map((t,i)=>row(t,i,false)));$('more-tracks').hidden=shown>=filtered.length;
}
function paintAlbum(a){
 $('album-kicker').textContent='YUN H / '+String(C.albums.indexOf(a)+1).padStart(2,'0');
 $('album-title').textContent=lang==='en'?(a.en||a.zh):a.zh;
 $('album-description').textContent=(lang==='en'?a.descriptionEn:a.description)||''; const listen=safeUrl(a.listenUrl);if(listen){const link=E('a',S('试听专辑 ↗','Listen to album ↗'),'album-listen');link.href=listen;link.target='_blank';link.rel='noopener noreferrer';$('album-description').append(document.createElement('br'),link);}
 $('album-cover').replaceChildren(cover(a));
 $('album-tracks').replaceChildren(...((a.tracks||[]).length?a.tracks.map((t,i)=>row(t,i,true)):[E('p',S('这张专辑的曲目暂未公开。','Tracks for this album are not listed yet.'),'menu-note')]));
}
function openAlbum(id){
 const a=C.albums.find(e=>e.id===id);if(!a)return;
 selected=a;paintAlbum(a);
 if(!$('album-dialog').open)$('album-dialog').showModal();
 if(!openingFromURL){const u=new URL(location.href);u.searchParams.set('album',a.id);history.replaceState(null,'',u);}
 $('close-album').focus({preventScroll:true});
}
function render(){
 document.documentElement.lang=S('zh-CN','en');document.title=S('昀赫 YUN H · 音乐官网','YUN H · Official Music Site');
 for(const e of document.querySelectorAll('[data-zh][data-en]'))e.textContent=e.dataset[lang];
 $('lang').textContent=S('EN','中');$('lang').setAttribute('aria-label',S('Switch to English','切换至中文'));
 $('bio-text').replaceChildren(...((C.bio?.[lang]||[]).map(v=>E('p',v))));
 $('track-query').placeholder=S('搜索歌名或专辑','Search songs or albums');albumBlocks();renderTracks();if(selected)paintAlbum(selected);
}
$('lang').addEventListener('click',()=>{lang=S('en','zh');try{localStorage.setItem('yunh-site-lang',lang)}catch{}render();});
$('close-album').addEventListener('click',()=>$('album-dialog').close());
$('album-dialog').addEventListener('close',()=>{selected=null;const u=new URL(location.href);u.searchParams.delete('album');history.replaceState(null,'',u);if(trigger?.isConnected)trigger.focus({preventScroll:true});trigger=null;});
$('album-dialog').addEventListener('click',ev=>{if(ev.target===$('album-dialog')){const b=ev.target.getBoundingClientRect();if(ev.clientX<b.left||ev.clientX>b.right||ev.clientY<b.top||ev.clientY>b.bottom)ev.target.close();}});
$('track-query').addEventListener('input',()=>{shown=24;renderTracks();});
$('playable-only').addEventListener('change',()=>{shown=24;renderTracks();});
$('more-tracks').addEventListener('click',()=>{shown+=24;renderTracks();});
$('clear-query').addEventListener('click',()=>{$('track-query').value='';shown=24;renderTracks();$('track-query').focus();});
render();const aid=new URL(location.href).searchParams.get('album');if(aid){openingFromURL=true;openAlbum(aid);openingFromURL=false;}
const cv=$('stars'),ctx=cv.getContext('2d'),reduce=matchMedia('(prefers-reduced-motion: reduce)');
if(ctx){
 let seed=1937;const rand=()=>{seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296};
 const points=Array.from({length:innerWidth<620?78:125},()=>[rand(),rand(),rand(),rand()]);
 let w=0,h=0;
 function resize(){const d=Math.min(devicePixelRatio||1,1.8);w=innerWidth;h=innerHeight;cv.width=w*d;cv.height=h*d;ctx.setTransform(d,0,0,d,0,0);draw(0);}
 function draw(t){ctx.clearRect(0,0,w,h);for(const [x,y,z,p] of points){const a=0.16+0.42*z+0.08*Math.sin(t*.001+p*6);ctx.fillStyle='rgba(227,220,241,'+a+')';ctx.beginPath();ctx.arc(x*w,(y*h+(t*.004*z)%h)%h,.35+.9*p,0,Math.PI*2);ctx.fill();}}
 let timer=0,last=0;function animate(t){if(t-last>=31){draw(t);last=t;}timer=requestAnimationFrame(animate);}
 function motion(){cancelAnimationFrame(timer);if(reduce.matches||document.hidden)draw(0);else timer=requestAnimationFrame(animate);}
 addEventListener('resize',resize,{passive:true});document.addEventListener('visibilitychange',motion);reduce.addEventListener?.('change',motion);resize();motion();
}
