const email = ''; // Адрес для заявок
const $ = s => document.querySelector(s);
const clips = [
 ['reels','Reels / Shorts','Короткие ролики с ритмом, субтитрами и акцентами, которые удерживают внимание.','M4 8h16v12H4z M4 8L3 4l16-3 1 4z M8 4l3 3m3-4 3 3 M10 12l4 2-4 2z'],
 ['youtube','YouTube','Длинные видео с выстроенным сюжетом и динамичным монтажом.','M2 8Q2 5 5 5H19Q22 5 22 8V16Q22 19 19 19H5Q2 19 2 16Z M10 9l5 3-5 3z'],
 ['motion','Motion Graphics','Анимация, графика и визуальные эффекты, усиливающие смысл.','M2 7l10-5 10 5-10 5z M2 12l10 5 10-5 M2 17l10 5 10-5']
];
$('#works').innerHTML=clips.map(([id,name,desc,path])=>`
<button class="card" data-play="${id}" aria-label="Смотреть демо · ${name}">
<img src="./${id}.webp" alt="">
<span class="tag"><svg viewBox="0 0 24 24"><path d="${path}"/></svg>${name}</span>
<em></em><span class="caption"><strong>${name}</strong>${desc}</span><span class="arrow">→</span></button>`).join('');
const menu=open=>{$('nav').classList.toggle('open',open);$('#toggle').setAttribute('aria-expanded',open);$('#toggle').textContent=open?'×':'☰'};
const player=$('#player'), video=$('video'), order=$('#order');
document.addEventListener('click',e=>{
 const el=e.target.closest('button,a');
 if(el===$('#toggle'))return menu(!$('nav').classList.contains('open'));
 menu(false);
 if(el?.matches('[data-order]'))order.showModal();
 if(el?.dataset.play){
   const id=el.dataset.play;
   $('#player strong').textContent=(clips.find(c=>c[0]===id)?.[1]||'Шоурил')+' · Демо';
   video.src='./'+id+'.mp4';
   player.showModal();
   video.play().catch(()=>{});
 }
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


