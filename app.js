const $=s=>document.querySelector(s);
const films=[
 [3,'Уличное интервью','0:48','reels'],
 [4,'Frambini','0:44','reels'],
 [5,'Идеи для Reels','0:24','reels'],
 [1,'Fort Point','7:41','long'],
 [6,'2027','2:18','long'],
 [0,'Страшное видео 12','1:17','short'],
 [2,'Миша Литвин','0:50','short']
];
const labels={reels:'Reels / Shorts',long:'Длинное видео',short:'Короткое видео'};
const grid=$('.grid'),dialog=$('dialog'),video=$('video');
let list=films,pos=0;
function filter(type){
 list=films.filter(f=>type==='all'||f[3]===type);
 document.querySelectorAll('[data-filter]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.filter===type));
 $('sup').textContent=String(list.length).padStart(2,'0');
 grid.innerHTML=list.map(([id,title,time,kind])=>`
 <button class="film ${kind}" data-id="${id}" aria-label="Смотреть ${title}, ${time}">
 <img alt="" src="poster${id}.webp"><span class="duration">${time}</span>
 <span class="caption"><small>${labels[kind]}</small><strong>${title}</strong></span><i aria-hidden="true"></i></button>`).join('');
}
filter('all');
function play(index){
 pos=(index+list.length)%list.length;
 const [id,title,time]=list[pos];
 $('#error').hidden=true;
 $('#title').textContent=title;
 $('#counter').textContent=(pos+1)+' / '+list.length+'   ·   '+time;
 video.poster='poster'+id+'.webp';
 video.src='film'+id+'.mp4';
 if(!dialog.open)dialog.showModal();
 video.play().catch(()=>{});
}
video.onerror=()=>{if(dialog.open&&video.hasAttribute('src')){$('#error a').href=video.src;$('#error').hidden=false}};
document.addEventListener('click',e=>{
 const b=e.target.closest('button,a');
 if(!b)return;
 if(b.dataset.filter)filter(b.dataset.filter);
 if(b.dataset.pick)filter(b.dataset.pick);
 if(b.matches('.hot,footer a[href="#works"]'))filter('all');
 if(b.dataset.id){
  if(b.matches('.visual'))list=films;
  play(list.findIndex(f=>f[0]===Number(b.dataset.id)));
 }
});
$('#close').onclick=()=>dialog.close();
$('#prev').onclick=()=>play(pos-1);
$('#next').onclick=()=>play(pos+1);
dialog.onclick=e=>{
 const r=dialog.getBoundingClientRect();
 if(e.target===dialog&&(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom))dialog.close();
};
dialog.onclose=()=>{video.pause();video.removeAttribute('src');video.load();list=films.filter(f=>$('.filters [aria-pressed=true]').dataset.filter==='all'||f[3]===$('.filters [aria-pressed=true]').dataset.filter)};
const links=[...document.querySelectorAll('nav a')];
function updateNav(){
 const active=scrollY+innerHeight>=document.documentElement.scrollHeight-3?links.at(-1):links.filter(a=>$(a.hash).getBoundingClientRect().top<innerHeight*.36).pop()||links[0];
 for(const a of links)if(a===active)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current');
}
window.addEventListener('scroll',updateNav,{passive:true});updateNav();

