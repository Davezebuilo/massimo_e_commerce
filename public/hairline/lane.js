/**
 * Lane: an open box with a folded shirt inside, on a lane of fourteen tiles,
 * one for each day of the return window, ending at a kerb. The pointer's
 * place along the lane is the day: the box slides there on a spring, and its
 * four flaps fold shut one after another as the days pass. At rest the box is
 * open on day two and the shirt is the bright mark; when the pointer picks a
 * day, its tile takes the bright edge. The slider is the day it is sealed by.
 *
 * The pattern: scrub. A spring for the place, flaps staggered off it, a hit
 * test on the ground, and paint order that changes as each flap passes upright.
 */
const {
  Cam, clamp, facing, fillet, fit, poly, prism, proj, rings, seg, unproj, spring, stepS,
  disposer, mk, pointer, put, register, solid,
} = HL;

const DAYS = 14, TL = 9, LW = 40, LANE = DAYS * TL, Y0 = 3, Y1 = 25, YC = (Y0 + Y1) / 2;
const HX = 12, H = 18, REST_X = 1.5 * TL, END = LANE + 9;

function mount({ stage, svg, read }, value) {
  const bag = disposer();
  const C = Cam(45, 0.5, 2.05);
  fit(C, [[-16, YC, 30], [END + 4, LW + 1, 7], [0, LW, -2], [LANE, 0, -2], [-16, 0, -2], [LANE + 14, YC, 30]], 200, 166);
  const P = proj(C), front = facing(C);
  let seal = value, over = null;

  const g = mk("g", {}, svg), tiles = [];
  for (let i = 0; i < DAYS; i++) {
    const t = solid(g);
    put(t, prism(P, front, ...rings(i * TL + 0.6, 0.6, (i + 1) * TL - 0.6, LW - 0.6, 1.5, 0.6), -2, 0));
    tiles.push(t);
  }
  const box = mk("g", {}, g);
  const body = solid(box), shirt = solid(box), collar = mk("path", { class: "nf" }, shirt.g);
  // Short flaps close first, long ones after and on top: [axis, side, order].
  const flaps = [["y", 1, 0], ["y", -1, 1], ["x", 1, 2], ["x", -1, 3]].map(([axis, side, k]) => ({ axis, side, k, el: mk("path", { class: "sil" }, box), a: 0 }));
  put(solid(g), prism(P, front, ...rings(END, -1, END + 4, LW + 1, 1.5, 0.8), 0, 6));

  const flapPath = (f, bx) => {
    const L = f.axis === "x" ? HX : (Y1 - Y0) / 2, z = H + 0.3 * f.k, c = Math.cos((f.a * Math.PI) / 180) * L, s = Math.sin((f.a * Math.PI) / 180) * L;
    const ends = f.axis === "x" ? [[bx + f.side * HX, Y0 + 0.6], [bx + f.side * HX, Y1 - 0.6]] : [[bx - HX + 0.6, f.side > 0 ? Y1 : Y0], [bx + HX - 0.6, f.side > 0 ? Y1 : Y0]];
    const off = f.axis === "x" ? [-f.side * c, 0] : [0, -f.side * c];
    const pts = [P(ends[0][0], ends[0][1], z), P(ends[1][0], ends[1][1], z), P(ends[1][0] + off[0], ends[1][1] + off[1], z + s), P(ends[0][0] + off[0], ends[0][1] + off[1], z + s)];
    return poly(fillet(pts, [0.6, 0.6, 2, 2], 3));
  };

  let drawn = NaN, order = "";
  function draw(bx) {
    if (bx === drawn) return;
    drawn = bx;
    const c = clamp((bx / TL - 0.5) / (seal - 1), 0, 1);
    flaps.forEach((f) => { f.a = (128 - 7 * f.k) * (1 - clamp((c - f.k * 0.14) / 0.58, 0, 1)); f.el.setAttribute("d", flapPath(f, bx)); });
    put(body, prism(P, front, ...rings(bx - HX, Y0, bx + HX, Y1, 2.5, 1), 0, H));
    put(shirt, prism(P, front, ...rings(bx - 8, Y0 + 4, bx + 8, Y1 - 4, 2.5, 0.8), H - 6, H + 3));
    collar.setAttribute("d", seg(P(bx + 3, YC - 3.5, H + 3), P(bx + 6.5, YC, H + 3)) + seg(P(bx + 6.5, YC, H + 3), P(bx + 3, YC + 3.5, H + 3)) + seg(P(bx - 3, Y0 + 4.8, H + 3), P(bx - 3, Y1 - 4.8, H + 3)));
    // Paint: far flaps still open, then the box and shirt, flaps lying over the top in closing order, near flaps still open.
    const seq = [
      ...flaps.filter((f) => f.a > 90 && f.side < 0).map((f) => f.el), body.g, shirt.g,
      ...flaps.filter((f) => f.a <= 90).sort((p, q) => p.k - q.k).map((f) => f.el),
      ...flaps.filter((f) => f.a > 90 && f.side > 0).map((f) => f.el),
    ];
    const key = seq.map((e) => (e === body.g ? "b" : e === shirt.g ? "s" : flaps.findIndex((f) => f.el === e))).join("");
    if (key !== order) { order = key; seq.forEach((e) => box.appendChild(e)); }
  }

  const pos = spring(REST_X, { eps: 0.02 });
  const B = register(stage, (dt) => {
    const m = stepS(pos, dt);
    draw(pos.x);
    return m;
  });
  bag.add(B.unregister);

  function retarget() {
    pos.t = over ? clamp(over[0], TL / 2, LANE - TL / 2) : REST_X;
    const day = clamp(Math.floor(pos.t / TL) + 1, 1, DAYS);
    shirt.sil.classList.toggle("hi", !over);
    tiles.forEach((t, i) => t.sil.classList.toggle("hi", over !== null && i === day - 1));
    read.textContent = over ? `day ${day} of ${DAYS}` : "rest";
    B.wake();
  }

  bag.add(pointer(stage, {
    move: (p) => { over = unproj(C, p[0], p[1], 0); retarget(); },
    leave: () => { over = null; retarget(); },
  }));
  bag.add(() => svg.replaceChildren());
  retarget();

  return {
    set: (v) => { seal = v; drawn = NaN; B.wake(); },
    destroy: bag.dispose,
  };
}

hairline({
  name: "lane",
  means: "A box on a lane of fourteen days; the pointer picks the day, and the box slides there as its flaps fold shut.",
  rules: [1, 5, 6, 9],
  range: [6, 10, 14],
  tour: [[130, 160], [205, 195], [275, 235], null],
  mount,
});
