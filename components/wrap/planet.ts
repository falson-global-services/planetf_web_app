/**
 * One planet, drawn from a customer's own numbers: bands are what they bought, the ring is their months, lights are
 * the people they topped up. Only numbers go in, so the text is safe to put on the page and into the shared picture.
 */
export const INK = "#0B2733";
export const GOLD = "#F9D206";
const SKY = "#7DB9C6";
const CREAM = "#F6EDD2";
const ROCK = "#1B5368";
export const BANDS = [GOLD, SKY, "#2F7C90", CREAM, "#C9DDE1"];
export const MOONS: Moon[] = [
  [112, -96, 14, CREAM],
  [-116, 92, 9, SKY],
];

export type Moon = [x: number, y: number, size: number, colour: string];
type Options = { bands?: number[]; months?: number[]; moons?: Moon[]; lights?: number; night?: number; crown?: boolean };

const TILT = -16;
let count = 0;

/** The same "random" numbers every time, so a planet never changes shape. */
export const steady = (seed: number) => () => (seed = (seed * 16807) % 2147483647) / 2147483647;

const ring = (months: number[], rx: number, ry: number, down: number) => {
  const max = Math.max(...months, 1);
  const peak = months.indexOf(Math.max(...months));
  const half = (sweep: number) => `<path d="M${-rx} 0 A${rx} ${ry} 0 0 ${sweep} ${rx} 0" fill="none" stroke="${SKY}" stroke-width="2.5"/>`;
  let back = half(1);
  let front = half(0);
  months.forEach((v, i) => {
    const a = Math.PI / 2 + ((peak - i) * Math.PI) / 6; // the busiest month sits in front
    const bead = `<circle class="pop" style="--i:${i}" cx="${(Math.cos(a) * rx).toFixed(1)}" cy="${(Math.sin(a) * ry).toFixed(1)}" r="${(v ? 3.5 + (10 * v) / max : 2.5).toFixed(1)}" fill="${i === peak ? GOLD : "#fff"}" stroke="${INK}" stroke-width="3"/>`;
    if (Math.sin(a) < -0.01) back += bead;
    else front += bead;
  });
  const place = `translate(0 ${down}) rotate(${TILT})`;
  return { back: `<g transform="${place}">${back}</g>`, front: `<g transform="${place}">${front}</g>` };
};

const CROWN = `<g transform="rotate(-9) translate(0 -88)"><g class="crown"><path d="M-46 4 L-54 -40 L-27 -17 L0 -54 L27 -17 L54 -40 L46 4 Q0 17 -46 4Z" fill="${GOLD}" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/><path d="M-43 -9 Q0 4 43 -9" fill="none" stroke="${INK}" stroke-width="3" opacity=".35"/><circle cx="-54" cy="-43" r="6" fill="${CREAM}" stroke="${INK}" stroke-width="3"/><circle cy="-58" r="7" fill="${CREAM}" stroke="${INK}" stroke-width="3"/><circle cx="54" cy="-43" r="6" fill="${CREAM}" stroke="${INK}" stroke-width="3"/></g></g>`;

const moonsOf = (moons: Moon[]) => moons.map(([x, y, r, c], i) => `<circle class="pop" style="--i:${i * 3}" cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`).join("");

const svg = (inside: string, box: number[]) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${box.join(" ")}" width="${box[2] * 4}" height="${box[3] * 4}" aria-hidden="true">${inside}</svg>`;

/** The space around a crowned planet or picture. The shared picture uses it too. */
export const CROWNED_BOX = [-158, -156, 316, 280];

export const planet = ({ bands, months, moons = [], lights = 0, night, crown }: Options) => {
  const id = `pl${++count}`;
  let inside = "";
  if (bands?.length) {
    let y = -100;
    const total = bands.reduce((a, b) => a + b, 0) || 1;
    bands.forEach((v, i) => {
      const h = (200 * v) / total;
      inside += `<path class="band" style="--i:${i}" fill="${BANDS[i % BANDS.length]}" d="M-110 ${y - (i ? 0 : 30)} Q0 ${y + (i ? 16 : -10)} 110 ${y} V${y + h + 30} H-110Z"/>`;
      y += h;
    });
  } else {
    inside = [[-38, -30, 20], [34, 8, 28], [-20, 52, 13], [48, -52, 9]].map(([x, y, r]) => `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r * 0.8}" fill="${INK}" opacity=".28"/>`).join("");
  }
  const random = steady(7);
  const shown = Math.min(lights, 60); // more than this and they no longer read as lights
  let dots = "";
  for (let i = 0; i < shown; i++) {
    const a = i * 2.39996 + random() * 0.5;
    const d = Math.sqrt((i + 0.6) / shown) * 80;
    dots += `<circle class="pop" style="--i:${i % 30}" cx="${(Math.cos(a) * d).toFixed(1)}" cy="${(Math.sin(a) * d).toFixed(1)}" r="4.2" fill="#fff" stroke="${INK}" stroke-width="2"/>`;
  }
  const shade =
    night === undefined
      ? `<path fill="${INK}" opacity=".16" d="M60 -84 A103 103 0 0 1 -60 86 A128 128 0 0 0 60 -84Z"/>`
      : `<path class="night" fill="${INK}" opacity=".62" d="M0 -101 A101 101 0 0 0 0 101 A${Math.abs(1 - 2 * night) * 101 || 0.1} 101 0 0 ${night > 0.5 ? 0 : 1} 0 -101Z"/>`;
  const { back, front } = months ? ring(months, 148, 40, 0) : { back: "", front: "" };
  const box = crown ? CROWNED_BOX : months ? [-158, -118, 316, 236] : moons.length ? [-150, -118, 300, 236] : [-112, -112, 224, 224];
  return svg(
    `<defs><clipPath id="${id}"><circle r="100"/></clipPath></defs>${back}<g clip-path="url(#${id})"><circle r="100" fill="${ROCK}"/><g transform="rotate(${TILT})">${inside}</g>${shade}<g transform="rotate(${TILT})">${dots}</g></g>${front}${moonsOf(moons)}${crown ? CROWN : ""}`,
    box
  );
};

/** Where their picture sits, in the units of CROWNED_BOX. */
export const FACE = { x: 0, y: 4, r: 86 };

/** Their picture in place of the planet, wearing the crown. The rim keeps the colours of their year. */
export const crownedFace = ({ bands = [100], months, moons = [] }: Options) => {
  const r = FACE.r + 6;
  const around = 2 * Math.PI * r;
  const total = bands.reduce((a, b) => a + b, 0) || 1;
  let at = 0;
  const rim = bands
    .map((v, i) => {
      const part = (around * v) / total;
      const arc = `<circle cx="${FACE.x}" cy="${FACE.y}" r="${r}" fill="none" stroke="${BANDS[i % BANDS.length]}" stroke-width="12" stroke-dasharray="${part.toFixed(2)} ${(around - part).toFixed(2)}" stroke-dashoffset="${(-at).toFixed(2)}"/>`;
      at += part;
      return arc;
    })
    .join("");
  // Lower than on a planet, so it passes under the chin and not over the face
  const { back, front } = months ? ring(months, 134, 24, 66) : { back: "", front: "" };
  return { back: svg(`${back}<circle cx="${FACE.x}" cy="${FACE.y}" r="${FACE.r + 1}" fill="${ROCK}"/>`, CROWNED_BOX), front: svg(`${rim}${front}${moonsOf(moons.slice(0, 1))}${CROWN}`, CROWNED_BOX) };
};
