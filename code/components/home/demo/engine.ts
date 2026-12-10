// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

const NS = "http://www.w3.org/2000/svg";

export const COLORS = {
  you: "#0d99ff",
  ana: "#ff3d9a",
  alex: "#7a5cff",
  sam: "#16a34a",
} as const;

export type PersonKey = keyof typeof COLORS;

export type Person = {
  el: HTMLElement;
  x: number;
  y: number;
  key: PersonKey;
  name: string;
  side: number;
};

export type DemoNode = HTMLElement & { _x: number; _y: number };

const ease = (p: number) =>
  p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;

/**
 * The imperative side of the board behind the sign-in: people, their cursors and
 * the things they make. Every wait goes through `sleep` and `tick`, so stopping
 * the stage (a new run, or the page going away) ends the script where it is.
 */
export class DemoStage {
  private run = 0;

  constructor(
    private readonly layer: HTMLElement,
    private readonly ink: SVGSVGElement,
    private readonly curs: HTMLElement,
    private readonly chrome: HTMLElement,
    /** Above 1 the script runs faster; very high, it ends at once (the still frame). */
    private readonly speed = 1.4,
  ) {}

  /** Ends whatever is running. */
  stop() {
    this.run++;
  }

  begin() {
    this.run++;
    this.wipe();
    return this.run;
  }

  alive(id: number) {
    return id === this.run;
  }

  private wipe() {
    this.layer.innerHTML = "";
    this.ink.innerHTML = "";
    this.curs.innerHTML = "";
    this.chrome.innerHTML = "";
    this.ink.style.opacity = "1";
    this.curs.style.opacity = "1";
  }

  sleep = (ms: number) => {
    const id = this.run;
    return new Promise<void>((resolve) =>
      setTimeout(() => {
        if (id === this.run) resolve();
      }, ms / this.speed),
    );
  };

  tick = (ms: number, fn: (e: number, p: number) => void, easing = ease) => {
    const id = this.run;
    return new Promise<void>((resolve) => {
      const t0 = performance.now();
      const frame = (t: number) => {
        if (id !== this.run) return;
        const p = Math.min(1, (t - t0) / (ms / this.speed));
        fn(easing(p), p);
        if (p < 1) requestAnimationFrame(frame);
        else resolve();
      };
      requestAnimationFrame(frame);
    });
  };

  /** Fades the board out, ready for the next run. */
  async clear() {
    this.layer
      .querySelectorAll(".hd-n")
      .forEach((e) => e.classList.add("hd-out"));
    this.chrome.childNodes.forEach((e) =>
      (e as HTMLElement).classList.add("hd-out"),
    );
    this.ink.style.transition = "opacity .5s";
    this.ink.style.opacity = "0";
    this.curs.style.transition = "opacity .5s";
    this.curs.style.opacity = "0";
    await this.sleep(600);
    this.wipe();
  }

  person(name: string, key: PersonKey, x: number, y: number): Person {
    const c = document.createElement("div");
    c.className = "hd-cur";
    const col = COLORS[key];
    c.innerHTML = `<svg width="17" height="21" viewBox="0 0 16 20"><path d="M1 1l0 16 4.5-4.5 3.5 7 3-1.5-3.5-7 6.5 0z" fill="${col}" stroke="#fff"/></svg><em style="background:${col}">${name}</em>`;
    c.style.transform = `translate(${x}px,${y}px)`;
    c.style.opacity = "0";
    this.curs.appendChild(c);
    requestAnimationFrame(() => (c.style.opacity = "1"));
    return { el: c, x, y, key, name, side: 1 };
  }

  private place(p: Person) {
    p.el.style.transform = `translate(${p.x}px,${p.y}px)`;
  }

  /** Cursors travel on a gentle curve, not a straight line. */
  async mv(p: Person, x: number, y: number, ms = 900) {
    const x0 = p.x;
    const y0 = p.y;
    const dx = x - x0;
    const dy = y - y0;
    const d = Math.hypot(dx, dy) || 1;
    const cx = (x0 + x) / 2 - (dy / d) * d * 0.12 * p.side;
    const cy = (y0 + y) / 2 + (dx / d) * d * 0.12 * p.side;
    p.side *= -1;
    await this.tick(ms, (e) => {
      const a = 1 - e;
      p.x = a * a * x0 + 2 * a * e * cx + e * e * x;
      p.y = a * a * y0 + 2 * a * e * cy + e * e * y;
      this.place(p);
    });
  }

  tap(p: Person) {
    const r = document.createElement("div");
    r.className = "hd-ripple";
    r.style.cssText = `left:${p.x}px;top:${p.y}px;--c:${COLORS[p.key]}`;
    this.curs.appendChild(r);
    setTimeout(() => r.remove(), 700);
  }

