(() => {
  const canvas=document.getElementById('earthCanvas'),ctx=canvas.getContext('2d');
  let rotation=-.55,dragging=false,lastX=0,lastY=0,velocity=0,lastTime=0,raf=0;
  const W=canvas.width,H=canvas.height,cx=W/2,cy=H/2,R=218;
  const continents=[
    [[-168,70],[-145,72],[-125,58],[-130,48],[-118,32],[-105,24],[-97,17],[-83,9],[-78,20],[-83,29],[-76,39],[-60,48],[-65,58],[-95,72],[-125,74]],
    [[-81,12],[-69,8],[-51,-2],[-45,-15],[-54,-32],[-68,-55],[-77,-42],[-80,-15]],
    [[-10,70],[25,72],[55,58],[48,42],[38,35],[30,30],[20,12],[5,5],[-8,16],[-17,35],[-10,50]],
    [[35,35],[50,48],[80,55],[105,60],[135,52],[160,60],[178,50],[155,35],[140,25],[125,8],[105,5],[95,20],[75,8],[55,20]],
    [[-17,35],[5,37],[35,30],[48,10],[40,-10],[28,-34],[15,-35],[2,-20],[-10,5]],
    [[112,-11],[153,-12],[154,-28],[135,-40],[115,-32]],
    [[-52,82],[-20,80],[-25,60],[-45,58],[-60,68]]
  ];
  const inside=(lon,lat,poly)=>{let c=false;for(let i=0,j=poly.length-1;i<poly.length;j=i++){const a=poly[i],b=poly[j];if(((a[1]>lat)!==(b[1]>lat))&&(lon<(b[0]-a[0])*(lat-a[1])/(b[1]-a[1])+a[0]))c=!c}return c};
  function roundedRect(x,y,w,h,r,color){ctx.fillStyle=color;ctx.beginPath();ctx.roundRect(x,y,w,h,r);ctx.fill()}
  function draw(){
    ctx.clearRect(0,0,W,H);
    const glow=ctx.createRadialGradient(cx,cy,40,cx,cy,R+35);glow.addColorStop(0,'#304f2e');glow.addColorStop(.75,'#172d1c');glow.addColorStop(1,'#0b160e00');ctx.fillStyle=glow;ctx.beginPath();ctx.arc(cx,cy,R+35,0,Math.PI*2);ctx.fill();
    ctx.save();ctx.beginPath();ctx.arc(cx,cy,R,0,Math.PI*2);ctx.clip();
    const base=ctx.createLinearGradient(cx-R,cy-R,cx+R,cy+R);base.addColorStop(0,'#6f9d4e');base.addColorStop(.55,'#426f3e');base.addColorStop(1,'#203d2c');ctx.fillStyle=base;ctx.fillRect(cx-R,cy-R,R*2,R*2);
    const step=8;
    for(let y=-R;y<=R;y+=step){for(let x=-R;x<=R;x+=step){
      const nx=x/R,ny=y/R,d=nx*nx+ny*ny;if(d>1)continue;
      const lat=Math.asin(-ny)*180/Math.PI,lon=(Math.atan2(nx,Math.sqrt(1-d))*180/Math.PI-rotation*180/Math.PI+540)%360-180;
      const land=continents.some(poly=>inside(lon,lat,poly));
      const light=Math.max(0,Math.min(1,(nx*.65-ny*.45+.6)));
      let color;
      if(land){const variation=(Math.sin((lon+rotation*40)*.31)+Math.cos(lat*.37))*0.5;color=variation>.48?'#789e4c':variation<-.52?'#355d36':light>.65?'#80a953':'#578343'}
      else{color=light>.65?'#3f8790': '#286674'}
      ctx.fillStyle=color;ctx.fillRect(cx+x,cy+y,step-1,step-1);
      if(land&&lat>35&&Math.sin(lon*.18+lat*.3)>.82){ctx.fillStyle='#b5b58a';ctx.fillRect(cx+x,cy+y,step-1,step-1)}
    }}
    // Pixel grid and soft atmospheric shade
    ctx.strokeStyle='#15271933';ctx.lineWidth=1;
    for(let k=-R;k<=R;k+=16){ctx.beginPath();ctx.moveTo(cx-R,cy+k);ctx.lineTo(cx+R,cy+k);ctx.stroke();ctx.beginPath();ctx.moveTo(cx+k,cy-R);ctx.lineTo(cx+k,cy+R);ctx.stroke()}
    const shade=ctx.createRadialGradient(cx-80,cy-95,20,cx+35,cy+35,R+30);shade.addColorStop(0,'#ffffff22');shade.addColorStop(.55,'#07130b00');shade.addColorStop(1,'#020803b8');ctx.fillStyle=shade;ctx.fillRect(cx-R,cy-R,R*2,R*2);
    ctx.restore();
    ctx.beginPath();ctx.arc(cx,cy,R,0,Math.PI*2);ctx.strokeStyle='#a8d17b';ctx.lineWidth=3;ctx.stroke();
    ctx.beginPath();ctx.arc(cx,cy,R+7,0,Math.PI*2);ctx.strokeStyle='#a8d17b33';ctx.lineWidth=1;ctx.stroke();
    // Small pixel moon and stars
    for(let i=0;i<22;i++){const a=i*2.399,r=R+22+(i%4)*13,x=cx+Math.cos(a)*r,y=cy+Math.sin(a)*r;ctx.fillStyle=i%3?'#b9d58a66':'#e4efc8aa';ctx.fillRect(x,y,3,3)}
  }
  function animate(t){if(!dragging){rotation+=velocity||.0022;velocity*=.96;if(Math.abs(velocity)<.00008)velocity=0}draw();raf=requestAnimationFrame(animate)}
  canvas.addEventListener('pointerdown',e=>{dragging=true;lastX=e.clientX;lastY=e.clientY;lastTime=performance.now();velocity=0;canvas.setPointerCapture(e.pointerId)});
  canvas.addEventListener('pointermove',e=>{if(!dragging)return;const now=performance.now(),dx=e.clientX-lastX;rotation+=dx*.009;velocity=dx*.009;lastX=e.clientX;lastY=e.clientY;lastTime=now;draw()});
  const stop=()=>{dragging=false};canvas.addEventListener('pointerup',stop);canvas.addEventListener('pointercancel',stop);canvas.addEventListener('keydown',e=>{if(e.key==='ArrowLeft'){rotation-=.15;draw()}if(e.key==='ArrowRight'){rotation+=.15;draw()}});
  canvas.tabIndex=0;draw();if(!window.matchMedia('(prefers-reduced-motion: reduce)').matches)raf=requestAnimationFrame(animate);
  const codeInput=document.getElementById('mapCodeInput'),results=document.getElementById('searchResults'),savedWrap=document.getElementById('savedMaps'),storageKey='minecraft-mapper-saved-worlds-v1',demoCode='5831047291',demoName='Pinewood Survival';let searchTimer;
  const readSaved=()=>{try{return JSON.parse(localStorage.getItem(storageKey)||'[]')}catch{return[]}};
  const writeSaved=list=>{try{localStorage.setItem(storageKey,JSON.stringify(list))}catch{showMessage('Could not save in this browser.')}};
  function saveMap(code,name){const list=readSaved().filter(item=>item.code!==code);list.unshift({code,name,savedAt:new Date().toISOString()});writeSaved(list.slice(0,50));renderSaved()}
  function renderSaved(){const list=readSaved();document.getElementById('savedCount').textContent=list.length+' SAVED';if(!list.length){savedWrap.innerHTML='<div class="empty-saved">Your saved worlds will appear here.</div>';return}
    savedWrap.innerHTML=list.map(()=>'<div class="saved-item"><div class="saved-thumb">▦</div><div class="saved-info"><b></b><small></small></div><button class="saved-rename" type="button">RENAME</button><button class="saved-open" type="button">OPEN ↗</button></div>').join('');
    [...savedWrap.querySelectorAll('.saved-item')].forEach((node,index)=>{const item=list[index];node.querySelector('b').textContent=item.name;node.querySelector('small').textContent='CODE '+item.code;node.querySelector('.saved-rename').addEventListener('click',()=>{const name=prompt('Server name:',item.name);if(name&&name.trim())saveMap(item.code,name.trim())});node.querySelector('.saved-open').addEventListener('click',()=>openMap(item.code,item.name))})}
  function showMessage(message){results.className='search-results show';results.textContent=message}
  function openMap(code,name){if(code!==demoCode){showMessage(name+' is saved. Live map lookup is not connected yet.');return}saveMap(code,name||demoName);showMessage('Sample world found: '+(name||demoName)+'. The real map service is not connected yet.')}
  function searchCode(){const code=codeInput.value.trim();if(!/^\d{10}$/.test(code)){showMessage('Enter a complete 10-digit map code.');return}const found=readSaved().find(item=>item.code===code);if(found){showMessage('Saved world: '+found.name);return}const name=prompt('Name this server to save its map code:',code===demoCode?demoName:'');if(!name||!name.trim())return;saveMap(code,name.trim());showMessage('Saved '+name.trim()+' with code '+code+'.')}
  codeInput.addEventListener('input',()=>{codeInput.value=codeInput.value.replace(/\D/g,'').slice(0,10);clearTimeout(searchTimer);if(codeInput.value.length===10)searchTimer=setTimeout(searchCode,450);else results.className='search-results'});
  codeInput.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();const code=codeInput.value.trim(),found=readSaved().find(x=>x.code===code);if(found)openMap(found.code,found.name);else searchCode()}});
  renderSaved();
  const modal=document.getElementById('createModal'),body=document.getElementById('modalBody'),title=document.getElementById('modalTitle'),stepNumber=document.getElementById('stepNumber'),progress=[...document.querySelectorAll('.modal-progress i')],back=document.getElementById('backStep'),next=document.getElementById('nextStep');let step=1,edition='Java',mapName='',selectedFile=null;
  function openModal(){modal.hidden=false;document.body.style.overflow='hidden';step=1;edition='Java';selectedFile=null;next.onclick=null;renderStep()}
  function closeModal(){modal.hidden=true;document.body.style.overflow=''}
  document.getElementById('startCreate').addEventListener('click',openModal);document.getElementById('closeModal').addEventListener('click',closeModal);modal.addEventListener('click',e=>{if(e.target===modal)closeModal()});document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!modal.hidden)closeModal()});
  function esc(v){return String(v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
  function renderStep(){stepNumber.textContent='0'+step;progress.forEach((p,i)=>p.classList.toggle('active',i<step));back.disabled=step===1;next.textContent=step===3?'PREPARE MAP →':'CONTINUE →';
    if(step===1){title.textContent='Choose your edition';body.innerHTML='<div class="edition-options"><button class="edition-choice selected" data-edition="Java"><b>JAVA</b><small>PC · Java Edition</small></button><button class="edition-choice" data-edition="Bedrock"><b>BEDROCK</b><small>Windows · Console · Mobile</small></button></div>';body.querySelectorAll('[data-edition]').forEach(b=>b.addEventListener('click',()=>{edition=b.dataset.edition;body.querySelectorAll('[data-edition]').forEach(x=>x.classList.toggle('selected',x===b))}))}
    else if(step===2){title.textContent='Name your server';body.innerHTML='<div class="form-field"><label for="serverName">SERVER NAME</label><input id="serverName" maxlength="48" placeholder="e.g. Pinewood Survival" value="'+esc(mapName)+'"></div>'}
    else{title.textContent='Select your world';body.innerHTML='<div class="upload-zone">Choose a Minecraft world save<input id="worldFile" type="file" accept=".zip,.mcworld,.mcworldtemplate"></div>';document.getElementById('worldFile').addEventListener('change',e=>selectedFile=e.target.files[0]||null)}}
  back.addEventListener('click',()=>{if(step>1){step--;renderStep()}});
  next.addEventListener('click',()=>{if(step===1){step=2;renderStep();return}if(step===2){mapName=document.getElementById('serverName').value.trim();if(!mapName){document.getElementById('serverName').focus();return}step=3;renderStep();return}if(!selectedFile){document.getElementById('worldFile').focus();return}title.textContent='Import preview';body.innerHTML='<p class="modal-note">Selected '+esc(selectedFile.name)+' for '+esc(mapName)+' ('+edition+'). The importer is not connected yet; this file has not been uploaded or processed.</p>';next.textContent='DONE';next.onclick=closeModal});
})();