(() => {
 const map=document.getElementById('viewerMap'),world=document.getElementById('viewerWorld');
 let scale=1,x=0,y=0,drag=false,sx=0,sy=0,ox=0,oy=0,last={x:120,y:72,z:-40};
 const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
 function render(){world.style.transform='translate('+x+'px,'+y+'px) scale('+scale+')'}
 function coords(e){const r=map.getBoundingClientRect();const px=(e.clientX-r.left-r.width/2-x)/scale+r.width/2;const pz=(e.clientY-r.top-r.height/2-y)/scale+r.height/2;return{x:Math.floor(-256+px/r.width*512),y:72,z:Math.floor(-256+pz/r.height*512)}}
 map.addEventListener('pointerdown',e=>{if(e.target.closest('.v-marker'))return;drag=true;sx=e.clientX;sy=e.clientY;ox=x;oy=y;map.classList.add('dragging');map.setPointerCapture(e.pointerId)});
 map.addEventListener('pointermove',e=>{if(drag){x=ox+e.clientX-sx;y=oy+e.clientY-sy;render()}const c=coords(e);last=c;document.getElementById('cursorCoords').textContent='X '+c.x+' · Y '+c.y+' · Z '+c.z});
 map.addEventListener('pointerup',()=>{drag=false;map.classList.remove('dragging')});map.addEventListener('pointercancel',()=>{drag=false;map.classList.remove('dragging')});
 map.addEventListener('wheel',e=>{e.preventDefault();scale=clamp(scale*(e.deltaY<0?1.12:.89),.5,4);render()},{passive:false});
 document.getElementById('zoomIn').onclick=()=>{scale=clamp(scale*1.2,.5,4);render()};document.getElementById('zoomOut').onclick=()=>{scale=clamp(scale/1.2,.5,4);render()};document.getElementById('resetMap').onclick=()=>{scale=1;x=0;y=0;render()};
 document.querySelectorAll('.v-marker').forEach(b=>b.addEventListener('click',()=>{last={x:+b.dataset.x,y:+b.dataset.y,z:+b.dataset.z};document.getElementById('selectedPlace').textContent=b.dataset.name+' · X '+last.x+' Y '+last.y+' Z '+last.z;document.getElementById('cursorCoords').textContent='X '+last.x+' · Y '+last.y+' · Z '+last.z;document.getElementById('copyTp').disabled=false}));
 document.getElementById('copyTp').onclick=async()=>{const cmd='/tp @s '+last.x+' '+last.y+' '+last.z;try{await navigator.clipboard.writeText(cmd);document.getElementById('copyTp').textContent='Copied!'}catch{document.getElementById('copyTp').textContent=cmd}};
 render();
})();