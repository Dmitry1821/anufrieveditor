const email = ''; // Адрес для заявок
const $ = s => document.querySelector(s);
const clips = [
 ['reels','Reels / Shorts','Короткие ролики с ритмом, субтитрами и акцентами, которые удерживают внимание.','M4 8h16v12H4z M4 8L3 4l16-3 1 4z M8 4l3 3m3-4 3 3 M10 12l4 2-4 2z'],
 ['youtube','YouTube','Длинные видео с выстроенным сюжетом и динамичным монтажом.','M2 8Q2 5 5 5H19Q22 5 22 8V16Q22 19 19 19H5Q2 19 2 16Z M10 9l5 3-5 3z'],
 ['motion','Motion Graphics','Анимация, графика и визуальные эффекты, усиливающие смысл.','M2 7l10-5 10 5-10 5z M2 12l10 5 10-5 M2 17l10 5 10-5']
];
let films=[],groups=[];
const escapeText=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
async function loadPortfolio(){
 const response=await fetch('./catalog.json',{cache:'no-cache'});
 if(!response.ok)throw Error('catalog');
 const data=await response.json();
 films=data.items.filter(f=>/^(film\d+|v[a-f0-9]{32})$/.test(f.id)&&/^[a-z0-9]+\.webp$/.test(f.poster)&&/^\d+:\d\d$/.test(f.duration)&&typeof f.title==='string');
 try{films.unshift(...await uploadedVideos())}catch(e){console.warn(e)}
 groups=['Reels / Shorts','Длинные ролики','Короткие ролики'].map((name,i)=>{
 const items=films.flatMap((f,k)=>f.category===i?[k]:[]);
 return [name,items.length+' видео · '+(i?'16:9':'9:16'),items];
 });
 $('#works').innerHTML=groups.map(([name,desc,items],i)=>{
 const [id,,,path]=clips[i];
 return `<div class="collection">
 <button class="card" ${items.length?'data-play="'+items[0]+'"':'disabled'} aria-label="${name} · ${desc}">
 <img src="./${id}.webp" alt="">
 <span class="tag"><svg viewBox="0 0 24 24"><path d="${path}"/></svg>${name}</span>
 ${items.length?'<em></em><span class="arrow">→</span>':''}<span class="caption"><strong>${name}</strong>${desc}</span></button>
 ${items.map(k=>`<button class="film" data-play="${k}"><img src="${films[k].poster}" alt=""><span>${escapeText(films[k].title)}</span><small>${films[k].duration}</small></button>`).join('')}
 </div>`}).join('');
}
function refresh(){
 loadPortfolio().catch(()=>{
 const retry=document.createElement('button');
 retry.textContent='Не удалось загрузить работы. Повторить';
 retry.onclick=refresh;
 $('#works').replaceChildren(retry);
 });
}
refresh();
const menu=open=>{$('nav').classList.toggle('open',open);$('#toggle').setAttribute('aria-expanded',open);$('#toggle').textContent=open?'×':'☰'};
const player=$('#player'), video=$('video'), order=$('#order');
function playFilm(id){
 const group=groups.find(g=>g[2].includes(+id));
 $('#player strong').textContent=films[id].title;
 $('#playlist').innerHTML=group[2].map(k=>`<button data-play="${k}" aria-pressed="${k===+id}">${escapeText(films[k].title)} · ${films[k].duration}</button>`).join('');
 video.poster=films[id].poster;
 video.src=films[id].src || films[id].id+'.mp4';
 if(!player.open)player.showModal();
 video.play().catch(()=>{});
}
document.addEventListener('click',e=>{
 const el=e.target.closest('button,a');
 if(el===$('#toggle'))return menu(!$('nav').classList.contains('open'));
 menu(false);
 if(el?.matches('[data-order]'))order.showModal();
 if(el?.dataset.play)playFilm(el.dataset.play);
 if(el?.matches('.close'))el.closest('dialog').close();
 if(e.target.matches('dialog')&&e.target===document.elementFromPoint(e.clientX,e.clientY)){
   const r=e.target.getBoundingClientRect();
   if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)e.target.close();
 }
});
document.addEventListener('keydown',e=>{if(e.key==='Escape')menu(false)});
player.onclose=()=>{video.pause();video.removeAttribute('src');video.load()};
if(email){$('#note').textContent=email;$('form button').textContent='Открыть в почте'}
$('form').onsubmit=async e=>{
 e.preventDefault();
 const info=$('textarea').value.trim();
 if(!info){$('textarea').focus();return}
 const msg='Монтаж — '+$('select').value+'\n'+info;
 if(email){location.href='mailto:'+email+'?subject='+encodeURIComponent('Заказ на монтаж')+'&body='+encodeURIComponent(msg);return}
 try{await navigator.clipboard.writeText(msg);$('#note').textContent='Скопировано. Вставьте описание в переписку с монтажёром.'}
 catch{
   let box=$('#manual');
   if(!box){
     box=document.createElement('textarea');
     box.id='manual';
     box.readOnly=true;
     box.setAttribute('aria-label','Описание для копирования');
     $('#note').after(box);
   }
   box.value=msg;
   box.select();
   $('#note').textContent='Скопируйте выделенный текст вручную.';
 }
};


