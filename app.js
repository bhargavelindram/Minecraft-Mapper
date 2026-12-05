(() => {
  const codeInput=document.getElementById('mapCodeInput');
  const results=document.getElementById('searchResults');
  const savedWrap=document.getElementById('savedMaps');
  const storageKey='minecraft-mapper-saved-worlds-v1';
  const demoCode='5831047291';
  const demoName='Pinewood Survival';
  let searchTimer;
  const readSaved=()=>{try{return JSON.parse(localStorage.getItem(storageKey)||'[]')}catch{return[]}};
  const writeSaved=list=>{try{localStorage.setItem(storageKey,JSON.stringify(list))}catch{showMessage('Your browser could not save this map. Check that local storage is enabled.')}};
  function saveMap(code,name){const list=readSaved().filter(item=>item.code!==code);list.unshift({code,name,savedAt:new Date().toISOString()});writeSaved(list.slice(0,50));renderSaved()}
  function renderSaved(){
    const list=readSaved();
    document.getElementById('savedCount').textContent=String(list.length).padStart(2,'0')+' SAVED';
    if(!list.length){savedWrap.innerHTML='<div class="empty-saved"><span>▧</span><p>Your explored worlds will appear here.</p></div>';return}
    savedWrap.innerHTML=list.map(()=>'<div class="saved-item"><div class="saved-thumb">▦</div><div class="saved-info"><b></b><small></small></div><button class="saved-rename" type="button">Rename</button><button class="saved-open" type="button">Open map ↗</button></div>').join('');
    [...savedWrap.querySelectorAll('.saved-item')].forEach((node,index)=>{
      const item=list[index];node.querySelector('b').textContent=item.name;node.querySelector('small').textContent='CODE '+item.code;
      node.querySelector('.saved-rename').addEventListener('click',()=>{const name=window.prompt('Server name for map '+item.code+':',item.name);if(name&&name.trim())saveMap(item.code,name.trim())});
      node.querySelector('.saved-open').addEventListener('click',()=>openMap(item.code,item.name));
    });
  }
  function showMessage(message,kind=''){results.className='search-results show';results.textContent=message;results.style.borderColor=kind==='success'?'#8caf69':''}
  function openMap(code,name){
    if(code!==demoCode){showMessage('“'+name+'” is saved in your recent worlds. Live map lookup is not connected yet, so this preview cannot load this server map.');return}
    saveMap(code,name||demoName);showMessage('World found: '+(name||demoName)+'. Opening the interactive sample map…','success');
    window.setTimeout(()=>{window.location.href='./map.html?code='+encodeURIComponent(code)},450);
  }
  function searchCode(){
    const code=codeInput.value.trim();
    if(!code){results.className='search-results';return}
    if(!/^\d{10}$/.test(code)){showMessage('Enter the complete 10-digit map code.');return}
    const existing=readSaved().find(item=>item.code===code);
    if(existing){showMessage('Saved world: '+existing.name+'. Press Enter to reopen it.','success');return}
    const suggested=code===demoCode?demoName:'';
    const name=window.prompt('Give this server a name so you can find it again:',suggested);
    if(!name||!name.trim()){showMessage('Map code not saved yet. Enter the code again and add a server name to save it.');return}
    saveMap(code,name.trim());
    if(code===demoCode)showMessage('Map saved as “'+name.trim()+'”. Press Enter to open the interactive sample world.','success');
    else showMessage('Saved “'+name.trim()+'” with map code '+code+'. This preview does not yet have the live map directory needed to load it.');
  }
  codeInput.addEventListener('input',()=>{
    codeInput.value=codeInput.value.replace(/\D/g,'').slice(0,10);clearTimeout(searchTimer);
    if(codeInput.value.length===10)searchTimer=setTimeout(searchCode,350);else results.className='search-results';
  });
  codeInput.addEventListener('keydown',event=>{if(event.key==='Enter'){event.preventDefault();const code=codeInput.value.trim();const item=readSaved().find(saved=>saved.code===code);if(item)openMap(item.code,item.name);else searchCode()}});
  document.querySelector('.spotlight').addEventListener('click',()=>codeInput.focus());
  renderSaved();
  const modal=document.getElementById('createModal'),body=document.getElementById('modalBody'),title=document.getElementById('modalTitle'),stepNumber=document.getElementById('stepNumber');
  const progress=[...document.querySelectorAll('.modal-progress i')],back=document.getElementById('backStep'),next=document.getElementById('nextStep');
  let step=1,edition='Java',mapName='',selectedFile=null;
  function openModal(){modal.hidden=false;document.body.style.overflow='hidden';step=1;edition='Java';selectedFile=null;next.onclick=null;renderStep()}
  function closeModal(){modal.hidden=true;document.body.style.overflow=''}
  document.getElementById('startCreate').addEventListener('click',openModal);
  document.getElementById('closeModal').addEventListener('click',closeModal);
  modal.addEventListener('click',event=>{if(event.target===modal)closeModal()});
  document.addEventListener('keydown',event=>{if(event.key==='Escape'&&!modal.hidden)closeModal()});
  function escapeHtml(value){return String(value).replace(/[&<>"']/g,char=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]))}
  function renderStep(){
    stepNumber.textContent='0'+step;progress.forEach((bar,index)=>bar.classList.toggle('active',index<step));back.disabled=step===1;next.textContent=step===3?'Prepare map →':'Continue →';
    if(step===1){title.textContent='Choose your edition';body.innerHTML='<div class="edition-options"><button class="edition-choice selected" data-edition="Java"><b>JAVA</b><small>PC · Java Edition</small></button><button class="edition-choice" data-edition="Bedrock"><b>BEDROCK</b><small>Windows · Console · Mobile</small></button></div>';body.querySelectorAll('[data-edition]').forEach(button=>button.addEventListener('click',()=>{edition=button.dataset.edition;body.querySelectorAll('[data-edition]').forEach(b=>b.classList.toggle('selected',b===button))}))}
    else if(step===2){title.textContent='Name your server';body.innerHTML='<div class="form-field"><label for="serverName">SERVER / WORLD NAME</label><input id="serverName" maxlength="48" placeholder="e.g. Pinewood Survival" value="'+escapeHtml(mapName)+'"></div><p class="modal-note">This name will identify your world in your saved map list.</p>'}
    else{title.textContent='Choose your world file';body.innerHTML='<div class="upload-zone">▧<br><br>Choose your Minecraft world save<br><small>Java: world folder / ZIP · Bedrock: exported world</small><input id="worldFile" type="file" accept=".zip,.mcworld,.mcworldtemplate"></div>';document.getElementById('worldFile').addEventListener('change',event=>{selectedFile=event.target.files[0]||null})}
  }
  back.addEventListener('click',()=>{if(step>1){step--;renderStep()}});
  next.addEventListener('click',()=>{
    if(step===1){step=2;renderStep();return}
    if(step===2){mapName=document.getElementById('serverName').value.trim();if(!mapName){document.getElementById('serverName').focus();return}step=3;renderStep();return}
    if(!selectedFile){document.getElementById('worldFile').focus();return}
    title.textContent='Import flow preview';body.innerHTML='<p class="modal-note">Ready to prepare <b>'+escapeHtml(mapName)+'</b> ('+edition+'). Selected file: <b>'+escapeHtml(selectedFile.name)+'</b>.</p><p class="modal-note">The Java/Bedrock parser and hosted map publishing service are not connected yet. Your world file has not been uploaded or processed.</p>';stepNumber.textContent='03';next.textContent='Done';next.onclick=()=>{next.onclick=null;closeModal()};
  });
})();