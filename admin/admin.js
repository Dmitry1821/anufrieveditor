'use strict';
const $=id=>document.getElementById(id);
const names=['Reels / Shorts','Длинные ролики','Короткие ролики'];
names.forEach((name,i)=>['filter','category'].forEach(id=>$(id).add(new Option(name,i))));
const dialog=$('editor'),video=$('preview');
let folder,items=[],original='',editing,source,cover,duration,locked=false,serial=0;
const urls=new Set();
function url(blob){const u=URL.createObjectURL(blob);urls.add(u);return u}
function release(){for(const u of urls)URL.revokeObjectURL(u);urls.clear()}
const id=()=>'v'+crypto.randomUUID().replaceAll('-','');
const say=text=>$('status').textContent=text;
const hint=text=>$('hint').textContent=text;
function parse(text){
 const d=JSON.parse(text);
 if(d.version!==1||!Array.isArray(d.items)||new Set(d.items.map(x=>x.id)).size!==d.items.length||
 d.items.some(x=>!/^(film\d+|v[a-f0-9]{32})$/.test(x.id)||!/^[a-z0-9]+\.webp$/.test(x.poster)||!/^\d+:\d\d$/.test(x.duration)||typeof x.title!=='string'||![0,1,2].includes(x.category)))throw Error('Нужна папка anufrieveditor с актуальным catalog.json');
 return d.items;
}
async function read(root,name){return (await root.getFileHandle(name)).getFile()}
async function write(name,blob){
 const handle=await folder.getFileHandle(name,{create:true});
 const stream=await handle.createWritable();
 try{await stream.write(blob);await stream.close()}catch(e){await stream.abort().catch(()=>{});throw e}
}
async function check(){
 if(!folder||await (await read(folder,'catalog.json')).text()!==original)throw Error('Каталог изменился. Выберите папку заново, чтобы не затереть правки.');
}
async function save(next){
 await check();
 next.sort((a,b)=>a.category-b.category);const text=JSON.stringify({version:1,items:next},null,2)+'\n';
 await write('catalog.json',text);
 original=text;items=next;
 await render();
 say('Сохранено локально. Для публикации в GitHub Desktop нажмите Commit to main → Push origin.');
}
async function render(){await renderRows();document.getElementById("add").disabled=!folder}function problem(e){return e.name==='NotFoundError'?'Файл не найден. Выберите корень полной копии anufrieveditor.':e.message}
async function run(fn){
 if(locked)return;
 locked=true;document.querySelector("main").inert=true;
 try{await fn()}catch(e){if(e.name!=='AbortError')(dialog.open?hint:say)(problem(e))}
 finally{locked=false;document.querySelector("main").inert=false}
}
function button(text,fn,off=false){
 const b=document.createElement('button');b.textContent=text;b.disabled=off||!folder;b.onclick=()=>run(fn);return b;
}
async function renderRows(){
 release();
 const box=$('library');box.replaceChildren();
 $('add').disabled=true;
 for(const [category,label] of names.entries()){
  if($('filter').value!==''&&+$('filter').value!==category)continue;
  const group=items.filter(x=>x.category===category);
  const h=document.createElement('h2');h.textContent=label+' · '+group.length;box.append(h);
  for(const [i,x] of group.entries()){
   const row=document.createElement('div');row.className='row';
   const image=new Image();image.alt='';
   image.src=folder?url(await read(folder,x.poster)):'../'+x.poster;
   const info=document.createElement('div');info.className='info';info.textContent=x.title;
   const time=document.createElement('small');time.textContent=x.duration;info.append(time);
   const actions=document.createElement('div');actions.className='buttons';
   const download=document.createElement('a');download.download=x.title+'.mp4';download.textContent='Скачать';
   download.href=folder?url(await read(folder,x.id+'.mp4')):'../'+x.id+'.mp4';
   const swap=async step=>{
    const next=items.slice(),a=items.indexOf(x),b=items.indexOf(group[i+step]);
    [next[a],next[b]]=[next[b],next[a]];await save(next);
   };
   const up=button('↑',()=>swap(-1),i===0),down=button('↓',()=>swap(1),i===group.length-1);
   up.setAttribute('aria-label','Поднять '+x.title);down.setAttribute('aria-label','Опустить '+x.title);
   actions.append(up,down,button('Изменить',()=>edit(x)),download,button('Убрать',async()=>{
    if(confirm('Убрать «'+x.title+'» из портфолио? Файл останется в публичном репозитории.'))await save(items.filter(f=>f!==x))
   }));
   row.append(image,info,actions);box.append(row);
  }
 }
}
$('filter').onchange=()=>run(render);
$('connect').onclick=()=>run(async()=>{
 if(!window.showDirectoryPicker)throw Error('Откройте страницу в Chrome или Edge на компьютере.');
 const root=await window.showDirectoryPicker({mode:'readwrite'});
 const text=await (await read(root,'catalog.json')).text();
 const next=parse(text);
 await read(root,'index.html');
 for(const x of next){await read(root,x.poster);await read(root,x.id+'.mp4')}
 folder=root;original=text;items=next;
 await render();$('add').hidden=false;$('guide').open=false;say(root.name+' · '+items.length+' видео. Изменения сохраняются на этом компьютере.');
});
$('add').onclick=()=>run(()=>edit(null));
async function edit(x){
 $('form').reset();editing=x;cover=null;source=null;duration=x?.duration;
 $('caption').textContent=x?'Изменить видео':'Новое видео';
 $('upload').hidden=!!x;
 $('category').value=x?.category??($('filter').value||0);
 $('title').value=x?.title||'';
 $('thumb').hidden=!x;
 $('save').disabled=!x;$('frame').disabled=true;
 hint(x?'Измените название, раздел или обложку.':'Выберите видео. Обложка создастся автоматически.');
 if(x){$('thumb').src=url(await read(folder,x.poster));video.src=url(await read(folder,x.id+'.mp4'))}
 dialog.showModal();
}
function cleanup(){
 serial++;video.pause();video.removeAttribute('src');video.load();$('thumb').removeAttribute('src');
 source=cover=editing=null;
}
$('cancel').onclick=()=>{if(!locked)dialog.close()};
dialog.oncancel=e=>{if(locked)e.preventDefault()};
dialog.onclose=cleanup;
async function capture(img,w,h){
 const stamp=serial;
 const canvas=document.createElement('canvas');
 canvas.width=480;canvas.height=Math.max(1,Math.min(1200,Math.round(480*h/w)));
 canvas.getContext('2d').drawImage(img,0,0,canvas.width,canvas.height);
 const blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/webp',.87));
 if(stamp!==serial||!dialog.open)return;
 if(!blob)throw Error('Не удалось сделать обложку');
 cover=blob;$('thumb').src=url(blob);$('thumb').hidden=false;
 $('save').disabled=!(editing||source&&duration);hint('Обложка готова. После сохранения опубликуйте изменения через GitHub Desktop.');
}
$('file').onchange=async()=>{
 const file=$('file').files[0];if(!file)return;
 serial++;source=cover=duration=null;
 $('save').disabled=$('frame').disabled=$('thumb').hidden=true;
 video.removeAttribute('src');video.load();
 if(!/\.mp4$/i.test(file.name)||file.size>99*1024**2||!file.size)return hint('Выберите MP4 до 99 МиБ. Большой файл сначала сожмите в H.264/AAC.');
 source=file;$('title').value=file.name.slice(0,-4).slice(0,70);
 hint('Подготовка обложки…');video.src=url(file);
};
video.onloadedmetadata=()=>{
 if(!source)return;
 if(!Number.isFinite(video.duration)||!video.videoWidth||video.duration<=0)return hint('Проверьте формат видео.');
 const t=Math.max(1,Math.round(video.duration));
 duration=Math.floor(t/60)+':'+String(t%60).padStart(2,'0');
 $('category').value=video.videoHeight>video.videoWidth?0:t>=90?1:2;
 video.currentTime=Math.min(1,video.duration/3);
};
video.onloadeddata=()=>{$('frame').disabled=false};
video.onseeked=()=>{if(source&&!cover&&duration)capture(video,video.videoWidth,video.videoHeight).catch(e=>hint(e.message))};
video.onerror=()=>{if(video.hasAttribute('src')){hint('Браузер не смог воспроизвести файл. Используйте MP4 H.264/AAC.');if(!editing)$('save').disabled=true}};
$('frame').onclick=()=>run(()=>capture(video,video.videoWidth,video.videoHeight));
$('image').onchange=()=>run(async()=>{
 const f=$('image').files[0];if(!f)return;
 if(!['image/jpeg','image/png','image/webp'].includes(f.type)||f.size>15*1024**2)throw Error('Выберите JPG, PNG или WebP до 15 МиБ.');
 const img=await createImageBitmap(f);try{await capture(img,img.width,img.height)}finally{img.close()}
});
$('form').onsubmit=e=>{
 e.preventDefault();run(async()=>{
 const title=$('title').value.trim(),category=+$('category').value;
 if(!title)throw Error('Укажите название.');
 if(!editing&&(!cover||!source||!duration||video.error))throw Error('Проверьте видео и обложку.');
 await check();
 const key=editing?.id||id(),poster=cover?id()+'.webp':editing.poster;
 const row={id:key,title,duration,category,poster};
 const next=editing?items.map(x=>x===editing?row:x):[row,...items];
 hint('Сохраняю файлы…');
 if(source)await write(key+'.mp4',source);
 if(cover)await write(poster,cover);
 $('filter').value=category;
 await save(next);dialog.close();
 });
};
run(async()=>{
 const r=await fetch('../catalog.json',{cache:'no-store'});if(!r.ok)throw Error('Не удалось загрузить каталог.');
 if(folder)return;
 items=parse(await r.text());await render();say('Просмотр · '+items.length+' видео. Для редактирования выберите локальную копию сайта.');
});





uploadedVideos('..').then(list=>{
 if(!list.length)return;
 const root=$('online');
 const h=document.createElement('h2');h.textContent='Загружено через браузер';root.append(h);
 for(const film of list){
  const a=document.createElement('a');a.href='../'+film.src;a.download='';
  a.textContent=names[film.category]+' · '+film.title+' ↓';root.append(a);
 }
}).catch(()=>{$('online').textContent='Список загрузок временно недоступен.'});
