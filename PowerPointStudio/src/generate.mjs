import fs from "node:fs";
import path from "node:path";
import pptxgen from "pptxgenjs";

const OUT = path.resolve("dist/showcase.pptx");
fs.mkdirSync(path.dirname(OUT), { recursive: true });

const pptx = new pptxgen();
pptx.layout = "LAYOUT_WIDE";
pptx.author = "PowerPoint Studio";
pptx.subject = "Reusable premium presentation starter";
pptx.title = "PowerPoint Studio — Showcase";
pptx.company = "PowerPoint Studio";
pptx.lang = "ru-RU";
pptx.theme = {
  headFontFace: "Aptos Display",
  bodyFontFace: "Aptos",
  lang: "ru-RU"
};
pptx.defineSlideMaster({
  title: "DARK",
  background: { color: "0A0D14" },
  objects: [
    { line: { x: 0.55, y: 7.12, w: 12.22, h: 0, line: { color: "283246", width: 0.7 } } },
    { text: { text: "POWERPOINT STUDIO", options: { x: 0.58, y: 7.18, w: 3.2, h: 0.16, fontFace: "Aptos", fontSize: 7, color: "7F8BA3", charSpacing: 1.6, margin: 0 } } },
    { text: { text: "DESIGN SYSTEM / 01", options: { x: 10.7, y: 7.18, w: 2.0, h: 0.16, fontFace: "Aptos", fontSize: 7, color: "7F8BA3", align: "right", charSpacing: 1.2, margin: 0 } } }
  ],
  slideNumber: { x: 12.55, y: 7.15, color: "AAB4C5", fontFace: "Aptos", fontSize: 8 }
});

const C = {
  bg: "0A0D14", panel: "121927", panel2: "182235",
  white: "F5F7FB", muted: "A7B2C5", faint: "64718A",
  cyan: "62E6D5", blue: "7C9BFF", orange: "FFB86B",
  line: "2A3549", red: "FF6B78"
};
const W = 13.333, H = 7.5;
const addText = (s, text, x, y, w, h, opts = {}) =>
  s.addText(text, { x, y, w, h, margin: 0, breakLine: false,
    fontFace: "Aptos", color: C.white, fit: "shrink",
    valign: "mid", ...opts });
const rect = (s, x, y, w, h, fill, radius = 0.16, line = fill) =>
  s.addShape(pptx.ShapeType.roundRect, { x, y, w, h, rectRadius: radius,
    radius, line: { color: line, transparency: 100 },
    fill: { color: fill } });
const label = (s, text, x, y, color = C.cyan) =>
  addText(s, text.toUpperCase(), x, y, 5, 0.22, {
    fontSize: 9, bold: true, charSpacing: 2.2, color
  });
const title = (s, text, x = 0.72, y = 0.78, w = 11.7) =>
  addText(s, text, x, y, w, 0.72, { fontFace: "Aptos Display",
    fontSize: 29, bold: true, charSpacing: -0.5 });
const line = (s, x, y, w, color = C.line, width = 1) =>
  s.addShape(pptx.ShapeType.line, { x, y, w, h: 0,
    line: { color, width, beginArrowType: "none", endArrowType: "none" } });

function addDarkGlow(s, x, y, size, color) {
  s.addShape(pptx.ShapeType.ellipse, { x, y, w: size, h: size,
    line: { color, transparency: 100 },
    fill: { color, transparency: 84 } });
}

