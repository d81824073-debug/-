import fs from "node:fs";
import path from "node:path";
import JSZip from "jszip";

const input = path.resolve(process.argv[2] || "dist/demo.pptx");
if (!fs.existsSync(input)) throw new Error("Missing PPTX: " + input);
const zip = await JSZip.loadAsync(fs.readFileSync(input));
const EMU = 914400;
const decode = value => value.replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&apos;/g, "'");
const attr = (xml, name, fallback = 0) => {
  const match = xml.match(new RegExp("(?:^|\\s)" + name + '="(-?\\d+)"'));
  return match ? Number(match[1]) : fallback;
};
const runMetrics = paragraph => {
  const runs = [...paragraph.matchAll(/<a:(?:r|fld)\\b[\\s\\S]*?<a:t>([\\s\\S]*?)<\\/a:t>[\\s\\S]*?<\\/a:(?:r|fld)>/g)];
  if (!runs.length) return [{ text: decode([...paragraph.matchAll(/<a:t>([\\s\\S]*?)<\\/a:t>/g)].map(m => m[1]).join("")), size: 18, font: "unspecified" }];
  return runs.map(match => {
    const run = match[0], text = decode(match[1]);
    const props = run.match(/<a:rPr\\b([^>]*)>/);
    const latin = run.match(/<a:latin\\b[^>]*typeface="([^"]+)"/);
    return { text, size: props ? attr(props[1], "sz", 1800) / 100 : 18, font: latin ? decode(latin[1]) : "theme/default" };
  });
};
const advance = char => {
  if (/\\s/.test(char)) return 0.28;
  if (/[ilI.,:;'!|]/.test(char)) return 0.27;
  if (/[MW@#%&]/.test(char)) return 0.88;
  if (/[A-ZА-ЯЁ0-9]/.test(char)) return 0.64;
  if (/[\\u2E80-\\u9FFF\\uF900-\\uFAFF]/.test(char)) return 1.0;
  if (/[a-zа-яё]/.test(char)) return 0.52;
  return 0.48;
};
const slides = Object.keys(zip.files).filter(name => /^ppt\\/slides\\/slide\\d+\\.xml$/.test(name)).sort((a,b) => Number(a.match(/slide(\\d+)/)[1])-Number(b.match(/slide(\\d+)/)[1]));
const issues = [], fontInventory = new Map();
let textBoxes = 0, autofitBoxes = 0;
for (const name of slides) {
  const xml = await zip.file(name).async("string");
  const shapes = [...xml.matchAll(/<p:sp\\b[\\s\\S]*?<\\/p:sp>/g)];
  for (const found of shapes) {
    const shape = found[0], txBody = shape.match(/<p:txBody\\b[\\s\\S]*?<\\/p:txBody>/);
    if (!txBody || !/<a:t>/.test(txBody[0])) continue;
    const transform = shape.match(/<a:xfrm\\b[\\s\\S]*?<\\/a:xfrm>/);
    if (!transform) continue;
    const off = transform[0].match(/<a:off\\b[^>]*x="(-?\\d+)"[^>]*y="(-?\\d+)"/);
    const ext = transform[0].match(/<a:ext\\b[^>]*cx="(\\d+)"[^>]*cy="(\\d+)"/);
    if (!off || !ext) continue;
    textBoxes++;
    const widthPt = Number(ext[1]) / EMU * 72, heightPt = Number(ext[2]) / EMU * 72;
    const bodyPr = txBody[0].match(/<a:bodyPr\\b([^>]*)/);
    const bodyAttrs = bodyPr?.[1] || "";
    const left = attr(bodyAttrs, "lIns", 91440) / EMU * 72;
    const right = attr(bodyAttrs, "rIns", 91440) / EMU * 72;
    const top = attr(bodyAttrs, "tIns", 45720) / EMU * 72;
    const bottom = attr(bodyAttrs, "bIns", 45720) / EMU * 72;
    const availableWidth = Math.max(1, widthPt - left - right);
    const availableHeight = Math.max(1, heightPt - top - bottom);
    const autofit = /<a:(?:normAutofit|spAutoFit)\\b/.test(txBody[0]);
    if (autofit) autofitBoxes++;
    let estimatedHeight = 0, maxFont = 0, plain = "";
    const paragraphs = [...txBody[0].matchAll(/<a:p\\b[\\s\\S]*?<\\/a:p>/g)];
    for (const p of paragraphs) {
      let lineWidth = 0, lines = 1, lineHeight = 0;
      for (const run of runMetrics(p[0])) {
        plain += run.text;
        const size = Math.max(1, run.size);
        maxFont = Math.max(maxFont, size);
        fontInventory.set(run.font, (fontInventory.get(run.font) || 0) + 1);
        for (const char of run.text) {
          const advanceWidth = advance(char) * size;
          if (lineWidth > 0 && lineWidth + advanceWidth > availableWidth) {
            lines++;
            lineWidth = 0;
          }
          lineWidth += advanceWidth;
          lineHeight = Math.max(lineHeight, size * 1.22);
        }
      }
      estimatedHeight += Math.max(lineHeight, 12) * lines;
      const paraProps = p[0].match(/<a:pPr\\b([^>]*)/);
      if (paraProps) estimatedHeight += attr(paraProps[1], "spcAft", 0) / 100 * 0.01;
    }
    if (!plain.trim()) continue;
    const ratio = estimatedHeight / availableHeight;
    if (ratio > 1.12 && plain.length > 12) {
      issues.push({ slide: name, ratio: Number(ratio.toFixed(2)), text: plain.replace(/\\s+/g, " ").slice(0, 100), fontPt: maxFont, widthPt: Math.round(availableWidth), heightPt: Math.round(availableHeight), autofit });
    }
  }
}
for (const issue of issues) {
  const level = issue.ratio > 1.5 && !issue.autofit ? "ERROR" : "WARN";
  console[level === "ERROR" ? "error" : "warn"](level + ": " + issue.slide + " likely text overflow (" + issue.ratio + "x capacity, max " + issue.fontPt + " pt): " + issue.text);
}
console.log("FONT AUDIT: " + slides.length + " slides; " + textBoxes + " text boxes; " + autofitBoxes + " auto-fit boxes; " + issues.length + " potential overflow(s).");
console.log("FONT INVENTORY: " + [...fontInventory.keys()].sort().join(", "));
if (issues.some(issue => issue.ratio > 1.5 && !issue.autofit)) process.exit(1);
