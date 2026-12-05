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
  const viewer=document.getElementById('mapViewer'),mapCanvas=document.getElementById('sampleMap'),mapCtx=mapCanvas.getContext('2d'),coords=document.getElementById('mapCoordinates'),copyTeleport=document.getElementById('copyTeleport');let selectedXYZ=null;
  function paintSampleMap(){
    const w=mapCanvas.width,h=mapCanvas.height,c=mapCtx;c.clearRect(0,0,w,h);c.fillStyle='#537c43';c.fillRect(0,0,w,h);
    // Pixelated forest, clearings, rivers, lakes, roads and buildings.
    for(let y=0;y<h;y+=16)for(let x=0;x<w;x+=16){const n=Math.sin(x*.037)*Math.cos(y*.029)+Math.sin((x+y)*.014);c.fillStyle=n>.95?'#315b35':n<-.95?'#6f9250':'#5e8848';c.fillRect(x,y,15,15)}
    c.fillStyle='#347fbd';c.beginPath();c.moveTo(0,410);c.bezierCurveTo(180,330,230,470,380,390);c.bezierCurveTo(520,310,610,440,760,340);c.bezierCurveTo(840,300,900,330,960,270);c.lineTo(960,315);c.bezierCurveTo(860,380,820,350,760,390);c.bezierCurveTo(600,500,520,370,390,440);c.bezierCurveTo(230,530,150,390,0,465);c.closePath();c.fill();
    c.fillStyle='#3b8bc7';c.beginPath();c.ellipse(700,175,85,48,-.35,0,Math.PI*2);c.fill();c.beginPath();c.ellipse(260,170,48,29,.4,0,Math.PI*2);c.fill();
    c.strokeStyle='#b6a27a';c.lineWidth=22;c.lineCap='square';c.beginPath();c.moveTo(110,540);c.lineTo(240,410);c.lineTo(380,410);c.lineTo(505,280);c.lineTo(770,280);c.stroke();
    c.strokeStyle='#dfc99a';c.lineWidth=5;c.beginPath();c.moveTo(110,540);c.lineTo(240,410);c.lineTo(380,410);c.lineTo(505,280);c.lineTo(770,280);c.stroke();
    function building(x,y,size,color){c.fillStyle='#4a3a2a';c.fillRect(x-3,y+size-4,size+6,8);c.fillStyle=color;c.fillRect(x,y,size,size*.72);c.fillStyle='#8b6540';c.fillRect(x-3,y-7,size+6,10);c.fillStyle='#30271e';c.fillRect(x+size*.4,y+size*.35,size*.2,size*.37);c.fillStyle='#b9d4df';c.fillRect(x+5,y+5,8,7);c.fillRect(x+size-13,y+5,8,7)}
    for(let k=0;k<8;k++)building(300+(k%4)*36,325+Math.floor(k/4)*38,27,'#9a8055');
    building(630,205,48,'#b69b6c');building(680,218,31,'#a88c61');building(150,250,35,'#96764e');building(825,445,45,'#a68a61');
    c.font='bold 18px DM Sans, sans-serif';c.fillStyle='#f1f4df';c.strokeStyle='#243523';c.lineWidth=5;
    const labels=[['SPAWN',630,190],['VILLAGE',295,310],['PINEWOOD BASE',815,430],['LAKE',675,110]];
    labels.forEach(([t,x,y])=>{c.strokeText(t,x,y);c.fillText(t,x,y)});
    // Map border, compass and coordinate grid.
    c.strokeStyle='#d6e4b455';c.lineWidth=2;c.strokeRect(10,10,w-20,h-20);c.fillStyle='#eaf2d7';c.font='bold 20px DM Mono';c.fillText('N ↑',w-75,45);
    for(let x=80;x<w;x+=160){c.fillStyle='#f3f3d6aa';c.font='12px DM Mono';c.fillText(String(x-480),x,25)}
  }
  async function openMap(code,name){if(code===demoCode){activeBounds=null;activeHeightMap=null;activeMapWidth=0;activeMapHeight=0;saveMap(code,name||demoName);document.getElementById('viewerName').textContent=name||demoName;document.getElementById('viewerCode').textContent='MAP CODE · '+code;viewer.hidden=false;document.body.style.overflow='hidden';paintSampleMap();return}try{let record=await window.MinecraftImporter.getMap(code);if(!record&&window.MinecraftCloud){try{const cloud=await window.MinecraftCloud.getWorld(code);record={...cloud.record,blob:cloud.blob};await window.MinecraftImporter.saveMap(code,cloud.record,cloud.blob);saveMap(code,cloud.record.name)}catch(err){showMessage(err.message||'Map not found.');return}}if(!record){showMessage('Map not found.');return}activeBounds=record.bounds;activeHeightMap=record.heightMap||null;activeMapWidth=record.mapWidth||0;activeMapHeight=record.mapHeight||0;const img=new Image();img.onload=()=>{mapCtx.clearRect(0,0,mapCanvas.width,mapCanvas.height);mapCtx.drawImage(img,0,0,mapCanvas.width,mapCanvas.height);document.getElementById('viewerName').textContent=record.name;document.getElementById('viewerCode').textContent='MAP CODE · '+code;viewer.hidden=false;document.body.style.overflow='hidden'};img.src=URL.createObjectURL(record.blob)}catch(e){showMessage('Could not open this saved map: '+e.message)}}
  function closeMap(){viewer.hidden=true;document.body.style.overflow=''}
  document.getElementById('closeViewer').addEventListener('click',closeMap);document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!viewer.hidden)closeMap()});
  mapCanvas.addEventListener('click',e=>{const r=mapCanvas.getBoundingClientRect(),x=Math.round((e.clientX-r.left)/r.width*mapCanvas.width),z=Math.round((e.clientY-r.top)/r.height*mapCanvas.height);const b=activeBounds;const worldX=b?Math.round(b.minX+x/mapCanvas.width*(b.maxX-b.minX)):x-480,worldZ=b?Math.round(b.minZ+z/mapCanvas.height*(b.maxZ-b.minZ)):z-320,hy=activeHeightMap?Math.min(activeMapHeight-1,Math.floor(z/mapCanvas.height*activeMapHeight)):0,hx=activeHeightMap?Math.min(activeMapWidth-1,Math.floor(x/mapCanvas.width*activeMapWidth)):0,y=activeHeightMap?Number(activeHeightMap[hy*activeMapWidth+hx]):72;selectedXYZ={x:worldX,y,z:worldZ};coords.textContent='X: '+worldX+'   Y: '+y+'   Z: '+worldZ;copyTeleport.disabled=false});
  copyTeleport.addEventListener('click',()=>{if(!selectedXYZ)return;const p=selectedXYZ;const command='/tp @s '+p.x+' '+p.y+' '+p.z;navigator.clipboard?.writeText(command).then(()=>{copyTeleport.textContent='COPIED ✓';setTimeout(()=>copyTeleport.textContent='COPY /TP COMMAND',1300)}).catch(()=>{coords.textContent=command})});
  function searchCode(){const code=codeInput.value.trim();if(!/^\d{10}$/.test(code)){showMessage('Enter a complete 10-digit map code.');return}const found=readSaved().find(item=>item.code===code);if(found){openMap(found.code,found.name);return}if(code===demoCode){openMap(demoCode,demoName);return}openMap(code)}
  codeInput.addEventListener('input',()=>{codeInput.value=codeInput.value.replace(/\D/g,'').slice(0,10);clearTimeout(searchTimer);if(codeInput.value.length===10)searchTimer=setTimeout(searchCode,450);else results.className='search-results'});
  codeInput.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();searchCode()}});
  renderSaved();
  const modal=document.getElementById('createModal'),body=document.getElementById('modalBody'),title=document.getElementById('modalTitle'),stepNumber=document.getElementById('stepNumber'),progress=[...document.querySelectorAll('.modal-progress i')],back=document.getElementById('backStep'),next=document.getElementById('nextStep');let step=1,edition='Java',mapName='',selectedFiles=[];let activeBounds=null,activeHeightMap=null,activeMapWidth=0,activeMapHeight=0;
  function openModal(){modal.hidden=false;document.body.style.overflow='hidden';step=1;edition='Java';selectedFiles=[];next.onclick=null;renderStep()}
  function closeModal(){modal.hidden=true;document.body.style.overflow=''}
  document.getElementById('startCreate').addEventListener('click',openModal);document.getElementById('closeModal').addEventListener('click',closeModal);modal.addEventListener('click',e=>{if(e.target===modal)closeModal()});document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!modal.hidden)closeModal()});
  function esc(v){return String(v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
  function renderStep(){stepNumber.textContent='0'+step;progress.forEach((p,i)=>p.classList.toggle('active',i<step));back.disabled=step===1;next.textContent=step===3?'PREPARE MAP →':'CONTINUE →';
    if(step===1){title.textContent='Choose your edition';body.innerHTML='<div class="edition-options"><button class="edition-choice selected" data-edition="Java"><b>JAVA</b><small>PC · Java Edition</small></button><button class="edition-choice" data-edition="Bedrock"><b>BEDROCK</b><small>Windows · Console · Mobile</small></button></div>';body.querySelectorAll('[data-edition]').forEach(b=>b.addEventListener('click',()=>{edition=b.dataset.edition;body.querySelectorAll('[data-edition]').forEach(x=>x.classList.toggle('selected',x===b))}))}
    else if(step===2){title.textContent='Name your server';body.innerHTML='<div class="form-field"><label for="serverName">SERVER NAME</label><input id="serverName" maxlength="48" placeholder="e.g. Pinewood Survival" value="'+esc(mapName)+'"></div>'}
    else{title.textContent='Select your world';body.innerHTML='<div class="upload-zone">Choose a Java world ZIP or region files<input id="worldFile" type="file" multiple accept=".zip,.mca"><p class="modal-note">Select a world ZIP, or select multiple .mca files from its region folder.</p><p id="importStatus" class="modal-note"></p></div>';document.getElementById('worldFile').addEventListener('change',e=>selectedFiles=[...e.target.files])}}
  back.addEventListener('click',()=>{if(step>1){step--;renderStep()}});
  next.addEventListener('click',async()=>{if(step===1){step=2;renderStep();return}if(step===2){mapName=document.getElementById('serverName').value.trim();if(!mapName){document.getElementById('serverName').focus();return}step=3;renderStep();return}if(!selectedFiles.length){document.getElementById('worldFile').focus();return}if(!window.MinecraftCloud?.user){document.getElementById('importStatus').textContent='Sign in using the account button in the page header before uploading a shared world.';return}if(edition!=='Java'){document.getElementById('importStatus').textContent='Bedrock importing is not available yet. Choose Java Edition for now.';return}next.disabled=true;back.disabled=true;title.textContent='Building your map…';const status=document.getElementById('importStatus');status.textContent='Preparing files…';try{const result=await window.MinecraftImporter.readFiles(selectedFiles,msg=>{status.textContent=msg});status.textContent='Rendering map…';const blob=await new Promise(resolve=>result.canvas.toBlob(resolve,'image/png'));let code;do{code=String(Math.floor(1000000000+Math.random()*9000000000))}while(readSaved().some(x=>x.code===code));const mapRecord={name:mapName,bounds:result.bounds,chunkCount:result.chunkCount,scale:result.scale,heightMap:result.heightMap,mapWidth:result.canvas.width,mapHeight:result.canvas.height};await window.MinecraftImporter.saveMap(code,mapRecord,blob);saveMap(code,mapName);if(window.MinecraftCloud){try{const visibility=confirm('Make this map public? Anyone with its 10-digit code can view it. Choose Cancel for invited-account-only access.');await window.MinecraftCloud.createWorld({code,name:mapName,visibility:visibility?'public':'private',bounds:result.bounds,chunkCount:result.chunkCount,scale:result.scale,mapWidth:result.canvas.width,mapHeight:result.canvas.height,blob,heightMap:result.heightMap.buffer});status.textContent='Map saved to your account and cloud storage.'}catch(cloudError){status.textContent='Saved in this browser, but cloud sync failed: '+cloudError.message}}activeBounds=result.bounds;activeHeightMap=result.heightMap;activeMapWidth=result.canvas.width;activeMapHeight=result.canvas.height;const img=new Image();img.onload=()=>{mapCtx.clearRect(0,0,mapCanvas.width,mapCanvas.height);mapCtx.drawImage(img,0,0,mapCanvas.width,mapCanvas.height);document.getElementById('viewerName').textContent=mapName;document.getElementById('viewerCode').textContent='MAP CODE · '+code;viewer.hidden=false;document.body.style.overflow='hidden';closeModal();next.disabled=false;back.disabled=false};img.onerror=()=>{throw new Error('Could not display the rendered map')};img.src=URL.createObjectURL(blob)}catch(err){title.textContent='Import could not finish';status.textContent=err.message||String(err);next.disabled=false;back.disabled=false;next.textContent='TRY AGAIN';}});
  // Map workspace tools: local annotations, navigation and server administration.
  const workspaceStyle=document.createElement('style');
  workspaceStyle.textContent=`
  .map-workspace-bar{width:min(1400px,100%);margin:0 auto;display:flex;flex-wrap:wrap;align-items:center;gap:8px;padding:8px 0}
  .map-tool{border:1px solid #3b4b39;background:#111a12;color:#dce8d2;border-radius:9px;padding:10px 13px;font:11px 'DM Sans',sans-serif}
  .map-tool.active,.map-tool.primary{border-color:#b8df7d;background:#263820;color:#dafaab}
  .map-workspace-layout{width:min(1400px,100%);margin:0 auto;display:grid;grid-template-columns:minmax(0,1fr) 260px;gap:12px;flex:1;min-height:0}
  .map-workspace-layout .map-canvas-wrap{width:100%;max-width:none;margin:0;min-height:260px}
  .map-sidepanel{border:1px solid #344534;border-radius:10px;background:#101811;padding:15px;overflow:auto}
  .map-sidepanel h3{font-size:13px;margin:0 0 12px;color:#d9efbd}
  .map-sidepanel p,.map-sidepanel small{color:#9eae98;font-size:11px;line-height:1.5}
  .map-sidepanel button{width:100%;margin:5px 0;padding:9px;border:1px solid #40533d;border-radius:7px;background:#1a261a;color:#e3edda;text-align:left;font-size:11px}
  .map-sidepanel input{width:100%;margin:5px 0 10px;padding:9px;border:1px solid #40533d;border-radius:6px;background:#080e09;color:white}
  .map-viewport{position:relative;overflow:hidden}
  .map-viewport canvas{transform-origin:0 0;will-change:transform}
  .map-workspace-footer{display:flex;gap:8px;align-items:center}
  @media(max-width:850px){.map-workspace-layout{grid-template-columns:1fr}.map-sidepanel{max-height:210px}.map-viewer{overflow:auto}.map-canvas-wrap{min-height:55vh}}
  `;
  document.head.appendChild(workspaceStyle);
  const viewerTop=document.querySelector('.map-viewer-top'),mapWrap=document.querySelector('.map-canvas-wrap'),viewerBottom=document.querySelector('.map-viewer-bottom');
  const toolsBar=document.createElement('div');toolsBar.className='map-workspace-bar';
  toolsBar.innerHTML='<button class="map-tool" data-action="zoom-in">＋ Zoom</button><button class="map-tool" data-action="zoom-out">− Zoom</button><button class="map-tool" data-action="reset">Fit map</button><button class="map-tool" data-action="place">＋ Place</button><button class="map-tool" data-action="territory">▱ Territory</button><button class="map-tool" data-action="polygon">⬡ Polygon</button><button class="map-tool" data-action="spawn">◎ Set spawn</button><button class="map-tool" data-action="waypoint">⚑ Waypoint</button><button class="map-tool" data-action="invite">＋ Invite player</button><button class="map-tool" data-action="admin">Player mode</button>';
  viewerTop.after(toolsBar);
  const layout=document.createElement('div');layout.className='map-workspace-layout';
  const side=document.createElement('aside');side.className='map-sidepanel';side.innerHTML='<h3>WORLD DETAILS</h3><p id="worldHelp">Select a tool, then click the map. Scroll to zoom and drag to move around.</p><div id="worldSelection"><small>Click the map to inspect coordinates.</small></div><hr style="border-color:#344534;margin:14px 0"><h3>MAP MARKERS</h3><div id="worldMarkers"><small>No markers yet.</small></div>';
  mapWrap.parentNode.insertBefore(layout,mapWrap);layout.append(mapWrap,side);
  let mapZoom=1,mapPanX=0,mapPanY=0,dragStart=null,dragMoved=false,toolMode='inspect',territoryStart=null,polygonPoints=[],mapIsAdmin=false;
  const mapState={places:[],territories:[],waypoints:[],spawn:null};
  function activeCode(){return (document.getElementById('viewerCode').textContent.match(/\d{10}/)||[])[0]||'unknown'}
  function stateKey(){return 'mm_annotations_'+activeCode()}
  function loadAnnotations(){try{const s=JSON.parse(localStorage.getItem(stateKey())||'{}');Object.assign(mapState,{places:s.places||[],territories:s.territories||[],waypoints:s.waypoints||[],spawn:s.spawn||null})}catch{}renderMarkers()}
  function persistAnnotations(){localStorage.setItem(stateKey(),JSON.stringify(mapState));renderMarkers()}
  function renderMarkers(){const host=document.getElementById('worldMarkers');if(!host)return;const all=[...mapState.places.map(x=>['Place',x]),...mapState.waypoints.map(x=>['Waypoint',x]),...mapState.territories.map(x=>['Territory',x])];if(mapState.spawn)all.unshift(['Spawn',mapState.spawn]);host.innerHTML=all.length?all.map(([kind,x])=>'<p><b>'+kind+':</b> '+esc(x.name||kind)+' <small>('+x.x+', '+x.y+', '+x.z+')</small></p>').join(''):'<small>No markers yet.</small>'}
  function applyMapTransform(){mapCanvas.style.transform='translate('+mapPanX+'px,'+mapPanY+'px) scale('+mapZoom+')'}
  function setTool(mode){toolMode=mode;territoryStart=null;polygonPoints=[];toolsBar.querySelectorAll('[data-action]').forEach(b=>b.classList.toggle('active',b.dataset.action===mode));document.getElementById('worldHelp').textContent=({inspect:'Click anywhere to inspect block coordinates.',place:'Click the map to add a named place.',territory:'Click two opposite corners to create a rectangular territory.',polygon:'Click polygon corners, then choose Finish polygon.',spawn:'Click the map to set the server spawn point.',waypoint:'Click the map to save a private waypoint.'})[mode]||'Map navigation controls.'}
  function coordsAt(e){const rect=mapCanvas.getBoundingClientRect(),sx=(e.clientX-rect.left)/mapZoom,sy=(e.clientY-rect.top)/mapZoom,x=Math.max(0,Math.min(mapCanvas.width-1,sx)),z=Math.max(0,Math.min(mapCanvas.height-1,sy)),b=activeBounds;const wx=b?Math.round(b.minX+x/mapCanvas.width*(b.maxX-b.minX)):Math.round(x-480),wz=b?Math.round(b.minZ+z/mapCanvas.height*(b.maxZ-b.minZ)):Math.round(z-320),hx=activeMapWidth?Math.min(activeMapWidth-1,Math.floor(x/mapCanvas.width*activeMapWidth)):0,hy=activeMapHeight?Math.min(activeMapHeight-1,Math.floor(z/mapCanvas.height*activeMapHeight)):0,y=activeHeightMap?Number(activeHeightMap[hy*activeMapWidth+hx]):72;return{x:wx,y,z:wz}}
  function addNamed(kind,p){const name=prompt(kind+' name:');if(!name||!name.trim())return;const item={name:name.trim(),...p};if(kind==='Place')mapState.places.push(item);else if(kind==='Waypoint')mapState.waypoints.push(item);else mapState.spawn=item;persistAnnotations()}
  toolsBar.addEventListener('click',e=>{const b=e.target.closest('[data-action]');if(!b)return;const a=b.dataset.action;if(a==='invite'){const email=prompt('Invite an existing Minecraft Mapper account by email:');if(email&&window.MinecraftCloud)window.MinecraftCloud.invite(activeCode(),email).then(()=>document.getElementById('worldHelp').textContent='Player invited successfully.').catch(err=>document.getElementById('worldHelp').textContent=err.message);return}else if(a==='zoom-in')mapZoom=Math.min(8,mapZoom*1.25);else if(a==='zoom-out')mapZoom=Math.max(.5,mapZoom/1.25);else if(a==='reset'){mapZoom=1;mapPanX=mapPanY=0}else if(a==='admin'){mapIsAdmin=!mapIsAdmin;b.textContent=mapIsAdmin?'Admin mode ON':'Player mode';setTool('inspect')}else if(['place','territory','polygon','spawn','waypoint'].includes(a)){if(['place','territory','polygon','spawn'].includes(a)&&!mapIsAdmin){document.getElementById('worldHelp').textContent='Switch to Admin mode to use this tool.';return}setTool(a)}applyMapTransform()});
  mapWrap.addEventListener('wheel',e=>{e.preventDefault();mapZoom=Math.max(.5,Math.min(8,mapZoom*(e.deltaY<0?1.12:.89)));applyMapTransform()},{passive:false});
  mapCanvas.addEventListener('pointerdown',e=>{if(toolMode==='inspect'&&e.button===0){dragStart={x:e.clientX,y:e.clientY,px:mapPanX,py:mapPanY};dragMoved=false;mapCanvas.setPointerCapture(e.pointerId)}});
  mapCanvas.addEventListener('pointermove',e=>{if(dragStart){const dx=e.clientX-dragStart.x,dy=e.clientY-dragStart.y;if(Math.abs(dx)+Math.abs(dy)>4)dragMoved=true;if(dragMoved){mapPanX=dragStart.px+dx;mapPanY=dragStart.py+dy;applyMapTransform()}}});
  mapCanvas.addEventListener('pointerup',()=>{dragStart=null});
  mapCanvas.addEventListener('click',e=>{e.stopImmediatePropagation();if(dragMoved){dragMoved=false;return}const p=coordsAt(e);coords.textContent='X: '+p.x+'   Y: '+p.y+'   Z: '+p.z;document.getElementById('worldSelection').innerHTML='<b>X '+p.x+' · Y '+p.y+' · Z '+p.z+'</b><p><button id="copySelectedTp">Copy /tp command</button></p>';document.getElementById('copySelectedTp').onclick=()=>navigator.clipboard?.writeText('/tp @s '+p.x+' '+p.y+' '+p.z);
    if(toolMode==='place')addNamed('Place',p);else if(toolMode==='waypoint')addNamed('Waypoint',p);else if(toolMode==='spawn'){addNamed('Spawn',p);setTool('inspect')}else if(toolMode==='territory'){if(!territoryStart){territoryStart=p;document.getElementById('worldHelp').textContent='Now click the opposite corner.'}else{const name=prompt('Territory name:');if(name)mapState.territories.push({name,x:territoryStart.x,y:territoryStart.y,z:territoryStart.z,endX:p.x,endZ:p.z});territoryStart=null;persistAnnotations();setTool('inspect')}}else if(toolMode==='polygon'){polygonPoints.push(p);document.getElementById('worldHelp').textContent=polygonPoints.length+' polygon points selected. Click Finish polygon in the panel when done.';let f=document.getElementById('finishPolygon');if(!f){f=document.createElement('button');f.id='finishPolygon';f.textContent='Finish polygon';side.insertBefore(f,side.querySelector('hr'));f.onclick=()=>{if(polygonPoints.length<3){alert('Choose at least 3 corners.');return}const name=prompt('Territory name:');if(name)mapState.territories.push({name,points:polygonPoints});polygonPoints=[];f.remove();persistAnnotations();setTool('inspect')}}}
  },true);
  const viewerObserver=new MutationObserver(()=>{if(!viewer.hidden){mapZoom=1;mapPanX=mapPanY=0;applyMapTransform();loadAnnotations();setTool('inspect')}});
  viewerObserver.observe(viewer,{attributes:true,attributeFilter:['hidden']});
  const originalOpenMap=openMap;

})();