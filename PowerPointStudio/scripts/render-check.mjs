import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import JSZip from "jszip";

const input = path.resolve(process.argv[2] || "dist/showcase.pptx");
const outDir = path.resolve("dist/render");
fs.mkdirSync(outDir, { recursive: true });

function run(command, args) {
  try {
    return execFileSync(command, args, { encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] });
  } catch (error) {
    if (process.env.CI === "true") {
      console.error(error.stderr?.toString() || error.message);
      throw new Error("Required render tool failed: " + command);
    }
    console.warn("SKIP: " + command + " is unavailable; install LibreOffice and Poppler for render QA.");
    return null;
  }
}

if (!fs.existsSync(input)) throw new Error("Missing PPTX: " + input);
const zip = await JSZip.loadAsync(fs.readFileSync(input));
const expected = Object.keys(zip.files).filter(n => /^ppt\/slides\/slide\d+\.xml$/.test(n)).length;
const converted = run("libreoffice", ["--headless", "--convert-to", "pdf", "--outdir", outDir, input]);
if (converted === null) process.exit(0);

const baseName = path.basename(input, path.extname(input));
const pdf = path.join(outDir, baseName + ".pdf");
if (!fs.existsSync(pdf)) throw new Error("LibreOffice did not create the PDF preview.");
const info = run("pdfinfo", [pdf]);
if (info === null) process.exit(0);
const pages = Number((info.match(/^Pages:\s+(\d+)/m) || [])[1]);
if (pages !== expected) throw new Error("Rendered page count " + pages + " does not match PPTX slide count " + expected);

run("pdftoppm", ["-png", "-r", "110", pdf, path.join(outDir, baseName + "-slide")]);
const previews = fs.readdirSync(outDir).filter(n => n.startsWith(baseName + "-slide-") && n.endsWith(".png"));
if (previews.length !== expected) throw new Error("Expected " + expected + " PNG previews, found " + previews.length);
console.log("PASS: LibreOffice rendered " + pages + " slides; PDF and " + previews.length + " PNG previews created.");
