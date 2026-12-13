import fs from "node:fs";
import path from "node:path";

const file=process.argv[2]||"examples/demo.json";
const deck=JSON.parse(fs.readFileSync(path.resolve(file),"utf8"));
const errors=[],warnings=[];
if(!deck.title?.trim()) errors.push("Deck title is required.");
if(!Array.isArray(deck.slides)||deck.slides.length<1||deck.slides.length>80) errors.push("Deck must contain 1–80 slides.");
const W=13.333,H=7.5;
const titles=new Map();
let previousType="",sameTypeRun=0;
function collectText(value,key=""){
 if(typeof value==="string") return /^(image|video|videoUrl|transition|imageCredit|alt|notes)$/i.test(key) ? "" : value;
 if(Array.isArray(value)) return value.map(v=>collectText(v)).join(" ");
 if(value&&typeof value==="object") return Object.entries(value).map(([k,v])=>collectText(v,k)).join(" ");
 return "";
}
for(const [i,s] of (deck.slides||[]).entries()){
 const n=i+1;
 if(s.x!==undefined&&s.w!==undefined&&s.x+s.w>W+.001) errors.push("Slide "+n+": x + w exceeds the 16:9 canvas.");
 if(s.y!==undefined&&s.h!==undefined&&s.y+s.h>H+.001) errors.push("Slide "+n+": y + h exceeds the 16:9 canvas.");
 for(const key of ["x","y","w","h"]) if(s[key]!==undefined&&!Number.isFinite(s[key])) errors.push("Slide "+n+": "+key+" must be finite.");
 if(s.type==="chart"&&s.chart&&s.chart.labels?.length!==s.chart.values?.length) errors.push("Slide "+n+": chart labels and values must have equal lengths.");
 if(s.type==="chart"&&s.chart&&!s.chart.source) warnings.push("Slide "+n+": chart has no source citation; add chart.source or clearly label the data as illustrative.");
 if(s.type==="cards"&&(!Array.isArray(s.cards)||s.cards.length<2||s.cards.length>4)) errors.push("Slide "+n+": cards layout needs 2–4 cards.");
 if(s.type==="comparison"&&(!s.left?.title||!s.right?.title)) errors.push("Slide "+n+": comparison needs left and right titles.");
 if(s.type==="big-number"&&!s.value) errors.push("Slide "+n+": big-number needs a value.");
 if(["image","hero-image","image-text"].includes(s.type)&&!s.image) errors.push("Slide "+n+": "+s.type+" requires an image.");
 if(s.type==="process"&&(!Array.isArray(s.steps)||s.steps.length<2||s.steps.length>5)) errors.push("Slide "+n+": process needs 2–5 steps.");
 if(s.type==="table"&&(!Array.isArray(s.headers)||!Array.isArray(s.rows)||s.rows.some(row=>row.length!==s.headers.length))) errors.push("Slide "+n+": table rows must match the header count.");
 if(s.image&&/^http:/i.test(s.image)) errors.push("Slide "+n+": remote images must use HTTPS.");
 if(s.image&&!s.alt) warnings.push("Slide "+n+": image has no descriptive alt text.");
 if(s.type==="video"&&!s.videoCaption) warnings.push("Slide "+n+": video has no caption or fallback description.");
 if(s.image&&/^https:\/\//i.test(s.image)&&!s.imageCredit) warnings.push("Slide "+n+": external image has no imageCredit attribution.");
 const title=(s.title||"").trim();
 if(title){
  const key=title.toLowerCase();
  if(titles.has(key)) warnings.push("Slide "+n+": title duplicates slide "+titles.get(key)+".");
  else titles.set(key,n);
  if(/^(overview|agenda|introduction|key points|summary|conclusion|обзор|введение|основные тезисы|итоги)$/i.test(title))
   warnings.push("Slide "+n+": generic headline '"+title+"'; consider an assertion that states the slide's takeaway.");
 }
 if(s.type===previousType) sameTypeRun++; else sameTypeRun=1;
 if(sameTypeRun>=3) warnings.push("Slide "+n+": three or more consecutive '"+s.type+"' layouts; vary composition if the story allows.");
 previousType=s.type;
 const words=collectText(s).trim().split(/\s+/).filter(Boolean).length;
 if(words>95) warnings.push("Slide "+n+": "+words+" words may be too dense for a single screen.");
 if(s.type==="bullets"&&(s.items||[]).length>5) warnings.push("Slide "+n+": more than five bullets; consider splitting the slide.");
 if(s.type==="quote"&&(s.quote||"").length>220) warnings.push("Slide "+n+": long quote may need a dedicated layout.");
}
for(const e of errors) console.error("ERROR:",e);
for(const w of warnings) console.warn("WARN:",w);
if(errors.length) process.exit(1);
console.log("PASS: content preflight checked "+deck.slides.length+" slides; "+warnings.length+" advisory warning(s).");
