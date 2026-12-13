import fs from "node:fs";
import path from "node:path";
import os from "node:os";
import dns from "node:dns/promises";
import net from "node:net";
import pptxgen from "pptxgenjs";
import Ajv from "ajv";

const ROOT = process.cwd();
const schema = JSON.parse(fs.readFileSync(new URL("../schemas/deck.schema.json", import.meta.url), "utf8"));
const ajv = new Ajv({ allErrors: true, strict: false });
const validate = ajv.compile(schema);
const inputFile = process.argv[2];
const outputFile = process.argv[3] || "dist/custom.pptx";
if (!inputFile) throw new Error("Usage: node src/build-deck.mjs <deck.json> [output.pptx]");
const inputPath = path.resolve(inputFile);
const deck = JSON.parse(fs.readFileSync(inputPath, "utf8"));
if (!validate(deck)) {
  console.error(ajv.errorsText(validate.errors, { separator: "\n" }));
  process.exit(1);
}
const base = path.dirname(inputPath);
const themes = {
 midnight: { bg:"0A0D14", panel:"151D2B", panel2:"1B2638", fg:"F5F7FB", muted:"A7B2C5", accent:"62E6D5", accent2:"7C9BFF", line:"2A3549" },
 light: { bg:"F4F5F7", panel:"FFFFFF", panel2:"E8ECF2", fg:"18202B", muted:"5F6B7A", accent:"087F78", accent2:"3456A4", line:"D7DEE8" },
 editorial: { bg:"F5F0E7", panel:"EAE2D5", panel2:"E1D5C4", fg:"201C18", muted:"71665B", accent:"A94F32", accent2:"425E59", line:"D5C8B7" },
 neon: { bg:"080912", panel:"15152A", panel2:"20203B", fg:"FAF8FF", muted:"B6B1D0", accent:"C5FF4A", accent2:"B18CFF", line:"34314F" },
 obsidian: { bg:"080B10", panel:"111923", panel2:"192433", fg:"F2F6FC", muted:"9AA9BC", accent:"68D5FF", accent2:"A78BFA", line:"263648" },
 crimson: { bg:"10090D", panel:"21121A", panel2:"301923", fg:"FFF4F5", muted:"C2A8B0", accent:"FF526B", accent2:"FFB36B", line:"482532" },
 aurora: { bg:"071411", panel:"10231F", panel2:"17332C", fg:"F1FFF9", muted:"9DBCB0", accent:"69F0C1", accent2:"83B8FF", line:"25483D" },
 paper: { bg:"F7F4ED", panel:"FFFFFF", panel2:"ECE7DC", fg:"22231F", muted:"686A63", accent:"D45B38", accent2:"3D6F68", line:"D9D3C7" }
};
const C = themes[deck.theme || "midnight"];
const stylePresets = {
 cinematic:{display:"Aptos Display",body:"Aptos",radius:.04,titleSize:36},
 editorial:{display:"Georgia",body:"Aptos",radius:0,titleSize:34},
 swiss:{display:"Arial",body:"Arial",radius:0,titleSize:32},
 brutalist:{display:"Arial",body:"Arial",radius:0,titleSize:40},
 minimal:{display:"Aptos Display",body:"Aptos",radius:0,titleSize:32},
 "data-story":{display:"Aptos Display",body:"Aptos",radius:.08,titleSize:32}
};
const STYLE=stylePresets[deck.style||"cinematic"]||stylePresets.cinematic;
const pptx = new pptxgen();
pptx.layout = "LAYOUT_WIDE";
pptx.author = deck.author || "PowerPoint Studio";
pptx.subject = deck.subject || deck.title;
pptx.title = deck.title;
pptx.lang = deck.language || "ru-RU";
pptx.theme = { headFontFace:STYLE.display, bodyFontFace:STYLE.body, lang:pptx.lang };
pptx.defineSlideMaster({
 title:"MASTER", background:{color:C.bg},
 objects:[
  {line:{x:.62,y:7.08,w:12.08,h:0,line:{color:C.line,width:.7}}},
  {text:{text:"POWERPOINT STUDIO",options:{x:.65,y:7.16,w:3.1,h:.16,fontFace:"Aptos",fontSize:7,color:C.muted,charSpacing:1.5,margin:0}}},
  {text:{text:"DESIGNED TO COMMUNICATE",options:{x:9.55,y:7.16,w:3.05,h:.16,fontFace:"Aptos",fontSize:7,color:C.muted,align:"right",charSpacing:1.1,margin:0}}}
 ],
 slideNumber:{x:12.25,y:7.14,color:C.muted,fontFace:"Aptos",fontSize:7}
});
const W=13.333;
const tx=(s,t,x,y,w,h,o={})=>s.addText(t,{x,y,w,h,margin:0,breakLine:false,fit:"shrink",fontFace:STYLE.body,fontSize:15,color:C.fg,valign:"mid",...o});
const shape=(s,x,y,w,h,fill=C.panel,line=C.line)=>s.addShape(STYLE.radius===0?pptx.ShapeType.rect:pptx.ShapeType.roundRect,{x,y,w,h,rectRadius:STYLE.radius,radius:STYLE.radius,line:{color:line,width:.8},fill:{color:fill}});
const tag=(s,t,x=.72,y=.55)=>tx(s,(t||"").toUpperCase(),x,y,Math.max(.4,12.72-x),.2,{fontSize:8,bold:true,charSpacing:2,color:C.accent});
const heading=(s,t,x=.72,y=1.0,w=11.8)=>tx(s,t,x,y,w,.78,{fontFace:STYLE.display,fontSize:STYLE.titleSize,bold:true,charSpacing:-.6});
const sub=(s,t,x=.75,y=1.86,w=10.9)=>tx(s,t,x,y,w,.5,{fontSize:12,color:C.muted,valign:"top"});
const addNotes=(s,n)=>{if(n && typeof s.addNotes==="function") s.addNotes(n);};
const slide=()=>pptx.addSlide("MASTER");
const contentY=2.55;
const tempAssets=fs.mkdtempSync(path.join(os.tmpdir(),"ppt-studio-assets-"));
const downloadedAssets=[];
function isPublicAddress(address) {
 const version=net.isIP(address);
 if(version===4){
  const octets=address.split(".").map(Number),[a,b]=octets;
  return !(a===0||a===10||a===127||a>=224||(a===169&&b===254)||(a===172&&b>=16&&b<=31)||(a===192&&b===168)||(a===100&&b>=64&&b<=127));
 }
 if(version===6){
  const ip=address.toLowerCase();
  return !(ip==="::"||ip==="::1"||ip.startsWith("fc")||ip.startsWith("fd")||ip.startsWith("fe8")||ip.startsWith("fe9")||ip.startsWith("fea")||ip.startsWith("feb")||ip.startsWith("::ffff:127.")||ip.startsWith("::ffff:10.")||ip.startsWith("::ffff:192.168."));
 }
 return false;
}
async function assertPublicHttps(url,slideNo){
 if(url.protocol!=="https:"||url.username||url.password) throw new Error("Slide "+slideNo+": image URLs must be public HTTPS URLs without credentials.");
 const host=url.hostname.replaceAll("[","").replaceAll("]","").toLowerCase();
 if(host==="localhost"||host.endsWith(".localhost")||host.endsWith(".local")) throw new Error("Slide "+slideNo+": private image hosts are not allowed.");
 if(net.isIP(host)){if(!isPublicAddress(host)) throw new Error("Slide "+slideNo+": private image IP addresses are not allowed.");return;}
 let records;
 try{records=await dns.lookup(host,{all:true,verbatim:true});}catch{throw new Error("Slide "+slideNo+": image host could not be resolved.");}
 if(!records.length||records.some(record=>!isPublicAddress(record.address))) throw new Error("Slide "+slideNo+": image host resolves to a private or non-public IP address.");
}
async function resolveImageAsset(value,slideNo){
 if(!value.toLowerCase().startsWith("https://")){const local=path.resolve(base,value);if(!fs.existsSync(local))throw new Error("Slide "+slideNo+": image not found: "+local);return local;}
 let url=new URL(value),response;
 for(let redirects=0;redirects<=5;redirects++){
  await assertPublicHttps(url,slideNo);
  response=await fetch(url,{redirect:"manual",signal:AbortSignal.timeout(20000),headers:{"User-Agent":"PowerPointStudio/1.4"}});
  if([301,302,303,307,308].includes(response.status)){
   const location=response.headers.get("location");
   if(!location)throw new Error("Slide "+slideNo+": image redirect has no Location header.");
   if(redirects===5)throw new Error("Slide "+slideNo+": too many image redirects.");
   url=new URL(location,url);continue;
  }
  break;
 }
 if(!response?.ok)throw new Error("Slide "+slideNo+": image download failed ("+(response?.status||"unknown")+").");
 const type=(response.headers.get("content-type")||"").split(";")[0].trim().toLowerCase(),exts={"image/jpeg":".jpg","image/png":".png","image/gif":".gif","image/webp":".webp","image/tiff":".tif"};
 if(!exts[type])throw new Error("Slide "+slideNo+": unsupported image content type "+type);
 const declared=Number(response.headers.get("content-length")||0),limit=20971520;
 if(declared>limit)throw new Error("Slide "+slideNo+": image exceeds 20 MB.");
 const reader=response.body?.getReader();if(!reader)throw new Error("Slide "+slideNo+": image response has no readable body.");
 const chunks=[];let total=0;
 try{while(true){const {done,value:chunk}=await reader.read();if(done)break;total+=chunk.byteLength;if(total>limit){await reader.cancel();throw new Error("Slide "+slideNo+": image exceeds 20 MB.");}chunks.push(Buffer.from(chunk));}}
 finally{reader.releaseLock();}
 if(!total)throw new Error("Slide "+slideNo+": image is empty.");
 const bytes=Buffer.concat(chunks,total),target=path.join(tempAssets,"image-"+downloadedAssets.length+exts[type]);
 fs.writeFileSync(target,bytes);downloadedAssets.push(target);return target;
}

