import fs from "node:fs";
import JSZip from "jszip";

const file = process.argv[2] || "dist/showcase.pptx";
const fail = (message) => { console.error("FAIL:", message); process.exitCode = 1; };
if (!fs.existsSync(file)) {
  fail("PPTX file not found: " + file);
  process.exit();
}
const zip = await JSZip.loadAsync(fs.readFileSync(file));
const names = Object.keys(zip.files);
const required = ["[Content_Types].xml", "ppt/presentation.xml", "ppt/_rels/presentation.xml.rels"];
for (const name of required) if (!zip.file(name)) fail("Missing package part: " + name);

const slideFiles = names.filter(n => /^ppt\/slides\/slide\d+\.xml$/.test(n));
if (slideFiles.length < 1) fail("A presentation must contain at least one slide.");

for (const name of slideFiles) {
  const xml = await zip.file(name).async("string");
  if (!xml.includes("<p:sld")) fail(name + " is not a slide XML part");
  if (/\b(?:NaN|Infinity|-Infinity)\b/.test(xml)) fail(name + " contains invalid numeric values");
  if (!xml.includes("<p:spTree")) fail(name + " has no shape tree");
  if ((xml.match(/<p:transition\\b/g) || []).length > 1) fail(name + " contains duplicate transition nodes");
}

const relFiles = names.filter(n => n.startsWith("ppt/slides/_rels/") && n.endsWith(".rels"));
for (const name of relFiles) {
  const xml = await zip.file(name).async("string");
  const targets = [...xml.matchAll(/Target="([^"]+)"/g)].map(m => m[1]);
  for (const target of targets) {
    if (/^(https?:|mailto:)/i.test(target)) continue;
    const resolved = target.startsWith("/")
      ? target.slice(1)
      : pathNormalize("ppt/slides/" + target);
    if (!zip.file(resolved)) fail(name + " references missing part " + resolved);
  }
}
function pathNormalize(value) {
  const out = [];
  for (const part of value.split("/")) {
    if (!part || part === ".") continue;
    if (part === "..") out.pop(); else out.push(part);
  }
  return out.join("/");
}

const presentation = await zip.file("ppt/presentation.xml").async("string");
const size = (presentation.match(/<p:sldSz\b[^>]*cx="(\d+)"[^>]*cy="(\d+)"/) || []);
if (!size.length) fail("Could not read slide dimensions");
else {
  const ratio=Number(size[1])/Number(size[2]);
  if (Math.abs(ratio-(16/9))>0.015) fail("Expected 16:9 slide ratio, found "+ratio.toFixed(3));
}
const bytes = fs.statSync(file).size;
if (bytes < 5000) fail("PPTX is unexpectedly small (" + bytes + " bytes)");

if (!process.exitCode) {
  console.log("PASS: " + slideFiles.length + " slides; package parts and slide relationships verified.");
  console.log("PPTX size: " + bytes + " bytes");
  console.log("Note: this structural QA does not replace visual inspection in PowerPoint/LibreOffice.");
}
