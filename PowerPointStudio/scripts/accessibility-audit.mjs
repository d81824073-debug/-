import fs from "node:fs";
import path from "node:path";
import JSZip from "jszip";

const file = path.resolve(process.argv[2] || "dist/demo.pptx");
if (!fs.existsSync(file)) throw new Error("Missing PPTX: " + file);
const zip = await JSZip.loadAsync(fs.readFileSync(file));
const slides = Object.keys(zip.files).filter(name => /^ppt\/slides\/slide\d+\.xml$/.test(name)).sort((a,b) => Number(a.match(/slide(\d+)/)[1])-Number(b.match(/slide(\d+)/)[1]));
const findings = [];
const decode = value => value.replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&apos;/g, "'");
const color = xml => {
  const match = xml.match(/<a:srgbClr\b[^>]*val="([0-9A-Fa-f]{6})"/);
  return match?.[1]?.toUpperCase();
};
const luminance = hex => {
  const rgb = hex.match(/../g).map(v => parseInt(v,16)/255).map(v => v <= .04045 ? v/12.92 : ((v+.055)/1.055)**2.4);
  return .2126*rgb[0]+.7152*rgb[1]+.0722*rgb[2];
};
const contrast = (a,b) => {
  const x=luminance(a),y=luminance(b);
  return (Math.max(x,y)+.05)/(Math.min(x,y)+.05);
};
let imageCount=0, missingAlt=0, textRuns=0, smallText=0, contrastChecks=0;
for (const name of slides) {
  const xml=await zip.file(name).async("string");
  for (const pic of xml.matchAll(/<p:pic\b[\s\S]*?<\/p:pic>/g)) {
    imageCount++;
    const props=pic[0].match(/<p:cNvPr\b([^>]*)\/?>/);
    const descr=props?.[1].match(/\bdescr="([^"]*)"/)?.[1];
    if(!descr || !decode(descr).trim()) {
      missingAlt++;
      findings.push({level:"WARN",slide:name,message:"Image has no descriptive alternative text."});
    }
  }
  for (const shape of xml.matchAll(/<p:sp\b[\s\S]*?<\/p:sp>/g)) {
    const block=shape[0];
    const texts=[...block.matchAll(/<a:t>([\s\S]*?)<\/a:t>/g)].map(m=>decode(m[1])).join("").trim();
    if(!texts) continue;
    const runs=[...block.matchAll(/<a:r\b[\s\S]*?<a:t>([\s\S]*?)<\/a:t>[\s\S]*?<\/a:r>/g)];
    for(const run of runs) {
      textRuns++;
      const props=run[0].match(/<a:rPr\b([^>]*)/)?.[1]||"";
      const size=Number(props.match(/\bsz="(\d+)"/)?.[1]||1800)/100;
      if(size<7) {
        smallText++;
        findings.push({level:"WARN",slide:name,message:"Very small text ("+size+" pt): "+decode(run[1]).slice(0,70)});
      } else if(size<10) {
        smallText++;
        findings.push({level:"INFO",slide:name,message:"Small text ("+size+" pt): "+decode(run[1]).slice(0,70)});
      }
      const fg= color(run[0]);
      const bg= color(block.match(/<a:solidFill\b[\s\S]*?<\/a:solidFill>/)?.[0]||"");
      if(fg&&bg) {
        contrastChecks++;
        const ratio=contrast(fg,bg);
        if(ratio<4.5 && size<18) findings.push({level:"WARN",slide:name,message:"Low text contrast ("+ratio.toFixed(2)+":1): "+decode(run[1]).slice(0,70)});
      }
    }
  }
}
const counts={ERROR:0,WARN:0,INFO:0};
for(const item of findings) {
  counts[item.level]++;
  const log=item.level==="ERROR"?"error":item.level==="WARN"?"warn":"log";
  console[log](item.level+": "+item.slide+" "+item.message);
}
console.log("ACCESSIBILITY AUDIT: "+slides.length+" slides; "+imageCount+" images; "+missingAlt+" missing image descriptions; "+textRuns+" text runs; "+smallText+" small-text instances; "+contrastChecks+" explicit color-pair checks.");
console.log("FINDINGS: "+counts.ERROR+" errors, "+counts.WARN+" warnings, "+counts.INFO+" informational.");
if(counts.ERROR) process.exit(1);
