(() => {
  const AIR = new Set(["minecraft:air","minecraft:cave_air","minecraft:void_air"]);
  const COLORS = {grass_block:[105,151,75],dirt:[134,96,67],stone:[119,119,119],deepslate:[75,75,81],sand:[219,207,130],gravel:[135,132,126],water:[52,111,174],lava:[230,91,26],oak_log:[112,84,52],oak_planks:[173,133,83],oak_leaves:[58,112,48],snow:[235,240,241],ice:[145,190,210],cobblestone:[111,111,111],bricks:[150,85,73],bedrock:[65,65,65]};
  const fail = m => { throw new Error(m); };
  class NBTReader {
    constructor(buffer){this.v=new DataView(buffer);this.p=0;this.decoder=new TextDecoder()}
    need(n){if(this.p+n>this.v.byteLength)fail("Incomplete NBT chunk")}
    u8(){this.need(1);return this.v.getUint8(this.p++)}
    i16(){this.need(2);const n=this.v.getInt16(this.p);this.p+=2;return n}
    u16(){this.need(2);const n=this.v.getUint16(this.p);this.p+=2;return n}
    i32(){this.need(4);const n=this.v.getInt32(this.p);this.p+=4;return n}
    i64(){this.need(8);const n=this.v.getBigInt64(this.p);this.p+=8;return n}
    f32(){this.need(4);const n=this.v.getFloat32(this.p);this.p+=4;return n}
    f64(){this.need(8);const n=this.v.getFloat64(this.p);this.p+=8;return n}
    str(){const n=this.u16();this.need(n);const b=new Uint8Array(this.v.buffer,this.v.byteOffset+this.p,n);this.p+=n;return this.decoder.decode(b)}
    payload(t){switch(t){
      case 1:return this.u8();case 2:return this.i16();case 3:return this.i32();case 4:return this.i64().toString();case 5:return this.f32();case 6:return this.f64();
      case 7:{const n=this.i32();if(n<0||n>100000000)fail("Invalid NBT byte array");this.need(n);const a=new Uint8Array(this.v.buffer,this.v.byteOffset+this.p,n);this.p+=n;return a}
      case 8:return this.str();
      case 9:{const et=this.u8(),n=this.i32();if(n<0||n>2000000)fail("Invalid NBT list");return Array.from({length:n},()=>this.payload(et))}
      case 10:{const o={};while(true){const et=this.u8();if(et===0)return o;const name=this.str();o[name]=this.payload(et)}}
      case 11:{const n=this.i32();if(n<0||n>2000000)fail("Invalid NBT int array");return Array.from({length:n},()=>this.i32())}
      case 12:{const n=this.i32();if(n<0||n>2000000)fail("Invalid NBT long array");return Array.from({length:n},()=>this.i64())}
      default:fail("Unsupported NBT tag "+t)
    }}
    root(){const type=this.u8();if(type!==10)fail("Invalid NBT root");this.str();return this.payload(10)}
  }
  async function decompress(bytes,format){
    if(!("DecompressionStream" in window))fail("This browser does not support compressed Minecraft chunks. Try the latest Chrome or Edge.");
    const stream=new Blob([bytes]).stream().pipeThrough(new DecompressionStream(format));
    return await new Response(stream).arrayBuffer();
  }
  async function chunkNBT(region,slot){
    const view=new DataView(region);const loc=view.getUint32(slot*4);const sector=loc>>>8;if(!sector)return null;
    const p=sector*4096;if(p+5>region.byteLength)return null;
    const length=view.getUint32(p);const kind=view.getUint8(p+4);if(!length||p+4+length>region.byteLength)return null;
    let data=region.slice(p+5,p+4+length);
    if(kind===1)data=await decompress(data,"gzip");else if(kind===2)data=await decompress(data,"deflate");else if(kind!==3)fail("Unsupported region compression type "+kind);
    return new NBTReader(data).root();
  }
  function paletteSection(sec){
    const bs=sec.block_states||sec.BlockStates;if(!bs)return null;
    const palette=bs.palette||bs.Palette||[];if(!palette.length)return null;
    const names=palette.map(p=>p.Name||p.name||"minecraft:air");
    const longs=bs.data||bs.Data||[];
    if(names.length===1||!longs.length)return {names,ids:new Uint16Array(4096)};
    const bits=Math.max(4,Math.ceil(Math.log2(names.length))),per=Math.floor(64/bits),mask=(1n<<BigInt(bits))-1n,ids=new Uint16Array(4096);
    for(let i=0;i<4096;i++){const li=Math.floor(i/per),shift=BigInt((i%per)*bits);if(li<longs.length)ids[i]=Number((BigInt(longs[li])>>shift)&mask)}
    return {names,ids};
  }
  function color(name){
    const s=name.split(":").pop();for(const [key,value] of Object.entries(COLORS))if(s===key||s.startsWith(key+"_"))return value;
    if(s.includes("leaves"))return [55,112,52];if(s.includes("log")||s.includes("wood"))return [112,83,52];if(s.includes("water"))return COLORS.water;if(s.includes("planks"))return [165,127,79];if(s.includes("flower"))return [190,95,112];return [132,132,132];
  }
  async function parseRegion(file){
    const buf=await file.arrayBuffer();if(buf.byteLength<8192)fail(file.name+" is too small to be a region file");
    const match=file.name.match(/r\.(-?\d+)\.(-?\d+)\.mca$/i);if(!match)fail("Region filename must look like r.0.0.mca: "+file.name);
    const rx=Number(match[1]),rz=Number(match[2]),chunks=[];
    for(let i=0;i<1024;i++){
      const nbt=await chunkNBT(buf,i);if(!nbt)continue;
      const level=nbt.Level||nbt,cx=Number(level.xPos??(rx*32+i%32)),cz=Number(level.zPos??(rz*32+Math.floor(i/32)));
      const sections=level.sections||level.Sections||[],surface=new Array(256).fill(null);let hasData=false;
      for(const sec of sections){const parsed=paletteSection(sec);if(!parsed)continue;hasData=true;const sy=Number(sec.Y??sec.y??0);
        for(let n=0;n<4096;n++){const name=parsed.names[parsed.ids[n]]||"minecraft:air";if(AIR.has(name))continue;const x=n&15,z=(n>>4)&15,y=sy*16+((n>>8)&15),k=z*16+x;if(!surface[k]||y>surface[k].y)surface[k]={y,name}}
      }
      if(hasData)chunks.push({x:cx,z:cz,surface});
      if(i%64===0)await new Promise(requestAnimationFrame);
    }
    return chunks;
  }
  async function readFiles(files,onProgress=()=>{}){
    if(!window.JSZip)fail("ZIP reader did not load. Refresh the page and try again.");
    let regions=[];
    for(const file of files){
      const lower=file.name.toLowerCase();
      if(lower.endsWith(".mca"))regions.push(file);
      else if(lower.endsWith(".zip")||lower.endsWith(".mcworld")){
        onProgress("Opening "+file.name+"…");
        const zip=await JSZip.loadAsync(file);
        const entries=Object.values(zip.files).filter(f=>!f.dir&&/(^|\/)region\/r\.-?\d+\.-?\d+\.mca$/i.test(f.name));
        if(!entries.length)fail("No Java region/*.mca files found in "+file.name+". Bedrock .mcworld saves are not supported yet.");
        for(const entry of entries){const blob=await entry.async("blob");regions.push(new File([blob],entry.name.split("/").pop()))}
      }else fail("Choose a Java world .zip or one or more .mca region files.");
    }
    if(!regions.length)fail("No .mca region files were selected.");
    let chunks=[];
    for(let i=0;i<regions.length;i++){onProgress("Reading region "+(i+1)+" of "+regions.length+"…");chunks.push(...await parseRegion(regions[i]))}
    if(!chunks.length)fail("No supported modern Java block-state chunks were found. Very old worlds and some newer chunk formats are not supported yet.");
    const minX=Math.min(...chunks.map(c=>c.x*16)),maxX=Math.max(...chunks.map(c=>c.x*16+15)),minZ=Math.min(...chunks.map(c=>c.z*16)),maxZ=Math.max(...chunks.map(c=>c.z*16+15));
    const width=maxX-minX+1,height=maxZ-minZ+1,scale=Math.max(1,Math.ceil(Math.max(width,height)/4096)),w=Math.ceil(width/scale),h=Math.ceil(height/scale);
    const canvas=document.createElement("canvas");canvas.width=w;canvas.height=h;const heightMap=new Int16Array(w*h);heightMap.fill(72);const ctx=canvas.getContext("2d",{willReadFrequently:true}),img=ctx.createImageData(w,h);for(let p=0;p<img.data.length;p+=4){img.data[p]=26;img.data[p+1]=35;img.data[p+2]=27;img.data[p+3]=255}
    for(const c of chunks){const ox=c.x*16-minX,oz=c.z*16-minZ;for(let k=0;k<256;k++){const top=c.surface[k];if(!top)continue;const rgb=color(top.name),x=Math.floor((ox+k%16)/scale),z=Math.floor((oz+Math.floor(k/16))/scale),p=(z*w+x)*4;if(p<0||p>=img.data.length)continue;const shade=.88+(top.y%32)/160;img.data[p]=Math.min(255,rgb[0]*shade);img.data[p+1]=Math.min(255,rgb[1]*shade);img.data[p+2]=Math.min(255,rgb[2]*shade);img.data[p+3]=255;heightMap[z*w+x]=top.y}}
    ctx.putImageData(img,0,0);
    return {canvas,bounds:{minX,maxX,minZ,maxZ},chunkCount:chunks.length,scale,width,height,heightMap};
  }
  const dbPromise=new Promise((resolve,reject)=>{const req=indexedDB.open("MinecraftMapperMaps",1);req.onupgradeneeded=()=>req.result.createObjectStore("maps",{keyPath:"code"});req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error)});
  async function saveMap(code,record,blob){const db=await dbPromise;return new Promise((resolve,reject)=>{const tx=db.transaction("maps","readwrite");tx.objectStore("maps").put({...record,code,blob});tx.oncomplete=resolve;tx.onerror=()=>reject(tx.error)})}
  async function getMap(code){const db=await dbPromise;return new Promise((resolve,reject)=>{const req=db.transaction("maps").objectStore("maps").get(code);req.onsuccess=()=>resolve(req.result||null);req.onerror=()=>reject(req.error)})}
  window.MinecraftImporter={readFiles,saveMap,getMap};
})();