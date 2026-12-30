import { billsFont } from "@/components/bills/font";
import type { Wrap } from "@/hooks/queries/useWrap";
import { crownedFace, CROWNED_BOX, FACE, GOLD, INK, MOONS, planet } from "./planet";

const load = (src: string) =>
  new Promise<HTMLImageElement>((done, fail) => {
    const img = new Image();
    img.onload = () => done(img);
    img.onerror = () => fail(new Error("not a picture"));
    img.src = src;
  });

const drawing = (svg: string) => load(`data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`);

/** Their own picture, cut square and made small. It never leaves the phone unless they share it. */
export const readPicture = async (file: File) => {
  const url = URL.createObjectURL(file);
  try {
    const img = await load(url);
    const side = Math.min(img.naturalWidth, img.naturalHeight);
    if (side < 40) throw new Error("too small");
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = 480;
    const c = canvas.getContext("2d")!;
    c.fillStyle = "#fff";
    c.fillRect(0, 0, 480, 480);
    // Faces are usually nearer the top of a standing picture
    c.drawImage(img, (img.naturalWidth - side) / 2, (img.naturalHeight - side) / 3, side, side, 0, 0, 480, 480);
    return canvas.toDataURL("image/jpeg", 0.88);
  } finally {
    URL.revokeObjectURL(url);
  }
};

export const bandsOf = (wrap: Wrap) => wrap.services.map((s) => s.share);

/** The picture people share: 1080 by 1350, with no phone numbers and no amounts. */
export const shareCard = async (wrap: Wrap, face: string | null) => {
  const W = 1080;
  const H = 1350;
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const c = canvas.getContext("2d")!;
  const family = billsFont.style.fontFamily;
  const font = (weight: number, size: number) => (c.font = `${weight} ${size}px ${family}`);
  await Promise.all([500, 600, 700].map((w) => document.fonts.load(`${w} 40px ${family}`))).catch(() => {});

  c.fillStyle = INK;
  c.fillRect(0, 0, W, H);
  c.textBaseline = "alphabetic";
  c.fillStyle = "#fff";
  font(700, 52);
  c.fillText("PlanetF", 72, 124);
  c.fillStyle = "#A9C6CE";
  font(500, 42);
  c.textAlign = "right";
  c.fillText(String(wrap.year), W - 72, 122);
  c.textAlign = "left";

  const options = { bands: bandsOf(wrap), months: wrap.months, moons: MOONS };
  const wide = 900;
  const k = wide / CROWNED_BOX[2];
  const tall = CROWNED_BOX[3] * k;
  const [left, top] = [(W - wide) / 2, 150];
  if (face) {
    const { back, front } = crownedFace(options);
    const [a, b, p] = await Promise.all([drawing(back), drawing(front), load(face)]);
    c.drawImage(a, left, top, wide, tall);
    const [x, y, r] = [left + (FACE.x - CROWNED_BOX[0]) * k, top + (FACE.y - CROWNED_BOX[1]) * k, FACE.r * k];
    c.save();
    c.beginPath();
    c.arc(x, y, r + 1, 0, 2 * Math.PI);
    c.clip();
    c.drawImage(p, x - r - 1, y - r - 1, 2 * r + 2, 2 * r + 2);
    c.restore();
    c.drawImage(b, left, top, wide, tall);
  } else {
    c.drawImage(await drawing(planet({ ...options, crown: true })), left, top, wide, tall);
  }

  c.fillStyle = "#fff";
  font(500, 42);
  c.fillText(fit(c, wrap.name, 900), 72, 1030);
  c.fillStyle = GOLD;
  for (let size = 104; font(700, size) && c.measureText(wrap.persona.name).width > W - 144; ) size -= 4;
  c.fillText(wrap.persona.name, 72, 1128);

  const facts: [string, string][] = [
    ["Orders", wrap.orders.toLocaleString("en-NG")],
    ["Busiest", wrap.busiest.month],
    wrap.networks[0] ? ["Network", wrap.networks[0].name] : ["Most of all", wrap.services[0].name],
  ];
  facts.forEach(([label, value], i) => {
    const x = [72, 400, 760][i];
    c.fillStyle = "#A9C6CE";
    font(500, 32);
    c.fillText(label, x, 1220);
    c.fillStyle = "#fff";
    font(600, 46);
    c.fillText(fit(c, value, 300), x, 1280);
  });

  return new Promise<Blob>((done, fail) => canvas.toBlob((b) => (b ? done(b) : fail(new Error("no picture"))), "image/jpeg", 0.92));
};

const fit = (c: CanvasRenderingContext2D, text: string, room: number) => {
  while (text.length > 1 && c.measureText(text).width > room) text = text.slice(0, -1);
  return text;
};
