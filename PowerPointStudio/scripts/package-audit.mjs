import fs from "node:fs";
import path from "node:path";
import JSZip from "jszip";

const file = path.resolve(process.argv[2] || "dist/demo.pptx");
if (!fs.existsSync(file)) throw new Error("Missing PPTX: " + file);
const zip = await JSZip.loadAsync(fs.readFileSync(file));
const names = Object.keys(zip.files).filter(name => !zip.files[name].dir);
const failures = [];
const count = { relationships: 0, media: 0, notes: 0, transitions: 0, videos: 0 };
const normalize = value => {
  const parts = [];
  for (const part of value.replace(/^\//, "").split("/")) {
    if (!part || part === ".") continue;
    if (part === "..") parts.pop();
    else parts.push(part);
  }
  return parts.join("/");
};

// Resolve every internal OPC relationship, not only slide relationships.
for (const relName of names.filter(name => name.endsWith(".rels"))) {
  const xml = await zip.file(relName).async("string");
  const sourceDir = relName === "_rels/.rels"
    ? ""
    : relName.replace(/\/_rels\/[^/]+\.rels$/, "");
  for (const match of xml.matchAll(/<Relationship\b([^>]*)\/?\s*>/g)) {
    const attrs = Object.fromEntries([...match[1].matchAll(/([\w:]+)="([^"]*)"/g)].map(m => [m[1], m[2]]));
    if (!attrs.Target || !attrs.Id || !attrs.Type) {
      failures.push(relName + " contains an incomplete relationship");
      continue;
    }
    count.relationships++;
    if (attrs.TargetMode === "External") continue;
    const target = normalize(attrs.Target.startsWith("/") ? attrs.Target : sourceDir + "/" + attrs.Target);
    if (!zip.file(target)) failures.push(relName + " -> missing " + target);
    if (/\/video$/i.test(attrs.Type)) count.videos++;
  }
}

for (const name of names) {
  if (/^ppt\/media\//.test(name)) {
    count.media++;
    const ext = path.extname(name).toLowerCase();
    if (![".png", ".jpg", ".jpeg", ".gif", ".bmp", ".tif", ".tiff", ".svg", ".mp4", ".m4v", ".mov", ".mpg", ".mpeg", ".wmv", ".avi"].includes(ext)) {
      failures.push("Unsupported or unrecognized media extension: " + name);
    }
  }
  if (/^ppt\/notesSlides\/notesSlide\d+\.xml$/.test(name)) count.notes++;
  if (/^ppt\/slides\/slide\d+\.xml$/.test(name)) {
    const xml = await zip.file(name).async("string");
    for (const transition of xml.matchAll(/<p:transition\b([^>]*)>([\s\S]*?)<\/p:transition>/g)) {
      count.transitions++;
      if (!/<p:(fade|push|wipe)\b/.test(transition[2])) failures.push(name + " has an unsupported transition effect");
      if (!/spd="(fast|med|slow)"/.test(transition[1])) failures.push(name + " has a transition without a valid speed");
    }
  }
}

const presentation = await zip.file("ppt/presentation.xml")?.async("string");
if (!presentation) failures.push("Missing ppt/presentation.xml");
const slideCount = names.filter(name => /^ppt\/slides\/slide\d+\.xml$/.test(name)).length;
if (!slideCount) failures.push("Presentation has no slides");
if (count.notes > slideCount) failures.push("More notes slides than presentation slides");
if (failures.length) {
  for (const failure of failures) console.error("FAIL:", failure);
  process.exit(1);
}
console.log("PASS: package relationship audit", count.relationships, "relationships;", count.media, "media parts;", count.notes, "notes slides;", count.transitions, "transitions;", count.videos, "video relationships;", slideCount, "slides.");