// 01 — cinematic cover built entirely from editable PowerPoint shapes/text.
{
  const s = pptx.addSlide();
  s.background = { color: C.bg };
  addDarkGlow(s, 8.6, -1.6, 5.5, "183C5C");
  addDarkGlow(s, 10.1, 3.4, 3.4, "153C3C");
  s.addShape(pptx.ShapeType.rect, { x: 0.72, y: 0.68, w: 0.08, h: 0.5,
    line: { color: C.cyan, transparency: 100 }, fill: { color: C.cyan } });
  label(s, "Presentation system / 2026", 0.95, 0.79);
  addText(s, "Идеи, которые\nвыглядят масштабно.", 0.82, 2.0, 8.4, 1.9, {
    fontFace: "Aptos Display", fontSize: 36, bold: true,
    breakLine: false, valign: "mid", charSpacing: -1.1, lineSpacingMultiple: 0.9
  });
  addText(s, "Профессиональная визуальная история начинается\nс ясной мысли и точного дизайна.", 0.86, 4.25, 6.7, 0.72, {
    fontSize: 15, color: C.muted, breakLine: false, valign: "top"
  });
  rect(s, 9.55, 1.45, 2.65, 3.95, C.panel, 0.2, C.line);
  label(s, "Visual language", 9.88, 1.82, C.blue);
  addText(s, "01", 9.9, 2.35, 1.6, 0.9, { fontSize: 48, bold: true,
    fontFace: "Aptos Display", color: C.cyan });
  line(s, 9.92, 3.5, 1.85, C.line, 1);
  addText(s, "CLARITY  /  DEPTH\nRHYTHM  /  IMPACT", 9.92, 3.78, 2.0, 0.72, {
    fontSize: 10, bold: true, color: C.muted, charSpacing: 1.2, breakLine: false
  });
  addText(s, "POWERPOINT STUDIO", 0.86, 6.45, 3.5, 0.25, {
    fontSize: 9, bold: true, color: C.faint, charSpacing: 2.0
  });
}

// 02 — agenda cards.
{
  const s = pptx.addSlide("DARK");
  label(s, "01 / Narrative", 0.72, 0.58);
  title(s, "Сильная презентация — это система.");
  addText(s, "Каждый слайд выполняет одну задачу и ведёт аудиторию к следующей мысли.",
    0.74, 1.62, 10.8, 0.42, { fontSize: 13, color: C.muted });
  const cards = [
    ["01", "Смысл", "Одна ключевая мысль\nна одном экране.", C.cyan],
    ["02", "Ритм", "Чередование масштаба,\nпаузы и акцента.", C.blue],
    ["03", "Доказательство", "Данные, визуалы и\nпонятные выводы.", C.orange]
  ];
  cards.forEach((v, i) => {
    const x = 0.74 + i * 4.12;
    rect(s, x, 2.55, 3.72, 2.72, C.panel, 0.18, C.line);
    addText(s, v[0], x + 0.28, 2.86, 0.7, 0.42, { fontSize: 19, bold: true, color: v[3] });
    addText(s, v[1], x + 0.28, 3.55, 3.1, 0.45, { fontSize: 20, bold: true });
    addText(s, v[2], x + 0.28, 4.18, 3.0, 0.65, { fontSize: 12, color: C.muted, valign: "top" });
  });
  addText(s, "От структуры к истории — без визуального шума.",
    0.76, 5.85, 9.6, 0.35, { fontSize: 14, color: C.cyan, bold: true });
}

// 03 — data slide with native editable chart.
{
  const s = pptx.addSlide("DARK");
  label(s, "02 / Evidence", 0.72, 0.58);
  title(s, "Данные должны объяснять, а не украшать.");
  addText(s, "Пример редактируемой диаграммы: значения можно менять прямо в PowerPoint.",
    0.74, 1.58, 10.5, 0.38, { fontSize: 12, color: C.muted });
  rect(s, 0.74, 2.28, 7.1, 3.8, C.panel, 0.16, C.line);
  s.addChart(pptx.ChartType.bar, [
    { name: "Эффект", labels: ["Q1", "Q2", "Q3", "Q4"], values: [38, 54, 71, 88] }
  ], {
    x: 1.02, y: 2.62, w: 6.5, h: 3.15,
    catAxisLabelColor: C.muted, catAxisLabelFontFace: "Aptos",
    catAxisLabelFontSize: 10, valAxisLabelColor: C.faint,
    valAxisLabelFontSize: 8, valAxisMinVal: 0, valAxisMaxVal: 100,
    valAxisMajorUnit: 25, showLegend: false, showTitle: false,
    showValue: true, showCatName: false, showValAxisTitle: false,
    showCatAxisTitle: false, chartColors: [C.cyan],
    showBorder: false, showCatName: false,
    showValAxis: true, showCatAxis: true,
    showMajorGridLine: true, showMinorGridLine: false,
    valGridLine: { color: C.line, width: 1 },
    showValue: true, dataLabelPosition: "outEnd",
    dataLabelColor: C.white, dataLabelFormatCode: "0",
    dataLabelFormatCode: "0"
  });
  rect(s, 8.2, 2.28, 4.35, 1.55, C.panel, 0.16, C.line);
  label(s, "Growth", 8.52, 2.58, C.blue);
  addText(s, "+132%", 8.5, 2.98, 2.8, 0.62, {
    fontFace: "Aptos Display", fontSize: 31, bold: true, color: C.cyan
  });
  rect(s, 8.2, 4.12, 4.35, 1.96, C.panel, 0.16, C.line);
  label(s, "Takeaway", 8.52, 4.43, C.orange);
  addText(s, "Рост становится\nубедительным, когда\nвиден контекст.", 8.52, 4.82, 3.5, 0.9, {
    fontSize: 15, bold: true, valign: "top"
  });
}