for (let i=0;i<deck.slides.length;i++) {
 const d=deck.slides[i], s=slide();
 switch(d.type) {
  case "cover": {
   if(d.image) {
    const coverPath=await resolveImageAsset(d.image,i+1);
    s.addImage({path:coverPath,x:0,y:0,w:W,h:7.5,sizing:{type:"cover",w:W,h:7.5},altText:d.alt||d.title||"Cover photograph"});
    s.addShape(pptx.ShapeType.rect,{x:0,y:0,w:W,h:7.5,line:{color:"080B10",transparency:100},fill:{color:"080B10",transparency:34}});
    s.addShape(pptx.ShapeType.rect,{x:0,y:4.65,w:W,h:2.85,line:{color:"080B10",transparency:100},fill:{color:"080B10",transparency:18}});
    tag(s,d.eyebrow||"FEATURE STORY",.86,.8);
    tx(s,d.title||deck.title,.86,2.0,10.8,1.7,{fontFace:STYLE.display,fontSize:STYLE.titleSize+4,bold:true,charSpacing:-1.0,color:"FFFFFF",valign:"mid"});
    if(d.subtitle) tx(s,d.subtitle,.9,4.05,8.8,.72,{fontSize:16,color:"F0F0F0",valign:"top"});
    if(d.imageCredit) tx(s,"IMAGE: "+d.imageCredit,.9,6.7,11.0,.2,{fontSize:7,color:"E5E5E5"});
   } else {
    tag(s,d.eyebrow||"A POWERFUL PRESENTATION",.82,.8);
    tx(s,d.title||deck.title,.82,1.9,10.8,2.0,{fontFace:STYLE.display,fontSize:STYLE.titleSize+4,bold:true,charSpacing:-1.0,valign:"mid"});
    s.addShape(pptx.ShapeType.rect,{x:.84,y:4.18,w:1.15,h:.055,line:{color:C.accent,transparency:100},fill:{color:C.accent}});
    if(d.subtitle) tx(s,d.subtitle,.86,4.58,8.2,.82,{fontSize:17,color:C.muted,valign:"top"});
    tx(s,"POWERPOINT STUDIO",.86,6.45,3.5,.25,{fontSize:9,bold:true,color:C.muted,charSpacing:2.0});
   }
   break;
  }
  case "section":
   tag(s,d.eyebrow||"CHAPTER");
   tx(s,d.title||"",.75,2.1,10.8,1.25,{fontFace:STYLE.display,fontSize:STYLE.titleSize+6,bold:true,charSpacing:-.8});
   if(d.subtitle) tx(s,d.subtitle,.78,3.65,8.5,.7,{fontSize:16,color:C.muted});
   break;
  case "bullets":
   tag(s,d.eyebrow||"KEY POINTS"); heading(s,d.title||"Ключевые тезисы"); if(d.subtitle) sub(s,d.subtitle);
   (d.items||[]).slice(0,6).forEach((v,j)=>{
    const y=contentY+j*.67;
    s.addShape(pptx.ShapeType.ellipse,{x:.82,y:y+.08,w:.18,h:.18,line:{color:C.accent,transparency:100},fill:{color:C.accent}});
    tx(s,v,1.2,y,10.8,.42,{fontSize:16,bold:j===0});
   }); break;
  case "split":
   tag(s,d.eyebrow||"TWO PERSPECTIVES"); heading(s,d.title||"Две стороны одной идеи");
   shape(s,.75,2.2,5.75,3.85); shape(s,6.83,2.2,5.75,3.85);
   tag(s,d.leftTitle||"01",1.08,2.55); tx(s,d.leftBody||"",1.08,3.0,5.0,2.3,{fontSize:18,valign:"top"});
   tag(s,d.rightTitle||"02",7.16,2.55); tx(s,d.rightBody||"",7.16,3.0,5.0,2.3,{fontSize:18,valign:"top"});
   break;
  case "quote":
   tag(s,d.eyebrow||"PERSPECTIVE");
   tx(s,"“",.75,1.45,1.2,1.0,{fontFace:"Georgia",fontSize:68,color:C.accent});
   tx(s,d.quote||"",1.05,2.25,10.7,2.0,{fontFace:"Aptos Display",fontSize:27,bold:true,valign:"mid"});
   if(d.attribution) tx(s,d.attribution,1.1,4.75,8,.4,{fontSize:12,color:C.muted});
   break;
  case "stats":
   tag(s,d.eyebrow||"AT A GLANCE"); heading(s,d.title||"В цифрах");
   const stats=(d.stats||[]).slice(0,4), sw=11.9/Math.max(stats.length,1);
   stats.forEach((v,j)=>{const x=.72+j*sw;shape(s,x,2.5,sw-.18,2.65);tx(s,v.value,x+.25,2.9,sw-.65,.75,{fontFace:"Aptos Display",fontSize:30,bold:true,color:C.accent});tx(s,v.label,x+.25,3.85,sw-.65,.55,{fontSize:13,bold:true});if(v.detail)tx(s,v.detail,x+.25,4.45,sw-.65,.45,{fontSize:9,color:C.muted});});
   break;
  case "chart":
   tag(s,d.eyebrow||"DATA STORY"); heading(s,d.title||"Что показывают данные");
   if(!d.chart || d.chart.labels.length!==d.chart.values.length) throw new Error("Slide "+(i+1)+": chart labels and values must have the same length.");
   shape(s,.75,2.1,11.8,4.2);
   s.addChart(pptx.ChartType.bar,[{name:d.chart.seriesName||"Значение",labels:d.chart.labels,values:d.chart.values}],{
    x:1.05,y:2.45,w:11.2,h:3.45,showLegend:false,showTitle:false,showValue:true,
    catAxisLabelColor:C.muted,catAxisLabelFontFace:"Aptos",catAxisLabelFontSize:10,
    valAxisLabelColor:C.muted,valAxisLabelFontSize:8,valAxisMinVal:0,
    chartColors:[C.accent],showBorder:false,showValAxis:true,showCatAxis:true,
    showMajorGridLine:true,valGridLine:{color:C.line,width:1},
    dataLabelPosition:"outEnd",dataLabelColor:C.fg,dataLabelFormatCode:"0"
   });
   if(d.chart.source) tx(s,"SOURCE: "+d.chart.source,.92,6.32,11.3,.22,{fontSize:8,color:C.muted});
   break;
  case "timeline":
   tag(s,d.eyebrow||"ROADMAP"); heading(s,d.title||"Путь к результату");
   const steps=(d.steps||[]).slice(0,5), gap=11.6/Math.max(steps.length,1);
   s.addShape(pptx.ShapeType.line,{x:.9,y:3.05,w:11.4,h:0,line:{color:C.line,width:2}});
   steps.forEach((v,j)=>{const x=.82+j*gap;s.addShape(pptx.ShapeType.ellipse,{x:x+.1,y:2.83,w:.42,h:.42,line:{color:C.bg,width:2},fill:{color:j%2?C.accent2:C.accent}});tag(s,String(j+1).padStart(2,"0"),x,2.2);tx(s,v.title,x,3.65,gap-.2,.55,{fontSize:14,bold:true});if(v.body)tx(s,v.body,x,4.28,gap-.3,1.0,{fontSize:10,color:C.muted,valign:"top"});});
   break;
  case "image": {
   tag(s,d.eyebrow||"VISUAL STORY"); heading(s,d.title||"Визуальный акцент");
   if(!d.image) throw new Error("Slide "+(i+1)+": image path or HTTPS URL is required.");
   const imagePath=await resolveImageAsset(d.image,i+1);
   const ix=d.x??.82, iy=d.y??2.1, iw=d.w??11.65, ih=d.h??4.15;
   s.addImage({path:imagePath,x:ix,y:iy,w:iw,h:ih,sizing:{type:d.fit==="contain"?"contain":"cover",w:iw,h:ih},altText:d.alt||d.title||"Presentation photograph"});
   if(d.imageCaption) tx(s,d.imageCaption,ix,iy+ih+.08,Math.min(iw,11.5),.25,{fontSize:9,color:C.muted});
   if(d.imageCredit) tx(s,"Источник: "+d.imageCredit,ix,Math.min(6.78,iy+ih+.34),Math.min(iw,11.5),.2,{fontSize:7,color:C.muted});
   break;
  }
  case "video": {
   tag(s,d.eyebrow||"MOTION STORY"); heading(s,d.title||"Видеофрагмент");
   const vx=d.x??.82, vy=d.y??2.05, vw=d.w??11.65, vh=d.h??4.35;
   if(d.videoUrl) {
    if(!/^https:\/\/www\.youtube\.com\/embed\//i.test(d.videoUrl) && !/^https:\/\/www\.youtube-nocookie\.com\/embed\//i.test(d.videoUrl)) throw new Error("Slide "+(i+1)+": online video must be a YouTube embed URL.");
    s.addMedia({type:"online",link:d.videoUrl,x:vx,y:vy,w:vw,h:vh});
   } else if(d.video) {
    const videoPath=path.resolve(base,d.video);
    if(!fs.existsSync(videoPath)) throw new Error("Slide "+(i+1)+": video file not found: "+videoPath);
    if(!/\.(mp4|m4v|mov|mpg|mpeg)$/i.test(videoPath)) throw new Error("Slide "+(i+1)+": use MP4/M4V/MOV/MPG video for best PowerPoint compatibility.");
    s.addMedia({type:"video",path:videoPath,x:vx,y:vy,w:vw,h:vh});
   } else throw new Error("Slide "+(i+1)+": provide a local video file or a YouTube embed URL.");
   if(d.videoCaption) tx(s,d.videoCaption,vx,vy+vh+.08,Math.min(vw,11.5),.25,{fontSize:9,color:C.muted});
   break;
  }
  case "cards": {
   tag(s,d.eyebrow||"KEY IDEAS"); heading(s,d.title||"Главные идеи");
   const cards=(d.cards||[]).slice(0,4);
   if(cards.length<2) throw new Error("Slide "+(i+1)+": cards layout needs 2–4 cards.");
   const cols=cards.length===2?2:cards.length===3?3:2, rows=Math.ceil(cards.length/cols);
   const gap=.24, cw=(11.85-gap*(cols-1))/cols, ch=rows===1?3.55:1.72;
   cards.forEach((v,j)=>{const col=j%cols,row=Math.floor(j/cols),x=.74+col*(cw+gap),y=2.35+row*(ch+.24);
    shape(s,x,y,cw,ch,C.panel);tag(s,v.label||String(j+1).padStart(2,"0"),x+.24,y+.25);
    tx(s,v.title||"",x+.24,y+.68,cw-.5,.48,{fontSize:18,bold:true});
    tx(s,v.body||"",x+.24,y+1.25,cw-.5,Math.max(.35,ch-1.42),{fontSize:11,color:C.muted,valign:"top"});
   }); break;
  }
  case "comparison": {
   tag(s,d.eyebrow||"SIDE BY SIDE"); heading(s,d.title||"Сравнение");
   const sides=[d.left,d.right];
   if(sides.some(v=>!v||!v.title)) throw new Error("Slide "+(i+1)+": comparison requires left and right objects with titles.");
   sides.forEach((v,j)=>{const x=.75+j*6.08;shape(s,x,2.25,5.78,4.0,j===0?C.panel:C.panel2);
    tag(s,v.label||("OPTION 0"+(j+1)),x+.3,2.58);tx(s,v.title,x+.3,3.0,5.15,.62,{fontSize:22,bold:true});
    if(v.body) tx(s,v.body,x+.3,3.78,5.1,.55,{fontSize:12,color:C.muted,valign:"top"});
    (v.points||[]).slice(0,4).forEach((p,k)=>{const yy=4.48+k*.38;s.addShape(pptx.ShapeType.ellipse,{x:x+.32,y:yy+.08,w:.1,h:.1,line:{color:C.accent,transparency:100},fill:{color:C.accent}});tx(s,p,x+.55,yy,4.85,.28,{fontSize:10});});
   }); break;
  }
  case "big-number": {
   tag(s,d.eyebrow||"THE KEY FIGURE");
   tx(s,d.value||"",.82,1.65,7.8,2.25,{fontFace:"Aptos Display",fontSize:76,bold:true,color:C.accent,charSpacing:-2});
   tx(s,d.label||"",.9,4.05,9.7,.72,{fontFace:"Aptos Display",fontSize:25,bold:true});
   if(d.detail) tx(s,d.detail,.92,5.0,9.4,.7,{fontSize:14,color:C.muted,valign:"top"});
   s.addShape(pptx.ShapeType.rect,{x:10.85,y:1.85,w:.08,h:3.75,line:{color:C.accent,transparency:100},fill:{color:C.accent}});
   break;
  }
  case "hero-image": {
   if(!d.image) throw new Error("Slide "+(i+1)+": hero-image requires image.");
   const imagePath=await resolveImageAsset(d.image,i+1);
   s.background={color:"080B10"};
   s.addImage({path:imagePath,x:0,y:0,w:W,h:7.5,sizing:{type:"cover",w:W,h:7.5},altText:d.alt||d.title||"Hero photograph"});
   s.addShape(pptx.ShapeType.rect,{x:0,y:0,w:W,h:7.5,line:{color:"080B10",transparency:100},fill:{color:"080B10",transparency:36}});
   s.addShape(pptx.ShapeType.rect,{x:0,y:4.65,w:W,h:2.85,line:{color:"080B10",transparency:100},fill:{color:"080B10",transparency:20}});
   tag(s,d.eyebrow||"FEATURE STORY",.86,5.0);
   tx(s,d.title||deck.title,.86,5.38,10.8,1.0,{fontFace:STYLE.display,fontSize:36,bold:true,color:"FFFFFF",valign:"mid"});
   if(d.subtitle) tx(s,d.subtitle,.9,6.45,9.5,.4,{fontSize:14,color:"F0F0F0"});
   break;
  }
  case "image-text": {
   if(!d.image) throw new Error("Slide "+(i+1)+": image-text requires image.");
   const imagePath=await resolveImageAsset(d.image,i+1), side=d.imageSide||"left";
   const ix=side==="right"?6.85:.72, tx0=side==="right"?.78:6.65, iw=5.78;
   s.addImage({path:imagePath,x:ix,y:1.55,w:iw,h:4.95,sizing:{type:"cover",w:iw,h:4.95},altText:d.alt||d.title||"Editorial photograph"});
   tag(s,d.eyebrow||"IN FOCUS",tx0,1.72);
   tx(s,d.title||"",tx0,2.2,5.75,1.2,{fontFace:STYLE.display,fontSize:30,bold:true,valign:"top"});
   if(d.body) tx(s,d.body,tx0,3.7,5.55,1.8,{fontSize:17,color:C.muted,valign:"top"});
   if(d.imageCaption) tx(s,d.imageCaption,ix,6.58,iw,.22,{fontSize:8,color:C.muted});
   if(d.imageCredit) tx(s,"Source: "+d.imageCredit,ix,6.82,iw,.16,{fontSize:7,color:C.muted});
   break;
  }
  case "process": {
   tag(s,d.eyebrow||"HOW IT WORKS"); heading(s,d.title||"From idea to impact");
   const steps=(d.steps||[]).slice(0,5);
   if(steps.length<2) throw new Error("Slide "+(i+1)+": process needs 2–5 steps.");
   const left=.82, top=2.35, gap=.2, colW=(11.7-gap*(steps.length-1))/steps.length;
   steps.forEach((v,j)=>{const x=left+j*(colW+gap);
    tx(s,String(j+1).padStart(2,"0"),x,top,colW,.7,{fontFace:STYLE.display,fontSize:36,bold:true,color:j===0?C.accent:C.muted});
    s.addShape(pptx.ShapeType.line,{x,y:top+.85,w:colW-.15,h:0,line:{color:j===0?C.accent:C.line,width:2}});
    tx(s,v.title,x,top+1.15,colW-.12,.62,{fontFace:STYLE.display,fontSize:18,bold:true,valign:"top"});
    if(v.body) tx(s,v.body,x,top+1.95,colW-.12,1.35,{fontSize:12,color:C.muted,valign:"top"});
   }); break;
  }
  case "table": {
   tag(s,d.eyebrow||"REFERENCE"); heading(s,d.title||"Detailed view");
   if(!Array.isArray(d.headers)||!Array.isArray(d.rows)||d.headers.length<2||d.rows.some(row=>row.length!==d.headers.length)) throw new Error("Slide "+(i+1)+": table requires headers and rows with matching columns.");
   const data=[d.headers.map(v=>({text:String(v),options:{bold:true,color:C.accent,fill:C.panel2}})),...d.rows.map(row=>row.map(v=>String(v)))];
   s.addTable(data,{x:.78,y:2.25,w:11.75,h:3.9,border:{type:"solid",color:C.line,pt:.7},color:C.fg,fontFace:STYLE.body,fontSize:12,margin:.12,breakLine:false,autoFit:false,fit:"shrink",rowH:.48,fill:C.panel,transparency:0,autoPage:false});
   if(d.tableNote) tx(s,d.tableNote,.82,6.35,11.5,.3,{fontSize:9,color:C.muted});
   break;
  }
  case "closing":
   tag(s,d.eyebrow||"THANK YOU",.82,.85);
   tx(s,d.title||"Спасибо за внимание",.82,2.05,10.6,1.5,{fontFace:"Aptos Display",fontSize:38,bold:true,charSpacing:-.8});
   if(d.subtitle) tx(s,d.subtitle,.86,4.0,8.7,.65,{fontSize:16,color:C.muted});
   break;
  default: throw new Error("Unsupported slide type: "+d.type);
 }
 addNotes(s,d.notes);
}
const out=path.resolve(outputFile);
fs.mkdirSync(path.dirname(out),{recursive:true});
await pptx.writeFile({fileName:out});
fs.rmSync(tempAssets,{recursive:true,force:true});

// PptxGenJS focuses on slide content; add standards-based PowerPoint transitions
// to the slide XML package after generation. Keep the transition node in the
// OOXML schema order: after clrMapOvr and before timing/extLst.
const packageZip = await (await import("jszip")).default.loadAsync(fs.readFileSync(out));
const transitionXml = {
 fade: '<p:transition spd="med"><p:fade/></p:transition>',
 push: '<p:transition spd="med"><p:push dir="l"/></p:transition>',
 wipe: '<p:transition spd="med"><p:wipe dir="l"/></p:transition>'
};
for (let i=0;i<deck.slides.length;i++) {
 const effect=deck.slides[i].transition;
 if (!effect || effect==="none") continue;
 const part="ppt/slides/slide"+(i+1)+".xml";
 const entry=packageZip.file(part);
 if (!entry) throw new Error("Missing slide XML while applying transition: "+part);
 let xml=await entry.async("string");
 if (xml.includes("<p:transition")) throw new Error("Slide already contains a transition: "+part);
 const transition=transitionXml[effect];
 if (!transition) throw new Error("Unsupported transition: "+effect);
 if (xml.includes("</p:clrMapOvr>")) xml=xml.replace("</p:clrMapOvr>","</p:clrMapOvr>"+transition);
 else xml=xml.replace("</p:sld>",transition+"</p:sld>");
 packageZip.file(part,xml);
}
if (deck.slides.some(s=>s.transition && s.transition!=="none")) {
 const patched=await packageZip.generateAsync({type:"nodebuffer",compression:"DEFLATE",compressionOptions:{level:6}});
 fs.writeFileSync(out,patched);
}
console.log("Created "+out+" ("+deck.slides.length+" slides; native transitions applied where configured)");
