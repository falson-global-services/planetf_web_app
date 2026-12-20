import type { Tone } from "@/components/calm/ui";
import type { jsPDF } from "jspdf";

export interface ReceiptPdf {
  fileName: string;
  planetfLogo: string;
  /** the company's logo, when we have one */
  companyLogo?: string;
  title: string;
  /** left out when the customer hides it */
  amount?: string;
  status: string;
  tone: Tone;
  date?: string;
  note?: string;
  codes: { label: string; value: string; note?: string }[];
  groups: { title: string; rows: [string, string][] }[];
}

const TEAL = "#164e63";
const INK = "#10282f";
const MUTED = "#5c7078";
const LINE = "#dde5e7";
const SOFT = "#eef3f4";
const TONES: Record<Tone, string> = { good: "#146b45", wait: "#8a5a00", bad: "#b42318", muted: MUTED };
const LEFT = 48;
const RIGHT = 595 - 48;
const VALUES = 210;
const BOTTOM = 842 - 64;

/** Made small first: the logo files are far bigger than a receipt needs. */
const picture = (src: string, round: boolean) =>
  new Promise<string | null>((done) => {
    const img = new Image();
    img.onerror = () => done(null);
    img.onload = () => {
      const canvas = document.createElement("canvas");
      canvas.width = canvas.height = 144;
      const c = canvas.getContext("2d");
      if (!c || !img.width) return done(null);
      if (round) {
        c.beginPath();
        c.arc(72, 72, 72, 0, Math.PI * 2);
        c.clip();
      }
      c.fillStyle = "#ffffff";
      c.fillRect(0, 0, 144, 144);
      const scale = 144 / Math.max(img.width, img.height);
      c.drawImage(img, (144 - img.width * scale) / 2, (144 - img.height * scale) / 2, img.width * scale, img.height * scale);
      done(canvas.toDataURL("image/png"));
    };
    img.src = src;
  });

interface Style {
  size: number;
  bold?: boolean;
  color?: string;
  right?: boolean;
}

/**
 * Writes with the PDF's own Helvetica, so the file stays tiny and a token can be copied out of it. That font has no ₦ and
 * no letters like ẹ or ọ: ₦ is an N with two lines through it, and any other line it can't write is added as a picture.
 */
const pen = (pdf: jsPDF) => {
  const plain = (line: string) => /^[\x20-\x7e\xa0-\xff]*$/.test(line);
  const pick = ({ size, bold, color = INK }: Style) => {
    pdf.setFont("helvetica", bold ? "bold" : "normal");
    pdf.setFontSize(size);
    pdf.setTextColor(color);
    pdf.setDrawColor(color);
  };
  const canvasFor = ({ size, bold, color = INK }: Style) => {
    const canvas = document.createElement("canvas");
    const c = canvas.getContext("2d")!;
    const set = () => {
      c.font = `${bold ? "bold " : ""}${size * 4}px Helvetica, Arial, sans-serif`;
      c.fillStyle = color;
    };
    set();
    return { canvas, c, set };
  };
  const width = (line: string, style: Style) => {
    pick(style);
    const simple = line.replace(/₦/g, "N");
    return plain(simple) ? pdf.getTextWidth(simple) : canvasFor(style).c.measureText(line).width / 4;
  };

  const write = (line: string, x: number, y: number, style: Style) => {
    const w = width(line, style);
    const from = style.right ? x - w : x;
    const simple = line.replace(/₦/g, "N");
    if (plain(simple)) {
      pdf.text(simple, from, y);
      pdf.setLineWidth(style.size * 0.055);
      for (let i = line.indexOf("₦"); i >= 0; i = line.indexOf("₦", i + 1)) {
        const at = from + pdf.getTextWidth(simple.slice(0, i));
        const n = pdf.getTextWidth("N");
        for (const up of [0.29, 0.43]) pdf.line(at - n * 0.06, y - style.size * up, at + n * 1.06, y - style.size * up);
      }
      return;
    }
    const { canvas, c, set } = canvasFor(style);
    canvas.width = Math.ceil(w * 4) + 4;
    canvas.height = Math.ceil(style.size * 6);
    set();
    c.fillText(line, 0, style.size * 4.4);
    pdf.addImage(canvas.toDataURL("image/png"), "PNG", from, y - style.size * 1.1, canvas.width / 4, canvas.height / 4, undefined, "FAST");
  };

  const wrap = (value: string, max: number, style: Style) => {
    const lines: string[] = [];
    let line = "";
    for (const word of value.normalize("NFC").trim().split(/\s+/)) {
      const longer = line ? `${line} ${word}` : word;
      if (width(longer, style) <= max) {
        line = longer;
        continue;
      }
      if (line) lines.push(line);
      line = "";
      // one word that is wider than the page
      for (const letter of Array.from(word)) {
        if (line && width(line + letter, style) > max) {
          lines.push(line);
          line = "";
        }
        line += letter;
      }
    }
    return line ? [...lines, line] : lines;
  };

  return { write, wrap, width };
};

