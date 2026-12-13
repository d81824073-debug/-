import fs from "node:fs";
import path from "node:path";

const file=process.argv[2]||"examples/demo.json";
const deck=JSON.parse(fs.readFileSync(path.resolve(file),"utf8"));
const errors=[],warnings=[];
if(!deck.title?.trim()) errors.push("Deck title is required.");
if(!Array.isArray(deck.slides)||deck.slides.length<1||deck.slides.length>80) errors.push("Deck must contain 1–80 slides.");
const W=13.333,H=7.5;
for(const [i,s] of (deck.slides||[]).entries()){
 const n=i+1;
 if(s.x!==undefined&&s.w!==undefined&&s.x+s.w>W+.001) errors.push("Slide "+n+": x + w exceeds the 16:9 canvas.");
 if(s.y!==undefined&&s.h!==undefined&&s.y+s.h>H+.001) errors.push("Slide "+n+": y + h exceeds the 16:9 canvas.");
 for(const key of ["x","y","w","h"]) if(s[key]!==undefined&&!Number.isFinite(s[key])) errors.push("Slide "+n+": "+key+" must be finite.");
 if(s.type==="chart"&&s.chart&&s.chart.labels?.length!==s.chart.values?.length) errors.push("Slide "+n+": chart labels and values must have equal lengths.");
 if(s.type==="cards"&&(!Array.isArray(s.cards)||s.cards.length<2||s.cards.length>4)) errors.push("Slide "+n+": cards layout needs 2–4 cards.");
 if(s.type==="comparison"&&(!s.left?.title||!s.right?.title)) errors.push("Slide "+n+": comparison needs left and right titles.");
 if(s.type==="big-number"&&!s.value) errors.push("Slide "+n+": big-number needs a value.");
 if(s.image&&/^http:/i.test(s.image)) errors.push("Slide "+n+": remote images must use HTTPS.");
 const text=Object.entries(s).filter(([k,v])=>typeof v==="string"&&!["image","video","videoUrl","transition"].includes(k)).map(([,v])=>v).join(" ");
 const words=text.trim()?text.trim().split(/\s+/).length:0;
 if(words>95) warnings.push("Slide "+n+": "+words+" words may be too dense for a single screen.");
 if(s.type==="bullets"&&(s.items||[]).length>5) warnings.push("Slide "+n+": more than five bullets; consider splitting the slide.");
 if(s.type==="quote"&&(s.quote||"").length>220) warnings.push("Slide "+n+": long quote may need a dedicated layout.");
}
for(const e of errors) console.error("ERROR:",e);
for(const w of warnings) console.warn("WARN:",w);
if(errors.length) process.exit(1);
console.log("PASS: preflight checked "+deck.slides.length+" slides; "+warnings.length+" advisory warning(s).");
