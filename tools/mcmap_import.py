#!/usr/bin/env python3
"""Java Edition world -> rendered map + versioned .mcmap package. Python 3.10+, stdlib only."""
import argparse,gzip,json,struct,sys,tempfile,zipfile,zlib
from pathlib import Path

class MapImportError(ValueError): pass

class NBT:
    def __init__(self,b): self.b=b; self.p=0
    def take(self,n):
        if n<0 or self.p+n>len(self.b): raise MapImportError("Truncated NBT data")
        v=self.b[self.p:self.p+n]; self.p+=n; return v
    def num(self,f): return struct.unpack(">"+f,self.take(struct.calcsize(">"+f)))[0]
    def string(self): return self.take(self.num("H")).decode("utf-8","replace")
    def payload(self,t):
        if t in (1,2,3,4,5,6): return self.num({1:"b",2:"h",3:"i",4:"q",5:"f",6:"d"}[t])
        if t==7: return self.take(self.num("i"))
        if t==8: return self.string()
        if t==9:
            et,n=self.num("B"),self.num("i")
            if not 0<=n<=2_000_000: raise MapImportError("Invalid NBT list length")
            return [self.payload(et) for _ in range(n)]
        if t==10:
            d={}
            while True:
                et=self.num("B")
                if et==0: return d
                d[self.string()]=self.payload(et)
        if t in (11,12):
            n=self.num("i")
            if not 0<=n<=2_000_000: raise MapImportError("Invalid NBT array length")
            f="i" if t==11 else "q"
            return [self.num(f) for _ in range(n)]
        raise MapImportError("Unsupported NBT tag "+str(t))
    def root(self):
        if self.num("B")!=10: raise MapImportError("NBT root is not a compound")
        self.string()
        return self.payload(10)

def read_nbt(data):
    if data[:2]==b"\x1f\x8b": data=gzip.decompress(data)
    elif len(data)>2 and data[0]==0x78: data=zlib.decompress(data)
    return NBT(data).root()

def read_region_chunk(buf,i):
    loc=struct.unpack_from(">I",buf,i*4)[0]; off=loc>>8
    if not off: return None
    pos=off*4096
    if pos+5>len(buf): return None
    length=struct.unpack_from(">I",buf,pos)[0]; kind=buf[pos+4]
    if length<1 or pos+4+length>len(buf): return None
    data=buf[pos+5:pos+4+length]
    if kind==1: data=gzip.decompress(data)
    elif kind==2: data=zlib.decompress(data)
    elif kind!=3:
        if kind&0x80: raise MapImportError("External .mcc chunk streams are not supported in this first version")
        raise MapImportError("Unsupported Anvil compression type "+str(kind))
    return read_nbt(data)

def palette_blocks(section):
    state=section.get("block_states") or section.get("BlockStates")
    if not state: return None
    palette=state.get("palette") or state.get("Palette") or []
    names=[p.get("Name",p.get("name","minecraft:air")) for p in palette] or ["minecraft:air"]
    longs=state.get("data") or state.get("Data") or []
    if len(names)==1 or not longs: return names,[0]*4096
    bits=max(4,(len(names)-1).bit_length()); per=64//bits; mask=(1<<bits)-1; ids=[]
    # Modern Anvil packing: a palette entry never straddles two 64-bit words.
    for n in range(4096):
        q=n//per; shift=(n%per)*bits
        ids.append((longs[q]>>shift)&mask if q<len(longs) else 0)
    return names,ids

COLORS={"grass_block":(105,151,75),"dirt":(134,96,67),"stone":(119,119,119),"deepslate":(75,75,81),"sand":(219,207,130),"gravel":(135,132,126),"water":(52,111,174),"lava":(230,91,26),"oak_log":(112,84,52),"oak_planks":(173,133,83),"oak_leaves":(58,112,48),"snow":(235,240,241),"ice":(145,190,210),"cobblestone":(111,111,111),"bricks":(150,85,73),"bedrock":(65,65,65)}
AIR={"minecraft:air","minecraft:cave_air","minecraft:void_air"}
def color_for(name):
    s=name.split(":")[-1]
    for k,v in COLORS.items():
        if s==k or s.startswith(k+"_"): return v
    if "leaves" in s: return (55,112,52)
    if "log" in s or "wood" in s: return (112,83,52)
    if "water" in s: return COLORS["water"]
    if "planks" in s: return (165,127,79)
    return (132,132,132)