export const saveReceiptPdf = async (r: ReceiptPdf) => {
  const [{ default: JsPdf }, planetf, company] = await Promise.all([import("jspdf"), picture(r.planetfLogo, true), r.companyLogo ? picture(r.companyLogo, false) : null]);
  const pdf = new JsPdf({ unit: "pt", format: "a4", compress: true });
  pdf.setProperties({ title: `PlanetF receipt, ${r.title}` });
  const { write, wrap, width } = pen(pdf);
  const rule = (at: number, color = LINE) => {
    pdf.setDrawColor(color);
    pdf.setLineWidth(0.7);
    pdf.line(LEFT, at, RIGHT, at);
  };

  const header = () => {
    pdf.setFillColor(TEAL);
    pdf.rect(0, 0, 595.28, 62, "F");
    if (planetf) pdf.addImage(planetf, "PNG", LEFT, 14, 34, 34, "planetf", "FAST");
    write("PLANETF", LEFT + (planetf ? 45 : 0), 36, { size: 14, bold: true, color: "#ffffff" });
    write("Payment receipt", RIGHT, 35, { size: 10.5, color: "#ffffff", right: true });
  };
  let y = 0;
  const room = (needed: number) => {
    if (y + needed <= BOTTOM) return;
    pdf.addPage();
    header();
    y = 96;
  };

  // What it was for, and how much
  header();
  const amountSize = 26;
  const amountWidth = r.amount ? width(r.amount, { size: amountSize, bold: true }) : 0;
  const textLeft = LEFT + (company ? 60 : 0);
  if (company) pdf.addImage(company, "PNG", LEFT, 94, 46, 46, "company", "FAST");
  const titleStyle = { size: 15, bold: true };
  const title = wrap(r.title, RIGHT - amountWidth - 24 - textLeft, titleStyle);
  title.forEach((line, i) => write(line, textLeft, 113 + i * 19, titleStyle));
  if (r.date) write(r.date, textLeft, 113 + title.length * 19 - 1, { size: 10, color: MUTED });
  if (r.amount) write(r.amount, RIGHT, 119, { size: amountSize, bold: true, right: true });
  write(r.status, RIGHT, r.amount ? 137 : 113, { size: 10.5, bold: true, right: true, color: TONES[r.tone] });
  y = Math.max(160, 113 + title.length * 19 + 22);

  if (r.note) {
    const lines = wrap(r.note, RIGHT - LEFT - 28, { size: 10.5 });
    pdf.setFillColor(SOFT);
    pdf.roundedRect(LEFT, y, RIGHT - LEFT, lines.length * 15 + 19, 8, 8, "F");
    lines.forEach((line, i) => write(line, LEFT + 14, y + 20 + i * 15, { size: 10.5 }));
    y += lines.length * 15 + 33;
  }

  // Tokens and pins, one to a line when there are few and two to a line when there are many
  const columns = r.codes.length > 2 ? 2 : 1;
  const box = (RIGHT - LEFT - (columns - 1) * 12) / columns;
  for (let i = 0; i < r.codes.length; i += columns) {
    const row = r.codes.slice(i, i + columns).map((code) => {
      const style = { size: columns === 1 ? 20 : 14, bold: true, color: TEAL };
      return { ...code, style, lines: wrap(code.value, box - 32, style), notes: code.note ? wrap(code.note, box - 32, { size: 9.5 }) : [] };
    });
    const height = Math.max(...row.map((c) => 38 + c.lines.length * c.style.size * 1.25 + c.notes.length * 13));
    room(height + 12);
    row.forEach((c, j) => {
      const x = LEFT + j * (box + 12);
      pdf.setFillColor(SOFT);
      pdf.roundedRect(x, y, box, height, 8, 8, "F");
      write(c.label, x + 16, y + 20, { size: 9.5, color: MUTED });
      c.lines.forEach((line, k) => write(line, x + 16, y + 24 + (k + 1) * c.style.size * 1.15, c.style));
      c.notes.forEach((line, k) => write(line, x + 16, y + 39 + c.lines.length * c.style.size * 1.25 + k * 13, { size: 9.5, color: MUTED }));
    });
    y += height + 12;
  }

  for (const group of r.groups) {
    room(73);
    y += 25;
    write(group.title, LEFT, y, { size: 11.5, bold: true, color: TEAL });
    y += 9;
    rule(y, TEAL);
    for (const [label, value] of group.rows) {
      const lines = wrap(value, RIGHT - VALUES, { size: 10.5 });
      room(lines.length * 14 + 9);
      write(label, LEFT, y + 16, { size: 10.5, color: MUTED });
      lines.forEach((line, i) => write(line, VALUES, y + 16 + i * 14, { size: 10.5 }));
      y += lines.length * 14 + 9;
      rule(y);
    }
  }

  const pages = pdf.getNumberOfPages();
  for (let p = 1; p <= pages; p++) {
    pdf.setPage(p);
    rule(842 - 46);
    write("Falson Global Services  |  www.planetf.ng", LEFT, 842 - 30, { size: 8.5, color: MUTED });
    write(pages > 1 ? `Page ${p} of ${pages}` : "Thank you for using PlanetF", RIGHT, 842 - 30, { size: 8.5, color: MUTED, right: true });
  }
  pdf.save(r.fileName);
};
