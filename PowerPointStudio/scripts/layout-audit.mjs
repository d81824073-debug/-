import fs from "node:fs";
import JSZip from "jszip";

const file=process.argv[2]||"dist/demo.pptx";
if(!fs.existsSync(file)) throw new Error("Missing PPTX: "+file);
const zip=await JSZip.loadAsync(fs.readFileSync(file));
const presentation=await zip.file("ppt/presentation.xml").async("string");
const dims=presentation.match(/<p:sldSz\\b[^>]*cx="(\\d+)"[^>]*cy="(\\d+)"/);
if(!dims) throw new Error("Cannot read slide canvas dimensions.");
const W=Number(dims[1]),H=Number(dims[2]),EMU=914400;
const slides=Object.keys(zip.files).filter(x=>/^ppt\\/slides\\/slide\\d+\\.xml$/.test(x));
let errors=0,warnings=0,objects=0;
for(const name of slides){
 const xml=await zip.file(name).async("string");
 const blocks=[...xml.matchAll(/<(p:sp|p:pic|p:graphicFrame|p:cxnSp)\\b[\\s\\S]*?<\\/\\1>/g)];
 for(const match of blocks){
  const block=match[0],xfrm=block.match(/<a:xfrm\\b[\\s\\S]*?<\\/a:xfrm>/);
  if(!xfrm) continue;
  const off=xfrm[0].match(/<a:off\\b[^>]*x="(-?\\d+)"[^>]*y="(-?\\d+)"/);
  const ext=xfrm[0].match(/<a:ext\\b[^>]*cx="(\\d+)"[^>]*cy="(\\d+)"/);
  if(!off||!ext) continue;
  objects++;
  const x=Number(off[1]),y=Number(off[2]),w=Number(ext[1]),h=Number(ext[2]);
  if(x < -1000 || y < -1000 || x+w > W+1000 || y+h > H+1000){
   console.error("ERROR:",name,"object extends beyond slide canvas:",{x:x/EMU,y:y/EMU,w:w/EMU,h:h/EMU});errors++;
  }
  const texts=[...block.matchAll(/<a:t>([\\s\\S]*?)<\\/a:t>/g)].map(m=>m[1]).join("");
  if(texts.trim()){
   const sizeMatches=[...block.matchAll(/<a:rPr\\b[^>]*sz="(\\d+)"/g)].map(m=>Number(m[1])/100);
   const fontPt=sizeMatches.length?Math.max(...sizeMatches):18;
   const widthPt=w/EMU*72,heightPt=h/EMU*72;
   const charsPerLine=Math.max(1,widthPt/(fontPt*.53));
   const lines=Math.max(1,Math.ceil(texts.length/charsPerLine));
   const estimatedHeight=lines*fontPt*1.22;
   if(estimatedHeight>heightPt*1.65 && texts.length>28){
    console.warn("WARN:",name,"possible dense text box:",texts.slice(0,70),"estimated",Math.round(estimatedHeight),"pt in",Math.round(heightPt),"pt");warnings++;
   }
  }
 }
}
if(errors) process.exit(1);
console.log("PASS: layout geometry checked",slides.length,"slides and",objects,"objects;",warnings,"text-density advisory warning(s).");