def import_java(folder):
    root=Path(folder)
    if not (root/"level.dat").is_file(): raise MapImportError("Select an extracted Java world folder containing level.dat")
    rd=root/"region"
    if not rd.is_dir(): raise MapImportError("Java world region/ folder not found")
    chunks=[]; minx=minz=10**12; maxx=maxz=-(10**12)
    for file in sorted(rd.glob("r.*.*.mca")):
        try: rx,rz=map(int,file.stem.split(".")[1:])
        except Exception: continue
        buf=file.read_bytes()
        if len(buf)<8192: continue
        for i in range(1024):
            try: nbt=read_region_chunk(buf,i)
            except (zlib.error,OSError,struct.error,MapImportError): continue
            if not nbt: continue
            level=nbt.get("Level",nbt)
            cx=level.get("xPos",rx*32+i%32); cz=level.get("zPos",rz*32+i//32)
            sections=level.get("sections",level.get("Sections",[])) or []
            out=[]; surface=[None]*256
            for sec in sections:
                sy=sec.get("Y",sec.get("y",0)); parsed=palette_blocks(sec)
                if not parsed: continue
                palette,ids=parsed; out.append({"y":sy,"palette":palette,"blocks":ids})
                for n,pid in enumerate(ids):
                    if pid>=len(palette): continue
                    block=palette[pid]
                    if block in AIR: continue
                    x=n&15; z=(n>>4)&15; y=sy*16+((n>>8)&15); k=z*16+x
                    if surface[k] is None or y>surface[k][0]: surface[k]=(y,block)
            if not out: continue
            chunks.append({"x":cx,"z":cz,"sections":out,"surface":surface})
            minx=min(minx,cx*16); maxx=max(maxx,cx*16+15); minz=min(minz,cz*16); maxz=max(maxz,cz*16+15)
    if not chunks: raise MapImportError("No supported block-state chunks found in this world")
    return {"chunks":chunks,"bounds":{"min_x":minx,"max_x":maxx,"min_z":minz,"max_z":maxz}}

def png_chunk(tag,data):
    return struct.pack(">I",len(data))+tag+data+struct.pack(">I",zlib.crc32(tag+data)&0xffffffff)
def make_png(path,w,h,pixels):
    rows=b"".join(b"\0"+pixels[y*w*3:(y+1)*w*3] for y in range(h))
    png=b"\x89PNG\r\n\x1a\n"+png_chunk(b"IHDR",struct.pack(">IIBBBBB",w,h,8,2,0,0,0))+png_chunk(b"IDAT",zlib.compress(rows,6))+png_chunk(b"IEND",b"")
    Path(path).write_bytes(png)

def export_mcmap(world,out,name):
    b=world["bounds"]; w=b["max_x"]-b["min_x"]+1; h=b["max_z"]-b["min_z"]+1
    if w*h>100_000_000: raise MapImportError("World overview exceeds 100 million pixels; tiled rendering will be added next")
    pixels=bytearray([25,35,27])*(w*h)
    for c in world["chunks"]:
        ox=c["x"]*16-b["min_x"]; oz=c["z"]*16-b["min_z"]
        for k,item in enumerate(c["surface"]):
            if item is None: continue
            y,block=item; rgb=color_for(block); shade=max(.72,min(1.18,.88+(y%32)/160))
            p=((oz+k//16)*w+ox+k%16)*3
            pixels[p:p+3]=bytes(max(0,min(255,int(v*shade))) for v in rgb)
    out=Path(out); out.parent.mkdir(parents=True,exist_ok=True)
    with tempfile.TemporaryDirectory() as td:
        image=Path(td)/"map.png"; make_png(image,w,h,pixels)
        manifest={"format":"mcmap","format_version":1,"name":name,"edition":"java","rendering":"top-down block surface; one pixel per block","bounds":b,"chunk_count":len(world["chunks"]),"map_image":"map.png","chunks_path":"chunks/"}
        with zipfile.ZipFile(out,"w",zipfile.ZIP_DEFLATED,compresslevel=6) as z:
            z.writestr("manifest.json",json.dumps(manifest,indent=2)); z.write(image,"map.png")
            for c in world["chunks"]:
                payload={"chunk_x":c["x"],"chunk_z":c["z"],"sections":c["sections"]}
                z.writestr("chunks/%d_%d.json"%(c["x"],c["z"]),json.dumps(payload,separators=(",",":")))
    return {"output":str(out),"chunks":len(world["chunks"]),"image_size":[w,h],"bytes":out.stat().st_size}

def validate(path):
    with zipfile.ZipFile(path) as z:
        names=set(z.namelist())
        if not {"manifest.json","map.png"}<=names: raise MapImportError("Required manifest.json or map.png missing")
        m=json.loads(z.read("manifest.json"))
        if m.get("format")!="mcmap" or m.get("format_version")!=1: raise MapImportError("Unsupported .mcmap version")
        if not any(n.startswith("chunks/") and n.endswith(".json") for n in names): raise MapImportError("Chunk block data missing")
        return m

def main():
    p=argparse.ArgumentParser(description="Import a Minecraft Java world and export .mcmap")
    sub=p.add_subparsers(dest="cmd",required=True)
    a=sub.add_parser("import-java"); a.add_argument("world"); a.add_argument("output"); a.add_argument("--name",default="Minecraft World")
    v=sub.add_parser("validate"); v.add_argument("file")
    args=p.parse_args()
    try:
        if args.cmd=="import-java":
            world=import_java(args.world); result=export_mcmap(world,args.output,args.name); print(json.dumps(result,indent=2))
        else: print(json.dumps(validate(args.file),indent=2))
    except (OSError,ValueError,KeyError) as e:
        print("mcmap: "+str(e),file=sys.stderr); return 2
    return 0
if __name__=="__main__": raise SystemExit(main())