// 04 — process / timeline.
{
  const s = pptx.addSlide("DARK");
  label(s, "03 / Method", 0.72, 0.58);
  title(s, "От замысла до результата — четыре шага.");
  const steps = [
    ["01", "Исследование", "Факты, аудитория,\nцель выступления."],
    ["02", "Сценарий", "Логика, тезисы,\nдоказательства."],
    ["03", "Арт-дирекшн", "Сетка, шрифты,\nвизуальный язык."],
    ["04", "Контроль", "Экспорт, проверка,\nфинальная полировка."]
  ];
  line(s, 1.05, 3.1, 10.95, "34445D", 2);
  steps.forEach((v, i) => {
    const x = 0.82 + i * 3.08;
    s.addShape(pptx.ShapeType.ellipse, { x: x + 0.15, y: 2.88, w: 0.42, h: 0.42,
      line: { color: C.bg, width: 2 }, fill: { color: [C.cyan, C.blue, C.orange, C.red][i] } });
    addText(s, v[0], x, 2.18, 0.8, 0.35, { fontSize: 17, bold: true,
      color: [C.cyan, C.blue, C.orange, C.red][i] });
    addText(s, v[1], x, 3.7, 2.65, 0.42, { fontSize: 16, bold: true });
    addText(s, v[2], x, 4.28, 2.65, 0.68, { fontSize: 11, color: C.muted, valign: "top" });
  });
  rect(s, 0.82, 5.65, 11.7, 0.56, C.panel2, 0.12, C.panel2);
  addText(s, "QUALITY GATE", 1.08, 5.82, 1.8, 0.18, {
    fontSize: 8, bold: true, color: C.cyan, charSpacing: 1.8
  });
  addText(s, "Смысл  ·  Композиция  ·  Читаемость  ·  Совместимость",
    3.0, 5.78, 8.7, 0.25, { fontSize: 11, color: C.white, bold: true });
}

// 05 — closing.
{
  const s = pptx.addSlide();
  s.background = { color: C.bg };
  addDarkGlow(s, 8.4, 0.6, 4.2, "153B49");
  label(s, "04 / Closing", 0.82, 0.8);
  addText(s, "Сделайте мысль\nневозможно забыть.", 0.82, 2.0, 8.4, 1.7, {
    fontFace: "Aptos Display", fontSize: 37, bold: true, charSpacing: -1.0
  });
  addText(s, "Ясная идея. Сильный визуал. Безупречная подача.",
    0.86, 4.15, 8.2, 0.42, { fontSize: 15, color: C.muted });
  line(s, 0.86, 5.18, 11.5, C.line, 1);
  addText(s, "POWERPOINT STUDIO", 0.86, 5.55, 3.5, 0.25, {
    fontSize: 9, bold: true, color: C.cyan, charSpacing: 2.0
  });
  addText(s, "EDITABLE  /  WIDE 16:9  /  GENERATED WITH PPTXGENJS",
    0.86, 5.95, 6.9, 0.2, { fontSize: 8, color: C.faint, charSpacing: 1.2 });
}

await pptx.writeFile({ fileName: OUT });
console.log("Created", OUT, "with", pptx._slides.length, "slides");
