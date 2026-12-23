import type { Gift } from "@/lib/gala-gift";

const W = 1500;
const H = 944;

type Copy = { title: string; note: string; toLabel: string; fromLabel: string; to: string; from: string };

const load = (src: string) =>
  new Promise<HTMLImageElement>((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = reject;
    image.src = src;
  });

function plaid(ctx: CanvasRenderingContext2D) {
  ctx.fillStyle = "#1d3d31";
  ctx.fillRect(0, 0, W, H);
  for (const [size, step, offset, color] of [
    [54, 176, 0, "rgba(8, 24, 18, .55)"], [16, 176, 84, "rgba(8, 24, 18, .5)"], [4, 176, 122, "rgba(214, 180, 112, .8)"], [4, 176, 138, "rgba(214, 180, 112, .8)"],
  ] as const) {
    ctx.fillStyle = color;
    for (let x = offset; x < W; x += step) ctx.fillRect(x, 0, size, H);
    for (let y = offset; y < H; y += step) ctx.fillRect(0, y, W, size);
  }
  ctx.fillStyle = "rgba(10, 26, 20, .5)";
  ctx.fillRect(330, 0, W, H);
}

function bow(ctx: CanvasRenderingContext2D, x: number, y: number, size: number) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(size, size);
  ctx.translate(-60, -45);
  for (const [path, color] of [
    ["M57 48 C40 66 34 78 26 88 L42 84 L48 90 C52 76 58 62 62 52Z", "#a9843f"],
    ["M63 48 C80 66 86 78 94 88 L78 84 L72 90 C68 76 62 62 58 52Z", "#b8924c"],
    ["M60 44 C44 14 14 2 6 16 C-2 32 26 52 60 46Z", "#d8b878"],
    ["M60 44 C46 26 28 16 18 22 C14 32 36 44 60 45Z", "#a9843f"],
    ["M60 44 C76 14 106 2 114 16 C122 32 94 52 60 46Z", "#cda967"],
    ["M60 44 C74 26 92 16 102 22 C106 32 84 44 60 45Z", "#98753a"],
  ]) {
    ctx.fillStyle = color;
    ctx.fill(new Path2D(path));
  }
  ctx.fillStyle = "#e4c88f";
  ctx.beginPath();
  ctx.ellipse(60, 45, 10, 9, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

// Draws the same card as a picture, on the visitor's device, for people who
// would rather send an image than a link.
export async function giftImage(gift: Gift, copy: Copy): Promise<Blob> {
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas is not available");
  const root = getComputedStyle(document.documentElement);
  const display = root.getPropertyValue("--font-display") || "Georgia, serif";
  const body = root.getPropertyValue("--font-body") || "sans-serif";
  const [logo, frost] = await Promise.all([
    load("/images/logo-white_2.webp"),
    load("/images/events/winter-gala/frost.webp"),
    document.fonts.ready,
  ]);
  const light = gift.style === "frost";

  if (gift.style === "plaid") plaid(ctx);
  else {
    const sky = ctx.createLinearGradient(0, 0, W, H);
    sky.addColorStop(0, light ? "#8fb2d2" : "#0a1a2f");
    sky.addColorStop(1, light ? "#4c779f" : "#23486b");
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, H);
    ctx.globalAlpha = light ? 0.95 : 0.5;
    ctx.drawImage(frost, 0, (W - H) / -2, W, W);
    ctx.globalAlpha = 1;
    const veil = ctx.createRadialGradient(W * 0.6, H * 0.5, 80, W * 0.6, H * 0.5, W * 0.62);
    veil.addColorStop(0, light ? "rgba(38, 74, 110, .9)" : "rgba(10, 24, 44, .92)");
    veil.addColorStop(1, "rgba(10, 24, 44, 0)");
    ctx.fillStyle = veil;
    ctx.fillRect(0, 0, W, H);
  }

  const ribbon = ctx.createLinearGradient(178, 0, 262, 0);
  ribbon.addColorStop(0, "#a9843f");
  ribbon.addColorStop(0.45, "#ecd6a4");
  ribbon.addColorStop(1, "#a9843f");
  ctx.fillStyle = ribbon;
  ctx.fillRect(178, 0, 84, H);
  bow(ctx, 220, H * 0.42, 3.1);

  const x = 420;
  ctx.drawImage(logo, x - 8, 80, 236, 236 * (logo.height / logo.width));
  ctx.fillStyle = "#fff7f5";
  ctx.textBaseline = "alphabetic";
  let size = 116;
  const lines = copy.title.split("\n");
  do { ctx.font = `500 ${size}px ${display}`; size -= 2; } while (Math.max(...lines.map((line) => ctx.measureText(line).width)) > W - x - 90);
  lines.forEach((line, i) => ctx.fillText(line, x, 400 + i * size * 1.02));
  ctx.font = `400 36px ${body}`;
  ctx.fillStyle = "#dbe9f4";
  ctx.fillText(copy.note, x, 440 + lines.length * size * 1.02 - size * 0.55, W - x - 80);
  const column = (label: string, name: string, left: number) => {
    ctx.fillStyle = "#e4c88f";
    ctx.font = `500 28px ${body}`;
    ctx.fillText(label, left, 762);
    ctx.fillStyle = "#fff7f5";
    ctx.font = `500 58px ${display}`;
    ctx.fillText(name, left, 832, 480);
  };
  column(copy.toLabel, copy.to, x);
  column(copy.fromLabel, copy.from, x + 520);

  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error("The picture could not be created"))), "image/jpeg", 0.92);
  });
}