  mk(
    cls: string,
    x: number,
    y: number,
    w: number,
    h: number | "auto",
    html = "",
    css = "",
  ) {
    const n: DemoNode = Object.assign(document.createElement("div"), {
      _x: x,
      _y: y,
    });
    n.className =
      "hd-n " +
      cls
        .split(" ")
        .map((c) => "hd-" + c)
        .join(" ");
    n.style.cssText = `left:${x}px;top:${y}px;width:${w}px;height:${h === "auto" ? "auto" : h + "px"};${css}`;
    n.innerHTML = html;
    this.layer.appendChild(n);
    return n;
  }

  sticky(x: number, y: number, color: string, rot = 0) {
    return this.mk(
      "sticky pop",
      x,
      y,
      140,
      96,
      "<span></span>",
      `background:${color};transform:rotate(${rot}deg)`,
    );
  }

  async typeIn(el: Element, text: string, ms = 55) {
    for (const ch of text) {
      el.textContent += ch;
      await this.sleep(ms);
    }
  }

  /** What someone else has selected: their colour, their name, and the handles. */
  rsel(n: HTMLElement, who: { name: string; key: PersonKey }, handles = true) {
    const s = document.createElement("div");
    s.className = "hd-rsel";
    s.style.setProperty("--c", COLORS[who.key]);
    s.innerHTML =
      `<b>${who.name}</b>` +
      (handles
        ? [
            "left:-4px;top:-4px",
            "right:-4px;top:-4px",
            "left:-4px;bottom:-4px",
            "right:-4px;bottom:-4px",
          ]
            .map((pos) => `<i style="${pos}"></i>`)
            .join("")
        : "");
    n.appendChild(s);
    return s;
  }

  private path(d: string, color: string, w = 2.5) {
    const p = document.createElementNS(NS, "path");
    p.setAttribute("d", d);
    p.setAttribute("fill", "none");
    p.setAttribute("stroke", color);
    p.setAttribute("stroke-width", String(w));
    p.setAttribute("stroke-linecap", "round");
    p.setAttribute("stroke-linejoin", "round");
    p.setAttribute("pathLength", "1");
    p.style.strokeDasharray = "1";
    p.style.strokeDashoffset = "1";
    this.ink.appendChild(p);
    return p;
  }

  /** A brush stroke drawn by someone: the cursor follows the path while it is drawn. */
  async stroke(p: Person, d: string, color: string, w: number, ms = 1100) {
    const el = this.path(d, color, w);
    const len = el.getTotalLength();
    await this.tick(ms, (e) => {
      el.style.strokeDashoffset = String(1 - e);
      const pt = el.getPointAtLength(len * e);
      p.x = pt.x;
      p.y = pt.y;
      this.place(p);
    });
    return el;
  }

  async arrow(
    p: Person,
    x1: number,
    y1: number,
    x2: number,
    y2: number,
    color = "#1a1a1a",
    ms = 650,
  ) {
    await this.mv(p, x1, y1, 500);
    this.tap(p);
    const a = Math.atan2(y2 - y1, x2 - x1);
    const L = 12;
    const line = this.path(`M${x1} ${y1}L${x2} ${y2}`, color, 2);
    const head = this.path(
      `M${x2 - L * Math.cos(a - 0.45)} ${y2 - L * Math.sin(a - 0.45)}L${x2} ${y2}L${x2 - L * Math.cos(a + 0.45)} ${y2 - L * Math.sin(a + 0.45)}`,
      color,
      2,
    );
    head.style.strokeDashoffset = "0";
    head.style.opacity = "0";
    await this.tick(ms, (e) => {
      line.style.strokeDashoffset = String(1 - e);
      p.x = x1 + (x2 - x1) * e;
      p.y = y1 + (y2 - y1) * e;
      this.place(p);
      if (e > 0.96) head.style.opacity = "1";
    });
  }

  private presence() {
    let e = this.chrome.querySelector<HTMLElement>(".hd-presence");
    if (!e) {
      e = document.createElement("div");
      e.className = "hd-presence hd-pop";
      e.innerHTML = "Live <div></div>";
      this.chrome.appendChild(e);
    }
    return e;
  }

  join(name: string, key: PersonKey) {
    const s = document.createElement("span");
    s.className = "hd-pop";
    s.style.background = COLORS[key];
    s.textContent = name[0] ?? "";
    this.presence().querySelector("div")?.appendChild(s);
  }

  /** One line of a comment thread, for the person that says it. */
  comment(thread: HTMLElement, who: { name: string; key: PersonKey }) {
    const c = document.createElement("div");
    c.className = "hd-c hd-rise";
    c.innerHTML = `<small><i style="--c:${COLORS[who.key]}"></i>${who.name} · now</small><span></span>`;
    thread.appendChild(c);
    return c.querySelector("span") as HTMLElement;
  }
}
