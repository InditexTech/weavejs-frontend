// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import { COLORS, type DemoStage } from "./engine";

export type DemoImages = { bauhaus: string };

const ANA = { name: "Ana", key: "ana" } as const;
const ALEX = { name: "Alex", key: "alex" } as const;
const SAM = { name: "Sam", key: "sam" } as const;

/**
 * A design review of a picture, told by three people in about fifteen seconds:
 * a frame and a picture, a comment thread that ends resolved, a brush circle
 * and an arrow that say "crop here", and a colour picked for a shape.
 * Coordinates are those of a 1440 × 820 board; the sign-in card is in the middle.
 */
export const designReview = async (d: DemoStage, images: DemoImages) => {
  d.join("You", "you");
  d.join("Ana", "ana");
  d.join("Alex", "alex");
  d.join("Sam", "sam");
  const ana = d.person("Ana", "ana", 200, 720);
  const alex = d.person("Alex", "alex", 760, 30);
  const sam = d.person("Sam", "sam", 1400, 700);

  // Ana frames a picture
  await d.mv(ana, 100, 160, 1000);
  d.tap(ana);
  const fr = d.mk(
    "frame",
    100,
    160,
    0,
    0,
    `<span class="hd-t"></span>`,
    "overflow:visible",
  );
  await d.tick(800, (e) => {
    fr.style.width = 360 * e + "px";
    fr.style.height = 300 * e + "px";
    ana.x = 100 + 360 * e;
    ana.y = 160 + 300 * e;
    ana.el.style.transform = `translate(${ana.x}px,${ana.y}px)`;
  });
  const title = fr.querySelector(".hd-t");
  if (title) await d.typeIn(title, "Hero v2", 70);
  const im = d.mk(
    "imgn pop",
    100,
    160,
    360,
    300,
    "",
    `background-image:url(${images.bauhaus});box-shadow:none`,
  );
  const selected = d.rsel(im, ANA, false);
  await d.sleep(700);
  selected.remove();

  // Sam adds a headline over it
  await d.mv(sam, 150, 400, 1200);
  d.tap(sam);
  const h = d.mk(
    "txt",
    130,
    400,
    300,
    40,
    "",
    "font-size:30px;color:#fff;font-weight:400;text-shadow:0 1px 6px rgba(0,0,0,.25)",
  );
  await d.typeIn(h, "Spring edit", 65);
  await d.mv(sam, 500, 600, 700);

  // Alex pins a comment, and the thread ends resolved
  await d.mv(alex, 395, 215, 1100);
  d.tap(alex);
  const pin = d.mk(
    "pin pop",
    382,
    200,
    28,
    28,
    "1",
    `background:${COLORS.alex};transform-origin:0 100%`,
  );
  const thread = d.mk("thread rise", 125, 475, 232, "auto");
  await d.typeIn(d.comment(thread, ALEX), "Crop the circle tighter?", 45);
  await d.mv(ana, 300, 640, 900);
  await d.typeIn(d.comment(thread, ANA), "On it.", 55);

  // Sam circles the part and points at it
  await d.stroke(
    sam,
    "M300 300 C250 255 370 235 385 305 C395 360 270 372 275 310",
    "#e5322d",
    3,
    1000,
  );
  await d.arrow(sam, 340, 560, 305, 385, "#e5322d", 700);
  const note = d.mk(
    "txt rise",
    255,
    568,
    160,
    24,
    "",
    "font-size:15px;color:#e5322d",
  );
  await d.typeIn(note, "Crop here", 70);

  // Alex resolves the thread
  await d.mv(alex, 345, 600, 700);
  const ok = d.mk(
    "ok rise",
    0,
    0,
    0,
    0,
    "<span>Resolve</span>",
    "position:static;width:auto;height:auto",
  );
  thread.appendChild(ok);
  await d.sleep(500);
  d.tap(alex);
  const button = ok.firstElementChild as HTMLElement;
  button.classList.add("hd-on");
  button.textContent = "Resolved";
  pin.style.background = COLORS.sam;
  pin.textContent = "✓";
  await d.sleep(700);

  // On the right, a colour is picked and the shape follows
  await d.mv(ana, 1100, 200, 1100);
  ["#ffe27a", "#9de2ff", "#ff9ec7", "#9be29b"].forEach((c, i) =>
    d.mk(
      "swatch rise",
      1090 + i * 56,
      150,
      40,
      40,
      "",
      `background:${c};animation-delay:${i * 80}ms`,
    ),
  );
  const big = d.mk("shape pop", 1090, 220, 280, 160, "", "background:#fff");
  await d.sleep(500);
  await d.mv(ana, 1090 + 56 + 20, 170, 900);
  d.tap(ana);
  big.style.background = "#9de2ff";
  await d.sleep(600);
  await d.mv(ana, 1090 + 168 + 20, 170, 600);
  d.tap(ana);
  big.style.background = "#9be29b";
  await d.sleep(500);

  // Sam resizes it, and a note says Approved
  await d.mv(sam, 1370, 380, 1100);
  const sel = d.rsel(big, SAM);
  await d.sleep(200);
  await d.tick(800, (e) => {
    big.style.height = 160 + 60 * e + "px";
    big.style.width = 280 + 30 * e + "px";
    sam.x = 1370 + 30 * e;
    sam.y = 380 + 60 * e;
    sam.el.style.transform = `translate(${sam.x}px,${sam.y}px)`;
  });
  sel.remove();
  await d.mv(sam, 1180, 560, 800);
  d.tap(sam);
  const s = d.sticky(1130, 530, "#ffe27a", 2);
  const label = s.querySelector("span");
  if (label) label.textContent = "Approved";
  await d.sleep(2600);
};
