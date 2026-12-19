async function uploadedVideos(base='.') {
 const r=await fetch(base+'/uploads.json',{cache:'no-cache'});
 if(!r.ok)throw Error('Нет списка загрузок');
 const files=await r.json();
 const result=[];
 for(const path of files){
  const match=/^\/uploads\/(reels|long|short)\/([^/]+\.mp4)$/i.exec(path);
  if(!match)continue;
  const [,dir,file]=match;
  const category=['reels','long','short'].indexOf(dir);
  if(category<0)continue;
  result.push({category,title:file.slice(0,-4).replaceAll('_',' '),
   src:'uploads/'+dir+'/'+encodeURIComponent(file),
   poster:['reels','youtube','motion'][category]+'.webp',duration:'MP4'});
 }
 return result;
}
