// Loading a video never requires a login. Pin every request to the archived
// Git commit and check each part before offering the reconstructed file.
'use strict';
const catalogue=fetch('media.json').then(response=>{
  if(!response.ok)throw Error('Missing film catalogue');
  return response.json();
}).catch(()=>null);
const checksum=async data=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',data)),
  v=>v.toString(16).padStart(2,'0')).join('');

for(const container of document.querySelectorAll('[data-film]')){
  const button=container.querySelector('button');
  const output=container.querySelector('output');
  const label=button.textContent;
  let active=null;
  button.addEventListener('click',async()=>{
    if(active){active.abort();return}
    active=new AbortController();
    const signal=active.signal;
    button.textContent='Cancel';
    const progress=document.createElement('progress');
    progress.setAttribute('aria-label','Film download');
    container.insertBefore(progress,output);
    output.textContent='Opening…';
    try{
      const manifest=await catalogue;
      const item=manifest.files.find(entry=>entry.id===container.dataset.film);
      const prefix='https://raw.githubusercontent.com/'+manifest.repository+'/'+manifest.commit+'/';
      const data=[];
      let bytes=0;
      progress.max=item.bytes;
      for(const part of item.parts){
        const response=await fetch(prefix+part.path,{signal,credentials:'omit'});
        if(!response.ok)throw Error('Part unavailable');
        const buf=await response.arrayBuffer();
        if(buf.byteLength!==part.bytes || await checksum(buf)!==part.sha256)
          throw Error('Incomplete part');
        data.push(buf);
        bytes+=buf.byteLength;
        progress.value=bytes;
        output.textContent=Math.round(bytes/item.bytes*100)+'% of '+(item.bytes/1e6).toFixed(1)+' MB';
      }
      signal.throwIfAborted();
      if(bytes!==item.bytes)throw Error('Incomplete film');
      const url=URL.createObjectURL(new Blob(data,{type:'video/mp4'}));
      const video=document.createElement('video');
      video.controls=video.playsInline=true;
      video.setAttribute('aria-label',item.title+' · '+item.version);
      video.src=url;
      const save=document.createElement('a');
      save.href=url;
      save.className='save';
      save.download=item.name;
      save.textContent='Save MP4';
      output.textContent=item.duration+' · '+(bytes/1e6).toFixed(1)+' MB';
      button.textContent='Close';
      const release=()=>{
        video.pause();
        video.remove();
        save.remove();
        URL.revokeObjectURL(url);
        output.textContent='';
        button.textContent=label;
        active=null;
      };
      signal.addEventListener('abort',release,{once:true});
      container.append(save,video);
    }catch(err){
      button.textContent=label;
      output.textContent=signal.aborted?'Cancelled.':'The film could not be verified. Retry online or use the Python downloader.';
      active=null;
    }finally{
      progress.remove();
    }
  });
}
